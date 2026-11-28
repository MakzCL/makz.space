import { onEvent, useStore } from "../store.ts";
import { useVoice } from "./session.ts";

/**
 * SEND's interface sounds: original, synthesised in the browser (no audio files).
 * Made in the spirit of the sounds people know from voice chat apps, not copies of anyone's: warm FM "plucks"
 * (an electric-piano / marimba tone), soft pitch-gliding "bloops" for people coming and going, low taps for the
 * mic, a glassy ding for messages and a marimba phrase for calls, in a small stereo room. The melodies are SEND's.
 */
export type Sound =
  | "join" | "leave" | "userJoin" | "userLeave" | "move"
  | "mute" | "unmute" | "deafen" | "undeafen"
  | "streamStart" | "streamStop" | "viewerJoin"
  | "pttOn" | "pttOff" | "disconnect"
  | "message" | "mention"
  | "calling" | "ring" | "ended";

/**
 * A note: pitch in Hz (optional glide to `to`), start and ring time in seconds, loudness 0 to 1, timbre, and
 * stereo position (-1 left, 1 right).
 */
type Tone = "pluck" | "bloop" | "glass" | "marimba" | "tap" | "tick";
type Note = { f: number; to?: number; at: number; len: number; vol?: number; tone?: Tone; pan?: number };

// Note names to Hz, so the melodies read like music.
const N = { E4: 329.6, G4: 392, A4: 440, B4: 493.9, C5: 523.3, D5: 587.3, E5: 659.3, F5: 698.5, Fs5: 740, G5: 784, A5: 880, B5: 987.8, C6: 1046.5, D6: 1174.7, E6: 1318.5, Fs6: 1480, G6: 1568, A6: 1760, B6: 1975.5 };

