import { useEffect, useRef, useState } from "react";
import { latestFrame, useFrame } from "../app/store";
import type { DeviceInfo, DeviceKind, Snapshot } from "../lib/types";

/** Board reference prefixes, the way a PCB silkscreen names its parts. */
const PREFIX: Record<DeviceKind, string> = {
  motherboard: "MB", gpu: "GPU", ram: "DIMM", cooler: "PUMP", fan: "FAN", "led-strip": "STRIP", case: "CASE", light: "LT",
  keyboard: "KB", mouse: "MS", mousepad: "PAD", headset: "HS", "headset-stand": "STND", keypad: "KP", controller: "CTL",
  speaker: "SPK", microphone: "MIC", other: "U",
};

/** "DIMM2", "FAN1": the device's designator among devices of its kind. */
export function designator(d: DeviceInfo, all: Snapshot["devices"]) {
  const same = all.filter((x) => x.info.kind === d.kind);
  const n = Math.max(1, same.findIndex((x) => x.info.id === d.id) + 1);
  return `${PREFIX[d.kind]}${n}`;
}

/** The LED range label, D1–D120. */
export const ledRange = (n: number) => (n > 0 ? `D1–D${n}` : "No LEDs");

/**
 * The device's live LEDs as a row of solder pads. Long devices are sampled
 * down to `max` pads so a 500-LED strip and a 1-LED mouse both read.
 */
export function Pads({ id, count, max = 40, size = 9, fit }: { id: string; count: number; max?: number; size?: number; fit?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const gap = Math.max(3, Math.round(size * 0.45));
  // with `fit`, drop pads (never shrink them) to fit the row's free width
  const [room, setRoom] = useState(Infinity);
  useEffect(() => {
    const c = ref.current, row = c?.parentElement;
    if (!fit || !c || !row) return;
    const measure = () => {
      const others = [...row.children].filter((e) => e !== c).reduce((w, e) => w + (e as HTMLElement).offsetWidth, 0);
      const gaps = parseFloat(getComputedStyle(row).columnGap || "0") * (row.children.length - 1);
      setRoom(Math.max(1, Math.floor((row.clientWidth - others - gaps - 24 + gap) / (size + gap))));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(row);
    return () => ro.disconnect();
  }, [fit, size, gap]);
  const n = Math.max(1, Math.min(count || 1, max, room));

  const draw = (c8?: Uint8Array) => {
    const c = ref.current;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = n * size + (n - 1) * gap, H = size;
    if (c.width !== W * dpr) {
      c.width = W * dpr;
      c.height = H * dpr;
      c.style.width = `${W}px`;
      c.style.height = `${H}px`;
    }
    const ctx = c.getContext("2d")!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const leds = c8 ? c8.length / 3 : 0;
    for (let i = 0; i < n; i++) {
      const x = i * (size + gap);
      let r = 0, g = 0, b = 0;
      if (leds && count) {
        const k = Math.min(leds - 1, Math.floor(((i + 0.5) / n) * leds)) * 3;
        r = c8![k]; g = c8![k + 1]; b = c8![k + 2];
      }
      // the pad: brass when dark, the LED's own colour when lit
      const lit = r + g + b > 24;
      ctx.fillStyle = lit ? `rgb(${r},${g},${b})` : "#5b4a2c";
      ctx.fillRect(x, 0, size, size);
      ctx.fillStyle = lit ? "rgba(255,255,255,.35)" : "rgba(212,176,106,.45)";
      ctx.fillRect(x + 1, 1, size - 2, 1);
      // a brass edge, so a dim LED still reads as a square pad
      ctx.strokeStyle = "rgba(212,176,106,.5)";
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, 0.5, size - 1, size - 1);
    }
  };

  useFrame((f) => draw(f.devices.get(id)));
  useEffect(() => draw(latestFrame()?.devices.get(id)));
  return <canvas ref={ref} className="pads" aria-hidden="true" />;
}
