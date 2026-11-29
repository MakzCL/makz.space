import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/barlow-semi-condensed/500.css";
import "@fontsource/barlow-semi-condensed/600.css";
import "./style.css";
import { Canvas, createEffect, idleCtx, type Params } from "../src/lib/fx";

declare const __VERSION__: string;
const VERSION = __VERSION__;
const REPO = "https://github.com/MakzCL/makz.space";
const TAG = `quasar-v${VERSION}`;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---- downloads: every link points at the release built for this version ----------------------
const files: Record<string, string> = {
  windows: `QUASAR_${VERSION}_x64-setup.exe`,
  mac: `QUASAR_${VERSION}_aarch64.dmg`,
  appimage: `QUASAR_${VERSION}_amd64.AppImage`,
  deb: `QUASAR_${VERSION}_amd64.deb`,
};
document.querySelectorAll<HTMLAnchorElement>("a[data-dl]").forEach((a) => (a.href = `${REPO}/releases/download/${TAG}/${files[a.dataset.dl!]}`));
document.querySelectorAll<HTMLAnchorElement>("a.rel").forEach((a) => {
  a.href = `${REPO}/releases/tag/${TAG}`;
  a.target = "_blank";
  a.rel = "noopener";
});
document.querySelectorAll(".ver").forEach((e) => (e.textContent = VERSION));

// ---- the real effects engine, low resolution, drawn only while on screen ---------------------
type Draw = (now: number) => void;
const draws = new Set<Draw>();
function loop(now: number) {
  draws.forEach((d) => d(now));
  if (!reduce) requestAnimationFrame(loop);
}

function effect(id: string, params: Params, w: number, h: number, paint: (cv: Canvas) => void, fps = 24) {
  const fx = createEffect(id);
  if (!fx) return null;
  const cv = new Canvas(w, h);
  let last = 0, pt = 0;
  return (now: number, force = false) => {
    const dt = (now - last) / 1000;
    if (!force && dt < 1 / fps) return;
    last = now;
    const c = idleCtx(now / 1000, Math.min(dt, 0.1), w / h);
    pt += dt;
    if (id === "game-pulse") c.game = { active: true, health: 0.35 + 0.3 * Math.sin(now / 2400), team: "CT", sinceHit: (now / 1000) % 2.2, sinceKill: 9, flashed: 0, burning: false, bomb: (now / 1000) % 8 > 5 ? "planted" : "none" };
    if (id === "ripple" && pt > 0.8) {
      pt = 0;
      c.presses = [{ u: Math.random(), v: Math.random() }];
    }
    fx(c, params, cv);
    paint(cv);
  };
}

