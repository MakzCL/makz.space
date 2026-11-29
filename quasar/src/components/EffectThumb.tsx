import { useEffect, useRef } from "react";
import { Canvas, createEffect, idleCtx } from "../lib/fx";
import type { Params } from "../lib/fx";

// One shared animation loop for every thumbnail on screen.
const live = new Set<(t: number, dt: number) => void>();
let running = false;
let last = 0;
function loop(now: number) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  live.forEach((f) => f(now / 1000, dt));
  if (live.size) requestAnimationFrame(loop);
  else running = false;
}

/**
 * Where a tile's clock starts, so the first paint shows the effect lit:
 * Breathing at its inhale peak, Comet with its head mid-run. The effect
 * itself is untouched; only the starting moment moves.
 */
const PHASE: Record<string, (p: Params) => number> = {
  breathing: (p) => 0.5 / Math.max(Number(p.speed ?? 0.6), 0.05),
  comet: (p) => 0.6 / Math.max(Number(p.speed ?? 0.6), 0.05),
};

/** A live, low-resolution render of an effect using the TS port. */
/**
 * With `still`, the tile shows one lit frame of the real effect and plays
 * only while its card is hovered or focused: a library of sixteen tiles then
 * costs nothing while the app idles.
 */
export function EffectThumb({ effect, params, w = 64, h = 36, className, still }: { effect: string; params: Params; w?: number; h?: number; className?: string; still?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const p = useRef(params);
  p.current = params;
  useEffect(() => {
    const el = ref.current!;
    el.width = w;
    el.height = h;
    const fx = createEffect(effect);
    if (!fx) return;
    const cv = new Canvas(w, h);
    const ctx = el.getContext("2d")!;
    const img = ctx.createImageData(w, h);
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    let pressT = 0;
    let start = -1;
    const phase = PHASE[effect]?.(p.current) ?? 0;
    const tick = (t: number, dt: number) => {
      if (!visible) return;
      if (start < 0) start = t;
      const c = idleCtx(t - start + phase, dt, w / h);
      pressT += dt;
      if (pressT > 0.9 && effect === "ripple") {
        pressT = 0;
        c.presses = [{ u: Math.random(), v: Math.random() }];
      }
      fx(c, p.current, cv);
      const d = img.data;
      for (let i = 0, j = 0; i < cv.px.length; i += 3, j += 4) {
        d[j] = Math.min(255, cv.px[i] * 255);
        d[j + 1] = Math.min(255, cv.px[i + 1] * 255);
        d[j + 2] = Math.min(255, cv.px[i + 2] * 255);
        d[j + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    };
    const play = () => {
      live.add(tick);
      if (!running) {
        running = true;
        last = performance.now();
        requestAnimationFrame(loop);
      }
    };
    const pause = () => live.delete(tick);
    const host = still ? (el.closest("button, .card") as HTMLElement | null) : null;
    if (host) {
      // one lit frame: simulate 1.5 s so particles exist, ending on the lit phase
      const still1 = () => {
        const now = performance.now() / 1000;
        start = now + 1.5;
        for (let i = 0; i <= 45; i++) tick(now + i / 30, 1 / 30);
        start = -1;
      };
      still1();
      const stop = () => { pause(); still1(); };
      host.addEventListener("pointerenter", play);
      host.addEventListener("focus", play);
      host.addEventListener("pointerleave", stop);
      host.addEventListener("blur", stop);
      return () => {
        pause();
        io.disconnect();
        host.removeEventListener("pointerenter", play);
        host.removeEventListener("focus", play);
        host.removeEventListener("pointerleave", stop);
        host.removeEventListener("blur", stop);
      };
    }
    play();
    return () => {
      pause();
      io.disconnect();
    };
  }, [effect, w, h]);
  return <canvas ref={ref} className={className} />;
}
