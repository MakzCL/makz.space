/**
 * Which transport a call uses. Small calls connect people directly (free, lowest latency). Once a call gets big
 * (LARGE_CALL people), direct connections stop working: everyone would upload their camera and stream once per
 * person. Then the whole call moves to the call server (Cloudflare Realtime SFU), where each person uploads once.
 *
 * - The whole channel is on one transport: when the call grows past the threshold, the people already in it are
 *   asked to rejoin (VOICE_REJOIN) and come back on the call server.
 * - It stays there while people come and go, and moves back to direct connections once SMALL_CALL or fewer
 *   remain for a minute (a 2-person call on the paid server is a waste), or the channel empties.
 * - Channels set to the "global" region always use the call server.
 * - The spending cap (budget.ts) wins: past the free allowance no new call moves to the server (calls already
 *   there continue), and at the hard stop everything is direct.
 */
import { voiceStates, onVoiceChange, toUsers } from "./gateway.ts";
import { sfuPeers, sfuConfigured } from "./sfu.ts";
import { budget, onBudgetChange, sfuAllowed } from "./budget.ts";

export const LARGE_CALL = Math.max(2, Number(process.env.SEND_LARGE_CALL ?? 5) || 5);
export const SMALL_CALL = 2;
const SHRINK_MS = 60_000;

interface ServerCall { global: boolean; shrink: NodeJS.Timeout | null }
const onServer = new Map<string, ServerCall>();
export const serverCalls = () => [...onServer.keys()];

const peopleIn = (channel: string) => new Set(voiceStates().filter((v) => v.channel_id === channel).map((v) => v.user_id));
const serverUsersIn = (channel: string) => new Set([...sfuPeers.values()].filter((p) => p.channel === channel).map((p) => p.user));
const hardStop = () => budget.configured && budget.level === "hard";

/** Ask everyone in `channel` (except `except`) to reconnect, so they pick up the channel's current transport. */
function rejoin(channel: string, users: Iterable<string>, except?: string) {
  const list = new Set([...users].filter((u) => u !== except));
  if (list.size) toUsers(list, "VOICE_REJOIN", { channel_id: channel, reason: "transport" });
}

/** Should `me` joining `channel` use the call server? Moves the call there when it becomes large. */
export function useCallServer(channel: string, me: string, global: boolean): boolean {
  if (!sfuConfigured() || hardStop()) return false;
  const existing = onServer.get(channel);
  if (existing) {
    // Someone joined while it was about to move back to direct: keep it on the server.
    const people = peopleIn(channel); people.add(me);
    if (existing.shrink && people.size > SMALL_CALL) { clearTimeout(existing.shrink); existing.shrink = null; }
    return true;
  }
  if (!sfuAllowed()) return false;
  if (global) { onServer.set(channel, { global: true, shrink: null }); return true; }
  const people = peopleIn(channel); people.add(me);
  if (people.size < LARGE_CALL) return false;
  onServer.set(channel, { global: false, shrink: null });
  // Everyone already in the call is on direct connections: bring them over.
  const onSfu = serverUsersIn(channel);
  rejoin(channel, [...people].filter((u) => !onSfu.has(u)), me);
  return true;
}

function maybeShrink(channel: string) {
  const call = onServer.get(channel);
  if (!call) return;
  const n = peopleIn(channel).size;
  if (n === 0) { if (call.shrink) clearTimeout(call.shrink); onServer.delete(channel); return; }
  if (call.global || n > SMALL_CALL || call.shrink) return;
  call.shrink = setTimeout(() => {
    call.shrink = null;
    if (onServer.get(channel) !== call || peopleIn(channel).size > SMALL_CALL) return;
    onServer.delete(channel);
    rejoin(channel, serverUsersIn(channel));
  }, SHRINK_MS);
  call.shrink.unref?.();
}

onVoiceChange((_user, prev, next) => {
  if (prev && prev.channel_id !== next?.channel_id) maybeShrink(prev.channel_id);
});

// At the hard stop budget.ts moves everyone off the call server; forget which calls were there.
onBudgetChange((level) => { if (level === "hard") { for (const c of onServer.values()) if (c.shrink) clearTimeout(c.shrink); onServer.clear(); } });
