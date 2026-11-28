import { onEvent, useStore } from "../store.ts";
import { useVoice } from "./session.ts";

/**
 * SEND's interface sounds: original, synthesised in the browser (no audio files).
 * Tuned to hit like the sounds of popular voice chat apps without copying any of them: short (0.1 to 0.3 s), round,
 * nearly pure tones that "scoop" up into their pitch in a few hundredths of a second (the bubbly "bloop"), in the
 * 500 to 1500 Hz range for joins and messages and lower for the mic, dry and close. The melodies are SEND's own.
 */
export type Sound =
  | "join" | "leave" | "userJoin" | "userLeave" | "move"
  | "mute" | "unmute" | "deafen" | "undeafen"
  | "streamStart" | "streamStop" | "viewerJoin"
  | "pttOn" | "pttOff" | "disconnect"
  | "message" | "mention"
  | "calling" | "ring" | "ended";

/**
 * A note: pitch in Hz, start and length in seconds, loudness 0 to 1, timbre, stereo position (-1 to 1), and `scoop`:
 * the note starts at f × scoop and slides to f over the first ~35 ms (below 1 slides up, above 1 slides down).
 * `to` glides the whole note to another pitch.
 */
type Tone = "bubble" | "pop" | "chirp" | "tick";
type Note = { f: number; to?: number; at: number; len: number; vol?: number; tone?: Tone; pan?: number; scoop?: number };

// Note names to Hz, so the melodies read like music.
const N = { D4: 293.7, E4: 329.6, Fs4: 370, G4: 392, A4: 440, B4: 493.9, C5: 523.3, D5: 587.3, E5: 659.3, Fs5: 740, G5: 784, Gs5: 830.6, A5: 880, B5: 987.8, C6: 1046.5, Cs6: 1108.7, D6: 1174.7, E6: 1318.5, Fs6: 1480, G6: 1568, A6: 1760 };
const up = .72, down = 1.3; // scoops: slide up into the note, or fall into it