const SOUNDS: Record<Sound, Note[]> = {
  // You join / leave: a bloop that slides up into a bright pluck, or the reverse.
  join: [{ f: N.A4, to: N.D5, at: 0, len: .16, tone: "bloop", vol: .9 }, { f: N.A5, at: .07, len: .5, tone: "pluck", pan: .15 }],
  leave: [{ f: N.A5, at: 0, len: .22, tone: "pluck", pan: -.15 }, { f: N.D5, to: N.A4, at: .08, len: .3, tone: "bloop", vol: .9 }],
  // Someone else joins / leaves: lighter and a step higher, so it's clearly not you.
  userJoin: [{ f: N.D5, to: N.G5, at: 0, len: .13, tone: "bloop", vol: .7 }, { f: N.D6, at: .06, len: .4, tone: "pluck", vol: .75, pan: .25 }],
  userLeave: [{ f: N.D6, at: 0, len: .2, tone: "pluck", vol: .75, pan: -.25 }, { f: N.G5, to: N.D5, at: .07, len: .26, tone: "bloop", vol: .7 }],
  move: [{ f: N.E5, at: 0, len: .18, tone: "pluck" }, { f: N.A5, at: .07, len: .18, tone: "pluck", pan: .2 }, { f: N.E6, at: .14, len: .35, tone: "pluck", vol: .7 }],
  // Mic and headphones: low, rounded taps; down for off, up for on.
  mute: [{ f: N.E5, to: N.B4, at: 0, len: .12, tone: "tap" }, { f: N.B4, at: .06, len: .16, tone: "tap", vol: .8 }],
  unmute: [{ f: N.B4, to: N.E5, at: 0, len: .12, tone: "tap" }, { f: N.E5, at: .06, len: .16, tone: "tap", vol: .8 }],
  deafen: [{ f: N.G5, at: 0, len: .1, tone: "tap", vol: .85 }, { f: N.D5, at: .055, len: .1, tone: "tap", vol: .85 }, { f: N.G4, to: N.E4, at: .11, len: .22, tone: "tap" }],
  undeafen: [{ f: N.G4, at: 0, len: .1, tone: "tap", vol: .85 }, { f: N.D5, at: .055, len: .1, tone: "tap", vol: .85 }, { f: N.G5, at: .11, len: .22, tone: "tap" }],
  // Going live: a rising run that lands on a shimmering note; stop falls back down.
  streamStart: [{ f: N.D5, at: 0, len: .14, tone: "pluck", vol: .65, pan: -.3 }, { f: N.Fs5, at: .055, len: .14, tone: "pluck", vol: .65 }, { f: N.A5, at: .11, len: .14, tone: "pluck", vol: .65, pan: .3 }, { f: N.D6, at: .165, len: .6, tone: "glass", vol: .7 }],
  streamStop: [{ f: N.D6, at: 0, len: .14, tone: "pluck", vol: .65, pan: .3 }, { f: N.A5, at: .055, len: .14, tone: "pluck", vol: .65 }, { f: N.Fs5, at: .11, len: .14, tone: "pluck", vol: .65, pan: -.3 }, { f: N.D5, at: .165, len: .45, tone: "pluck", vol: .7 }],
  viewerJoin: [{ f: N.A5, at: 0, len: .2, tone: "glass", vol: .45 }, { f: N.E6, at: .06, len: .35, tone: "glass", vol: .4, pan: .3 }],
  // Push-to-talk: barely-there ticks.
  pttOn: [{ f: 1700, at: 0, len: .03, vol: .28, tone: "tick" }],
  pttOff: [{ f: 1250, at: 0, len: .03, vol: .24, tone: "tick" }],
  disconnect: [{ f: N.A5, at: 0, len: .18, tone: "pluck" }, { f: N.E5, at: .09, len: .18, tone: "pluck" }, { f: N.A4, to: N.E4, at: .18, len: .45, tone: "bloop" }],
  // Messages: a quick glassy two-note ding; mentions ring brighter and longer.
  message: [{ f: N.B5, at: 0, len: .16, tone: "glass", vol: .75 }, { f: N.Fs6, at: .05, len: .34, tone: "glass", vol: .6, pan: .2 }],
  mention: [{ f: N.E6, at: 0, len: .18, tone: "glass", vol: .8 }, { f: N.B6, at: .06, len: .45, tone: "glass", vol: .65, pan: .2 }, { f: N.E6, at: .06, len: .3, tone: "pluck", vol: .35 }],
  // Calls: the caller hears a soft two-note pulse; the person being called hears a marimba phrase.
  calling: [{ f: N.D5, at: 0, len: .5, tone: "marimba", vol: .55 }, { f: N.A5, at: .3, len: .7, tone: "marimba", vol: .55, pan: .2 }],
  ring: [
    { f: N.A5, at: 0, len: .3, tone: "marimba", pan: -.2 }, { f: N.E6, at: .15, len: .3, tone: "marimba", pan: .2 }, { f: N.D6, at: .3, len: .3, tone: "marimba" },
    { f: N.A5, at: .45, len: .5, tone: "marimba", pan: -.2 }, { f: N.Fs5, at: .45, len: .5, tone: "marimba", vol: .4 },
    { f: N.B5, at: .9, len: .3, tone: "marimba", pan: .2 }, { f: N.E6, at: 1.05, len: .3, tone: "marimba" }, { f: N.A6, at: 1.2, len: .8, tone: "glass", vol: .55, pan: .25 }, { f: N.A5, at: 1.2, len: .8, tone: "marimba", vol: .6 },
  ],
  ended: [{ f: N.E6, at: 0, len: .2, tone: "pluck" }, { f: N.B5, at: .1, len: .2, tone: "pluck" }, { f: N.E5, to: N.B4, at: .2, len: .45, tone: "bloop" }],
};

/**
 * Timbres, built from FM pairs: [carrier multiple, modulator ratio, brightness (FM depth, in multiples of the
 * pitch), how fast the brightness fades vs. the note, level]. Several layers make one note.
 */
const TIMBRES: Record<Tone, { layers: [number, number, number, number, number][]; attack: number; sub?: number }> = {
  pluck: { layers: [[1, 1, 1.6, .18, 1], [2, 1, .4, .1, .18]], attack: .003, sub: .18 },
  bloop: { layers: [[1, 2, .5, .35, 1]], attack: .012, sub: .3 },
  glass: { layers: [[1, 3.5, 1.2, .12, 1], [2.01, 1, .3, .2, .12]], attack: .002 },
  marimba: { layers: [[1, 4, 2.2, .06, 1], [3.99, 1, .2, .08, .1]], attack: .002, sub: .12 },
  tap: { layers: [[1, 1, .8, .25, 1]], attack: .004, sub: .25 },
  tick: { layers: [[1, 3, 1, .5, 1]], attack: .001 },
};

