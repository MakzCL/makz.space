import { motion } from "motion/react";
import { Blend, Cable, Download, Keyboard, Layers, LayoutGrid, Minus, RefreshCw, Settings2, Sparkles, Square, Users, X, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useFrame, useStore, type Route } from "../app/store";

async function win() {
  const { getCurrentWindow } = await import("@tauri-apps/api/window");
  return getCurrentWindow();
}

type Page = Exclude<Route["page"], "device">;
export const NAV: { page: Page; label: string; hint: string; icon: LucideIcon }[] = [
  { page: "rig", label: "Rig", hint: "Your devices and output", icon: LayoutGrid },
  { page: "studio", label: "Studio", hint: "Layer effects on the desk", icon: Layers },
  { page: "library", label: "Effects", hint: "Pick a base effect", icon: Sparkles },
  { page: "macros", label: "Macros", hint: "Record and bind sequences", icon: Keyboard },
  { page: "profiles", label: "Profiles", hint: "Scenes that follow your apps", icon: Users },
  { page: "integrations", label: "Links", hint: "OpenRGB, audio, games", icon: Cable },
  { page: "settings", label: "Settings", hint: "Startup, updates, diagnostics", icon: Settings2 },
];

const hex = (r: number, g: number, b: number) => `rgb(${r | 0},${g | 0},${b | 0})`;

/**
 * Feeds the live lighting into CSS: --live-0..4 sampled across the canvas
 * and --live as their mix. Ten updates a second is plenty for a glow.
 */
export function useLiveColours() {
  const last = useRef(0);
  useFrame((f) => {
    const now = performance.now();
    if (now - last.current < 100) return;
    last.current = now;
    const root = document.documentElement.style;
    let sr = 0, sg = 0, sb = 0;
    const y = (f.h / 2) | 0;
    for (let i = 0; i < 5; i++) {
      const x = Math.min(f.w - 1, ((i + 0.5) / 5) * f.w) | 0;
      const o = (y * f.w + x) * 3;
      // keep the glow visible when a colour is dim
      const r = f.canvas[o], g = f.canvas[o + 1], b = f.canvas[o + 2];
      const m = Math.max(r, g, b, 1), k = m < 90 ? 90 / m : 1;
      root.setProperty(`--live-${i}`, hex(Math.min(255, r * k), Math.min(255, g * k), Math.min(255, b * k)));
      sr += r; sg += g; sb += b;
    }
    root.setProperty("--live", hex(sr / 5, sg / 5, sb / 5));
  });
}