function canvasEffect(el: HTMLCanvasElement, id: string, params: Params, w: number, h: number, key = "") {
  el.width = w;
  el.height = h;
  const ctx = el.getContext("2d")!;
  const img = ctx.createImageData(w, h);
  const step = effect(id, params, w, h, (cv) => {
    const d = img.data;
    for (let i = 0, j = 0; i < cv.px.length; i += 3, j += 4) {
      d[j] = Math.min(255, cv.px[i] * 255);
      d[j + 1] = Math.min(255, cv.px[i + 1] * 255);
      d[j + 2] = Math.min(255, cv.px[i + 2] * 255);
      d[j + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  });
  if (!step) return () => {};
  let visible = false;
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
  io.observe(el);
  step(performance.now(), true); // a lit frame at once, even with motion reduced
  const d: Draw = (now) => visible && !paused.has(key) && step(now);
  draws.add(d);
  return () => {
    draws.delete(d);
    io.disconnect();
  };
}

// pause buttons: each stops its own visual on its current frame
const paused = new Set<string>();
document.querySelectorAll<HTMLButtonElement>("button[data-pause]").forEach((b) =>
  b.addEventListener("click", () => {
    const k = b.dataset.pause!;
    const on = !paused.has(k);
    on ? paused.add(k) : paused.delete(k);
    b.setAttribute("aria-pressed", String(on));
    b.setAttribute("aria-label", `${on ? "Play" : "Pause"} ${k === "fx" ? "the effect" : "the lights"}`);
  }),
);

// the effect library: one live stage, switched from the list
const stage = document.getElementById("fx-stage") as HTMLCanvasElement | null;
if (stage) {
  const params: Record<string, Params> = { nebula: { palette: "synth" }, visualizer: { style: "bars" }, starfield: { mode: "rainbow" } };
  let stop: (() => void) | null = null;
  const show = (id: string) => {
    stop?.();
    stop = canvasEffect(stage, id, params[id] ?? {}, 160, 90, "fx");
  };
  document.querySelectorAll<HTMLButtonElement>(".q-fxrow").forEach((b) =>
    b.addEventListener("click", () => {
      document.querySelectorAll(".q-fxrow").forEach((x) => {
        x.classList.toggle("is-on", x === b);
        x.setAttribute("aria-pressed", String(x === b));
      });
      show(b.dataset.effectId!);
    }),
  );
  show("nebula");
}

/** Draw one row of a canvas as square LED pads with brass edges, the app's own signature. */
function drawPads(el: HTMLCanvasElement, cv: Canvas, W: number, H: number, row: number, size: number, gap: number, rows = 1) {
  const ctx = el.getContext("2d")!;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = el.clientWidth, h = el.clientHeight;
  if (!w) return;
  if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) {
    el.width = Math.round(w * dpr);
    el.height = Math.round(h * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const inset = rows > 1 ? 0 : 12;
  const n = Math.floor((w - inset * 2 + gap) / (size + gap));
  const left = inset + (w - inset * 2 - (n * (size + gap) - gap)) / 2;
  const top = (h - (rows * (size + gap) - gap)) / 2;
  for (let r = 0; r < rows; r++) {
    const y = Math.min(H - 1, rows > 1 ? Math.floor(((r + 0.5) / rows) * H) : row);
    for (let i = 0; i < n; i++) {
      const x = Math.min(W - 1, Math.floor(((i + 0.5) / n) * W));
      const k = (y * W + x) * 3;
      const c = [cv.px[k], cv.px[k + 1], cv.px[k + 2]].map((v) => Math.round(Math.min(1, v) * 255));
      const px = left + i * (size + gap), py = top + r * (size + gap);
      ctx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`;
      ctx.fillRect(px, py, size, size);
      ctx.strokeStyle = "rgba(212,176,106,.5)";
      ctx.strokeRect(px + 0.5, py + 0.5, size - 1, size - 1);
    }
  }
}

// the statement's band: the board's pads, four rows deep, running Nebula
const band = document.querySelector<HTMLCanvasElement>("canvas.q-band");
if (band) {
  const W = 64, H = 16;
  const step = effect("nebula", { palette: "synth", speed: 0.12 }, W, H, (cv) => { const size = innerWidth < 640 ? 14 : 28, gap = innerWidth < 640 ? 6 : 10; drawPads(band, cv, W, H, 0, size, gap, Math.max(2, Math.floor((band.clientHeight + gap) / (size + gap)))); }, 24);
  if (step) {
    let visible = false;
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(band);
    requestAnimationFrame((t) => step(t, true));
    draws.add((now) => visible && !paused.has("band") && step(now));
  }
}

// ---- the hero window: each device's LED pads sample one shared canvas, as the app does --------
const pads = [...document.querySelectorAll<HTMLCanvasElement>("canvas.q-pads")];
if (pads.length) {
  const W = 64, H = 8;
  const paint = (cv: Canvas) => pads.forEach((el, r) => drawPads(el, cv, W, H, Math.min(H - 1, r), 10, 5));
  const step = effect("rainbow-wave", { speed: 0.25, scale: 0.9, saturation: 0.85 }, W, H, paint, 30);
  if (step) {
    let visible = true;
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(pads[0]);
    requestAnimationFrame((t) => step(t, true));
    draws.add((now) => visible && step(now));
  }
}
requestAnimationFrame(loop);

// ---- the live demo: the real app loads only when asked --------------------------------------
const frame = document.getElementById("demo-frame") as HTMLIFrameElement | null;
const play = document.getElementById("demo-play");
play?.addEventListener("click", () => {
  if (!frame) return;
  frame.src = frame.dataset.src!;
  frame.hidden = false;
  frame.closest(".q-demo")?.classList.add("is-live");
  frame.focus();
});