let ctx: AudioContext | null = null;
let bus: { input: GainNode } | null = null;
/** A short, soft room: decaying stereo noise used as a reverb impulse. */
function room(c: BaseAudioContext) {
  const len = Math.round(c.sampleRate * .5), ir = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
  const conv = c.createConvolver(); conv.buffer = ir; return conv;
}
/** The shared output: notes go through a gentle compressor and a touch of room. Also used for offline previews. */
export function soundBus(c: BaseAudioContext) {
  const input = c.createGain(); input.gain.value = 1;
  const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = .002; comp.release.value = .15;
  const tone = c.createBiquadFilter(); tone.type = "lowpass"; tone.frequency.value = 9000;
  const verb = room(c), wet = c.createGain(); wet.gain.value = .16;
  input.connect(comp).connect(tone).connect(c.destination);
  tone.connect(verb).connect(wet).connect(c.destination);
  return input;
}
function output() {
  ctx ??= new AudioContext();
  ctx.resume().catch(() => {});
  bus ??= { input: soundBus(ctx) };
  return { ctx, input: bus.input };
}

function muted(kind: Sound) {
  const s = useStore.getState(), v = useVoice.getState();
  if (v.settings.suppressSoundEffects) return true;
  const prefs = (s.me?.settings as any)?.notifications;
  if (prefs?.sounds === false) return true;
  if ((kind === "pttOn" || kind === "pttOff") && v.settings.pttSounds === false) return true;
  return false;
}

/** Loudness at 100%: clear, but under people's voices. */
const LEVEL = .2;

/** Schedule one sound on any audio context (live, or offline for a preview). */
export function renderSound(c: BaseAudioContext, input: AudioNode, kind: Sound, at: number, gain: number) {
  for (const n of SOUNDS[kind]) {
    const t = TIMBRES[n.tone ?? "pluck"], start = at + n.at, peak = gain * (n.vol ?? 1), end = start + n.len;
    const pan = c.createStereoPanner(); pan.pan.value = n.pan ?? 0; pan.connect(input);
    const glide = (p: AudioParam, mul: number) => { p.setValueAtTime(n.f * mul, start); if (n.to) p.exponentialRampToValueAtTime(n.to * mul, start + Math.min(n.len * .7, .12)); };
    for (const [cm, ratio, depth, fade, level] of t.layers) {
      const car = c.createOscillator(), mod = c.createOscillator(), modGain = c.createGain(), amp = c.createGain();
      car.type = "sine"; mod.type = "sine";
      glide(car.frequency, cm); glide(mod.frequency, cm * ratio);
      // Brightness: the FM depth starts high and falls fast, like a struck key going mellow.
      modGain.gain.setValueAtTime(n.f * cm * depth, start);
      modGain.gain.exponentialRampToValueAtTime(Math.max(1, n.f * cm * depth * .02), start + Math.max(.02, n.len * fade));
      amp.gain.setValueAtTime(0, start);
      amp.gain.linearRampToValueAtTime(peak * level, start + t.attack);
      amp.gain.exponentialRampToValueAtTime(.0001, end);
      mod.connect(modGain).connect(car.frequency); car.connect(amp).connect(pan);
      car.start(start); mod.start(start); car.stop(end + .03); mod.stop(end + .03);
    }
    if (t.sub) {
      // A little body under the note, an octave down.
      const sub = c.createOscillator(), g = c.createGain(); sub.type = "sine"; glide(sub.frequency, .5);
      g.gain.setValueAtTime(0, start); g.gain.linearRampToValueAtTime(peak * t.sub, start + t.attack + .004); g.gain.exponentialRampToValueAtTime(.0001, start + n.len * .6);
      sub.connect(g).connect(pan); sub.start(start); sub.stop(start + n.len + .03);
    }
  }
}
export const soundNames = Object.keys(SOUNDS) as Sound[];

export function playSound(kind: Sound, volume = 1) {
  if (muted(kind)) return;
  try {
    const { ctx, input } = output();
    const master = Math.min(1, Math.max(0, useVoice.getState().settings.soundVolume ?? 1)) * volume * LEVEL;
    renderSound(ctx, input, kind, ctx.currentTime + .005, master);
  } catch { /* Audio is optional; never interfere with a call. */ }
}
/** Older name, kept for existing callers. */
export const playCallSound = (kind: Sound) => playSound(kind);