/** One pointer listener: the card under the cursor gets --mx/--my for its light. */
export function useSpotlight() {
  useEffect(() => {
    let raf = 0, ev: PointerEvent | null = null;
    const run = () => {
      raf = 0;
      const e = ev!;
      const el = (e.target as Element | null)?.closest?.(".card, .btn") as HTMLElement | null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    const move = (e: PointerEvent) => {
      ev = e;
      if (!raf) raf = requestAnimationFrame(run);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);
}

/** Black or white, whichever reads on the accent. */
export function inkFor(c: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(c);
  if (!m) return "#fff";
  const n = parseInt(m[1], 16);
  const l = 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
  return l > 150 ? "#07060b" : "#fff";
}

function Core({ onClick }: { onClick: () => void }) {
  return (
    <button className="core" aria-label="Open the orbit menu" title="Orbit menu (Ctrl+K)" onClick={onClick}>
      <span className="halo" />
      <span className="disk" />
      <img src="./mark.svg" alt="" />
    </button>
  );
}

/** The left rail: core, sections, profile and settings. */
export function Rail({ onMenu }: { onMenu: () => void }) {
  const { route, go, profile } = useStore();
  const active = route.page === "device" ? "rig" : route.page;
  const item = (n: (typeof NAV)[number], i: number) => {
    const I = n.icon;
    const on = active === n.page;
    return (
      <button key={n.page} className={`orb${on ? " on" : ""}`} aria-current={on ? "page" : undefined} onClick={() => go({ page: n.page } as Route)}>
        {on && <motion.span layoutId="orbit" className="ring" transition={{ type: "spring", stiffness: 520, damping: 38 }} />}
        <I size={18} strokeWidth={1.7} />
        <span className="flyout">
          <i>0{i + 1}</i>
          {n.label}
        </span>
      </button>
    );
  };
  return (
    <nav className="rail" data-tauri-drag-region>
      <Core onClick={onMenu} />
      <div className="orbs">{NAV.slice(0, 6).map(item)}</div>
      <div className="orbs foot">
        <button className="orb prof" title={`Profile: ${profile.name}`} onClick={() => go({ page: "profiles" })}>
          <span className="pdot" style={{ background: profile.accent, color: profile.accent }} />
          <span className="flyout">{profile.name}</span>
        </button>
        {item(NAV[6], 6)}
      </div>
    </nav>
  );
}

const TITLES: Record<Route["page"], string> = {
  rig: "Rig", device: "Device", studio: "Studio", library: "Effects", macros: "Macros",
  profiles: "Profiles", integrations: "Links", settings: "Settings",
};

/** The thin top strip: where you are, the live spectrum, telemetry, window controls. */
export function Header({ onMenu }: { onMenu: () => void }) {
  const { api, route, snap } = useStore();
  const fps = useRef<HTMLElement>(null);
  const ms = useRef<HTMLElement>(null);
  useFrame((f) => {
    if (fps.current) fps.current.textContent = f.stats.fps.toFixed(0);
    if (ms.current) ms.current.textContent = f.stats.frame_ms.toFixed(1);
  });
  const dev = route.page === "device" ? snap.devices.find((d) => d.info.id === route.id) : null;
  return (
    <header className="topbar" data-tauri-drag-region>
      <div className="crumb" data-tauri-drag-region>
        <span>QUASAR</span>
        <i>/</i>
        <b key={route.page}>{TITLES[route.page]}</b>
        {dev && (
          <>
            <i>/</i>
            <b>{dev.info.name}</b>
          </>
        )}
      </div>
      <div className="right" data-tauri-drag-region>
        <button className="kbd" onClick={onMenu}>
          <Blend size={13} /> Orbit <kbd>Ctrl K</kbd>
        </button>
        <span className="spectrum" title="Live output" />
        <span className="tele">
          <b ref={fps}>60</b>fps <b ref={ms}>0.0</b>ms
        </span>
        {api.desktop ? (
          <div className="winctl">
            <button aria-label="Minimise" onClick={async () => (await win()).minimize()}>
              <Minus size={15} />
            </button>
            <button aria-label="Maximise" onClick={async () => (await win()).toggleMaximize()}>
              <Square size={12} />
            </button>
            <button className="close" aria-label="Close to tray" onClick={async () => (await win()).close()}>
              <X size={16} />
            </button>
          </div>
        ) : (
          <div className="row" style={{ paddingRight: 14, gap: 8 }}>
            <span className="badge demo">Demo</span>
            <a className="btn sm primary" href="../#download" target="_top">
              <Download size={14} /> Get the app
            </a>
          </div>
        )}
      </div>
    </header>
  );
}

// ---------- the orbit menu ----------

const R0 = 92, R1 = 178, C = 200, GAP = 2.2;
function sector(i: number, n: number) {
  const span = 360 / n;
  const a0 = ((i * span - 90 - span / 2 + GAP) * Math.PI) / 180;
  const a1 = (((i + 1) * span - 90 - span / 2 - GAP) * Math.PI) / 180;
  const r0 = R0, r1 = R1;
  const p = (r: number, a: number) => `${C + r * Math.cos(a)} ${C + r * Math.sin(a)}`;
  return `M${p(r0, a0)} L${p(r1, a0)} A${r1} ${r1} 0 0 1 ${p(r1, a1)} L${p(r0, a1)} A${r0} ${r0} 0 0 0 ${p(r0, a0)} Z`;
}

type Slot = { label: string; hint: string; icon: LucideIcon; run: () => void; on?: boolean };

/**
 * A radial menu: aim with the pointer (anywhere on screen, like a weapon
 * wheel), click or Enter to go; 1-8 jump straight there. Profiles sit in a
 * row underneath.
 */
export function OrbitMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { route, go, api, setSnap, snap, toast } = useStore();
  const [sel, setSel] = useState(0);
  const selRef = useRef(0);
  selRef.current = sel;
  const wheel = useRef<SVGSVGElement>(null);
  const active = route.page === "device" ? "rig" : route.page;
  const slots: Slot[] = [
    ...NAV.map((n) => ({ label: n.label, hint: n.hint, icon: n.icon, on: active === n.page, run: () => go({ page: n.page } as Route) })),
    {
      label: "Rescan",
      hint: "Look for new devices",
      icon: RefreshCw,
      run: async () => {
        toast("Rescanning devices…");
        setSnap(await api.rescan());
      },
    },
  ];
  const n = slots.length;

  useEffect(() => {
    if (!open) return;
    setSel(Math.max(0, slots.findIndex((s) => s.on)));
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      const d = /^[1-9]$/.test(e.key) ? +e.key - 1 : -1;
      if (d >= 0 && d < n) {
        e.preventDefault();
        slots[d].run();
        return onClose();
      }
      if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "Tab") {
        e.preventDefault();
        setSel((s) => (s + 1) % n);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        setSel((s) => (s + n - 1) % n);
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        slots[selRef.current].run();
        onClose();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;
  const aim = (e: React.PointerEvent) => {
    const r = wheel.current!.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
    if (Math.hypot(x, y) < (R0 * r.width) / 400 * 0.7) return;
    const deg = ((Math.atan2(y, x) * 180) / Math.PI + 90 + 360 / n / 2 + 360) % 360;
    setSel(Math.floor(deg / (360 / n)) % n);
  };
  const cur = slots[sel];
  const CurIcon = cur.icon;
  return (
    <div
      className="orbit-menu"
      onPointerMove={aim}
      onClick={(e) => {
        if ((e.target as Element).closest(".pros")) return;
        // a click in the hole or on the backdrop closes; on the wheel it goes
        const r = wheel.current!.getBoundingClientRect();
        const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
        const s = r.width / 400;
        if (d > R0 * s * 0.7 && d < (R1 + 40) * s) cur.run();
        onClose();
      }}
    >
      <div className="wheel-wrap">
        <svg ref={wheel} className="wheel" viewBox="0 0 400 400">
          <circle cx={C} cy={C} r={R1 + 14} className="orbit-line" />
          <circle cx={C} cy={C} r={R0 - 12} className="orbit-line" />
          {slots.map((s, i) => {
            const span = 360 / n;
            const a = ((i * span - 90) * Math.PI) / 180;
            const rm = (R0 + R1) / 2;
            const Icon = s.icon;
            return (
              <g key={s.label} className={`seg${i === sel ? " sel" : ""}${s.on ? " cur" : ""}`} style={{ ["--d" as string]: `${i * 22}ms` }}>
                <g className="pop" style={{ ["--tx" as string]: `${Math.cos(a) * 9}px`, ["--ty" as string]: `${Math.sin(a) * 9}px` }}>
                  <path d={sector(i, n)} />
                  <foreignObject x={C + rm * Math.cos(a) - 30} y={C + rm * Math.sin(a) - 24} width="60" height="48">
                    <div className="slot">
                      <Icon size={20} strokeWidth={1.6} />
                      <span>{i + 1}</span>
                    </div>
                  </foreignObject>
                </g>
              </g>
            );
          })}
        </svg>
        <div className="hub">
          <CurIcon size={22} strokeWidth={1.6} />
          <b key={cur.label}>{cur.label}</b>
          <span>{cur.hint}</span>
        </div>
      </div>
      <div className="pros">
        {snap.profiles.map((p) => (
          <button
            key={p.id}
            className={p.id === snap.active_profile ? "on" : ""}
            style={{ ["--pc" as string]: p.accent }}
            onClick={async () => {
              setSnap(await api.activateProfile(p.id));
              onClose();
            }}
          >
            <i /> {p.name}
          </button>
        ))}
      </div>
      <div className="legend">Aim and click · 1–{n} · Enter · Esc</div>
    </div>
  );
}