const SOUNDS: Record<Sound, Note[]> = {
  // You join / leave: two bloops a fifth apart, up or down.
  join: [{ f: N.D5, at: 0, len: .13, scoop: up }, { f: N.A5, at: .085, len: .24, scoop: up }],
  leave: [{ f: N.A5, at: 0, len: .13, scoop: down }, { f: N.D5, at: .085, len: .26, scoop: down }],
  // Someone else joins / leaves: the same shape a fourth higher and a little softer.
  userJoin: [{ f: N.G5, at: 0, len: .12, vol: .78, scoop: up }, { f: N.D6, at: .08, len: .22, vol: .78, scoop: up, pan: .15 }],
  userLeave: [{ f: N.D6, at: 0, len: .12, vol: .78, scoop: down, pan: .15 }, { f: N.G5, at: .08, len: .24, vol: .78, scoop: down }],
  move: [{ f: N.E5, at: 0, len: .1, scoop: up }, { f: N.A5, at: .07, len: .1, scoop: up }, { f: N.E6, at: .14, len: .22, scoop: up }],
  // Mic and headphones: low, quick pops; down for off, up for on.
  mute: [{ f: N.B4, at: 0, len: .08, tone: "pop", scoop: down }, { f: N.E4, at: .06, len: .13, tone: "pop", scoop: down }],
  unmute: [{ f: N.E4, at: 0, len: .08, tone: "pop", scoop: up }, { f: N.B4, at: .06, len: .13, tone: "pop", scoop: up }],
  deafen: [{ f: N.D5, at: 0, len: .07, tone: "pop", scoop: down }, { f: N.A4, at: .055, len: .07, tone: "pop", scoop: down }, { f: N.D4, at: .11, len: .15, tone: "pop", scoop: down }],
  undeafen: [{ f: N.D4, at: 0, len: .07, tone: "pop", scoop: up }, { f: N.A4, at: .055, len: .07, tone: "pop", scoop: up }, { f: N.D5, at: .11, len: .15, tone: "pop", scoop: up }],
  // Going live: a quick climbing run of bloops; stop runs back down.
  streamStart: [{ f: N.D5, at: 0, len: .1, vol: .7, scoop: up, pan: -.2 }, { f: N.A5, at: .05, len: .1, vol: .7, scoop: up }, { f: N.D6, at: .1, len: .1, vol: .7, scoop: up, pan: .2 }, { f: N.Fs6, at: .15, len: .26, vol: .65, tone: "chirp", scoop: up }],
  streamStop: [{ f: N.Fs6, at: 0, len: .1, vol: .6, tone: "chirp", scoop: down, pan: .2 }, { f: N.D6, at: .05, len: .1, vol: .7, scoop: down }, { f: N.A5, at: .1, len: .1, vol: .7, scoop: down, pan: -.2 }, { f: N.D5, at: .15, len: .26, vol: .7, scoop: down }],
  viewerJoin: [{ f: N.A5, at: 0, len: .1, vol: .5, tone: "chirp", scoop: up }, { f: N.E6, at: .06, len: .16, vol: .45, tone: "chirp", scoop: up }],
  // Push-to-talk: barely-there ticks.
  pttOn: [{ f: 1700, at: 0, len: .03, vol: .28, tone: "tick" }],
  pttOff: [{ f: 1250, at: 0, len: .03, vol: .24, tone: "tick" }],
  disconnect: [{ f: N.A5, at: 0, len: .1, scoop: down }, { f: N.E5, at: .08, len: .1, scoop: down }, { f: N.A4, at: .16, len: .28, scoop: down }],
  // Messages: one quick bright chirp that bounces up; mentions bounce twice.
  message: [{ f: N.E6, at: 0, len: .07, tone: "chirp", vol: .8, scoop: .8 }, { f: N.A6, at: .05, len: .14, tone: "chirp", vol: .7, scoop: .85 }],
  mention: [{ f: N.Cs6, at: 0, len: .07, tone: "chirp", vol: .85, scoop: .8 }, { f: N.Fs6, at: .05, len: .08, tone: "chirp", vol: .8, scoop: .85 }, { f: N.A6, at: .1, len: .18, tone: "chirp", vol: .75, scoop: .85 }],
  // Calls: the caller hears two soft bloops; the person being called hears a bouncy little tune.
  calling: [{ f: N.E5, at: 0, len: .22, vol: .6, scoop: up }, { f: N.B5, at: .2, len: .34, vol: .6, scoop: up }],
  ring: [
    { f: N.B5, at: 0, len: .12, scoop: up }, { f: N.E6, at: .14, len: .12, scoop: up, pan: .15 }, { f: N.B5, at: .28, len: .12, scoop: up },
    { f: N.Gs5, at: .42, len: .2, scoop: up, pan: -.15 },
    { f: N.A5, at: .7, len: .12, scoop: up }, { f: N.Cs6, at: .84, len: .12, scoop: up, pan: .15 }, { f: N.E6, at: .98, len: .34, scoop: up },
  ],
  ended: [{ f: N.E6, at: 0, len: .1, scoop: down }, { f: N.B5, at: .08, len: .1, scoop: down }, { f: N.E5, at: .16, len: .3, scoop: down }],
};

/**
 * Timbres: [carrier multiple, FM ratio, FM depth (× pitch), how fast the depth fades vs. the note, level]. The
 * bubble is almost a pure tone with a soft edge at the start; chirps are a touch brighter, pops rounder.
 */
const TIMBRES: Record<Tone, { layers: [number, number, number, number, number][]; attack: number; sub: number }> = {
  bubble: { layers: [[1, 1, .16, .25, 1], [2, 1, .04, .2, .06]], attack: .011, sub: .45 },
  pop: { layers: [[1, 1, .12, .3, 1]], attack: .009, sub: .55 },
  chirp: { layers: [[1, 1, .24, .2, 1], [2, 1, .06, .15, .07]], attack: .008, sub: .3 },
  tick: { layers: [[1, 2, .4, .5, 1]], attack: .004, sub: 0 },
};
/** Everything sits an octave below the written notes: warm and full instead of bright and piercing. */
const PITCH = .5;
/** How long notes ring and how far apart they are, relative to the written values. */
const RING = 1.35, SPREAD = 1.15;