export function initCallSounds() {
  // Ringing never goes on forever: at most 30 s per call (Discord-like), and the caller's "calling" tone stops as
  // soon as someone picks up. A call that already rang out doesn't start ringing again on later updates.
  const MAX_RING_MS = 30_000;
  let timer: ReturnType<typeof setInterval> | null = null, stopAt = 0, ringingFor: string | null = null;
  const rangOut = new Set<string>();
  const stop = () => { if (timer) clearInterval(timer); timer = null; ringingFor = null; };
  const someoneElseJoined = (channelId: string) => {
    const s = useStore.getState(); return Object.values(s.voice).some((v) => v.channel_id === channelId && v.user_id !== s.me?.id);
  };
  onEvent("CALL_UPDATE", (call) => {
    const me = useStore.getState().me;
    const key = `${call.channel_id}:${call.started_at ?? ""}`;
    const incoming = !!me && call.ringing.includes(me.id) && useVoice.getState().channelId !== call.channel_id;
    const outgoing = useVoice.getState().channelId === call.channel_id && call.ringing.length > 0 && !someoneElseJoined(call.channel_id);
    if (!me || me.status === "dnd" || (!incoming && !outgoing) || rangOut.has(key)) { if (ringingFor === call.channel_id || !timer) stop(); return; }
    if (timer && ringingFor === call.channel_id) return; // already ringing for this call: keep the same 30 s window
    stop();
    ringingFor = call.channel_id; stopAt = Date.now() + MAX_RING_MS;
    const sound = incoming ? "ring" : "calling";
    playSound(sound);
    timer = setInterval(() => {
      const still = useVoice.getState().channelId;
      if (Date.now() >= stopAt || (incoming && still === call.channel_id) || (!incoming && (still !== call.channel_id || someoneElseJoined(call.channel_id)))) { rangOut.add(key); stop(); return; }
      playSound(sound);
    }, incoming ? 2600 : 3000);
  });
  onEvent("CALL_DELETE", (d: any) => { if (!d || !ringingFor || d.channel_id === ringingFor) { stop(); playSound("ended"); } });
  useVoice.subscribe((next, prev) => { if (next.channelId !== prev.channelId) stop(); });
  useStore.subscribe((s, p) => { if (ringingFor && s.voice !== p.voice && useVoice.getState().channelId === ringingFor && someoneElseJoined(ringingFor)) stop(); });

  // Other people joining / leaving the voice channel I'm in, and starting / stopping a stream.
  let room: string | null = null, since = 0;
  let here = new Map<string, boolean>(); // user → streaming
  const others = (channelId: string | null) => {
    const s = useStore.getState(), out = new Map<string, boolean>();
    if (!channelId || !s.me) return out;
    for (const v of Object.values(s.voice)) if (v.channel_id === channelId && v.user_id !== s.me.id) out.set(v.user_id, !!v.self_stream);
    return out;
  };
  const check = () => {
    const channelId = useVoice.getState().channelId;
    const now = others(channelId);
    if (channelId !== room) { room = channelId; since = Date.now(); here = now; return; }
    // Right after joining, the existing members "arrive" — that's not news.
    if (Date.now() - since > 1200) {
      let joined = false, left = false, streamOn = false, streamOff = false;
      for (const [u, streaming] of now) { if (!here.has(u)) joined = true; else if (streaming && !here.get(u)) streamOn = true; else if (!streaming && here.get(u)) streamOff = true; }
      for (const u of here.keys()) if (!now.has(u)) left = true;
      if (joined) playSound("userJoin"); else if (left) playSound("userLeave");
      else if (streamOn) playSound("streamStart", .8); else if (streamOff) playSound("streamStop", .8);
    }
    here = now;
  };
  useStore.subscribe((s, p) => { if (s.voice !== p.voice) check(); });
  useVoice.subscribe((s, p) => {
    if (s.channelId !== p.channelId) check();
    if (s.channelId && s.sharing !== p.sharing) playSound(s.sharing ? "streamStart" : "streamStop");
    if (s.channelId && s.pttActive !== p.pttActive && s.settings.mode === "ptt") playSound(s.pttActive ? "pttOn" : "pttOff");
    if (p.status === "connected" && s.status === "reconnecting") playSound("disconnect", .7);
  });
}
