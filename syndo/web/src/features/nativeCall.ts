/**
 * Calls in the SEND Android app with the app in the background or closed.
 *
 * - While you're in a call, the page tells the app (`call:state`), which keeps it alive in the background with an
 *   ongoing "In a call" notification. Its Mute and Leave buttons come back here as `window.__sendCallAction`.
 * - Answering an incoming call from the phone's ringing screen opens the conversation with `?answer=1`: join it.
 */
import { useEffect } from "react";
import { inAndroidApp } from "../mobile.ts";
import { navigate, useRoute } from "../router.ts";
import { dmTitle, displayName, useStore } from "../store.ts";
import { joinVoice, leaveVoice, setMuted, useVoice } from "../voice/session.ts";

const w = window as unknown as { SENDNative?: { postMessage: (m: string) => void }; __sendCallAction?: (a: string) => void };

/** Where the call is, for the notification: "General" and "Rocket Crew", or the person / group name. */
function describe(channelId: string): { title: string; sub: string } {
  const s = useStore.getState();
  for (const g of Object.values(s.guilds)) {
    const c = g.channels.find((x) => x.id === channelId);
    if (c) return { title: c.name || "Voice", sub: g.name };
  }
  const dm = s.dms[channelId];
  if (dm) { const other = dm.type === 1 ? dm.recipients?.[0] : null; return { title: other ? displayName(other) : dmTitle(dm), sub: "Call" }; }
  return { title: "In a call", sub: "" };
}

export function initNativeCalls() {
  if (!inAndroidApp) return;
  let last = "";
  const report = () => {
    const v = useVoice.getState();
    const active = !!v.channelId && v.status !== "error";
    const where = active ? describe(v.channelId!) : { title: "", sub: "" };
    const msg = JSON.stringify({ type: "call:state", active, title: where.title, sub: where.sub, muted: v.muted });
    if (msg === last) return;
    last = msg;
    try { w.SENDNative?.postMessage(msg); } catch { /* the app has no bridge (older version) */ }
  };
  useVoice.subscribe((s, p) => { if (s.channelId !== p.channelId || s.status !== p.status || s.muted !== p.muted) report(); });
  useStore.subscribe((s, p) => { if (useVoice.getState().channelId && (s.guilds !== p.guilds || s.dms !== p.dms)) report(); });
  w.__sendCallAction = (a) => {
    if (a === "mute") void setMuted(!useVoice.getState().muted);
    else if (a === "leave") void leaveVoice();
  };
}

/** Joins the call when the page was opened from "Answer" (…?answer=1), once SEND is connected. */
export function useAnswerFromRing() {
  const route = useRoute();
  const conn = useStore((s) => s.conn);
  const cid = route.name === "channels" ? route.params.channel : "";
  const answer = route.query.get("answer") === "1";
  useEffect(() => {
    if (!answer || conn !== "ready" || !cid) return;
    navigate(location.pathname, true); // drop ?answer=1 so a refresh doesn't join again
    if (useVoice.getState().channelId !== cid) void joinVoice(cid);
  }, [answer, conn, cid]);
}