let ctx: AudioContext | null = null;
let bus: { input: GainNode } | null = null;
/** A short, soft room: decaying stereo noise used as a reverb impulse. */
function room(c: BaseAudioContext) {
  const len = Math.round(c.sampleRate * .22), ir = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4); }
  const conv = c.createConvolver(); conv.buffer = ir; return conv;
}
/** The shared output: notes go through a gentle compressor and a touch of room. Also used for offline previews. */
export function soundBus(c: BaseAudioContext) {
  const input = c.createGain(); input.gain.value = 1;
  // Warm and never sharp: a little extra low end, the top above ~3 kHz rolled off, then a limiter so no sound can
  // jump out at someone wearing headphones.
  const warm = c.createBiquadFilter(); warm.type = "lowshelf"; warm.frequency.value = 220; warm.gain.value = 4;
  const soft = c.createBiquadFilter(); soft.type = "lowpass"; soft.frequency.value = 3200; soft.Q.value = .5;
  const comp = c.createDynamicsCompressor(); comp.threshold.value = -22; comp.knee.value = 6; comp.ratio.value = 12; comp.attack.value = .003; comp.release.value = .12;
  const tone = c.createGain(); tone.gain.value = .46;
  const verb = room(c), wet = c.createGain(); wet.gain.value = .05;
  input.connect(warm).connect(soft).connect(comp).connect(tone).connect(c.destination);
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
    const t = TIMBRES[n.tone ?? "bubble"], len = n.len * RING, start = at + n.at * SPREAD, peak = gain * (n.vol ?? 1), end = start + len;
    const pan = c.createStereoPanner(); pan.pan.value = n.pan ?? 0; pan.connect(input);
    // The scoop: start off-pitch and slide onto the note quickly; that slide is what makes it a "bloop".
    const glide = (p: AudioParam, mul: number) => {
      const f = n.f * PITCH * mul;
      p.setValueAtTime(f * (n.scoop ?? 1), start);
      if (n.scoop) p.exponentialRampToValueAtTime(f, start + Math.min(.04, len * .4));
      if (n.to) p.exponentialRampToValueAtTime(n.to * PITCH * mul, start + Math.min(len * .7, .12));
    };
    for (const [cm, ratio, depth, fade, level] of t.layers) {
      const car = c.createOscillator(), mod = c.createOscillator(), modGain = c.createGain(), amp = c.createGain();
      car.type = "sine"; mod.type = "sine";
      glide(car.frequency, cm); glide(mod.frequency, cm * ratio);
      // Brightness: the FM depth starts high and falls fast, like a struck key going mellow.
      modGain.gain.setValueAtTime(n.f * PITCH * cm * depth, start);
      modGain.gain.exponentialRampToValueAtTime(Math.max(1, n.f * PITCH * cm * depth * .02), start + Math.max(.02, len * fade));
      amp.gain.setValueAtTime(0, start);
      amp.gain.linearRampToValueAtTime(peak * level, start + t.attack);
      amp.gain.exponentialRampToValueAtTime(.0001, end);
      mod.connect(modGain).connect(car.frequency); car.connect(amp).connect(pan);
      car.start(start); mod.start(start); car.stop(end + .03); mod.stop(end + .03);
    }
    if (t.sub) {
      // Body: a soft sine an octave below, so the sound has weight instead of just a bright edge.
      const body = c.createOscillator(), g = c.createGain(); body.type = "sine"; glide(body.frequency, .5);
      g.gain.setValueAtTime(0, start); g.gain.linearRampToValueAtTime(peak * t.sub, start + t.attack + .006); g.gain.exponentialRampToValueAtTime(.0001, start + len * .85);
      body.connect(g).connect(pan); body.start(start); body.stop(start + len + .03);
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
