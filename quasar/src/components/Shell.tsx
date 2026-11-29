import { Command } from "cmdk";
import { motion } from "motion/react";
import { Cable, Download, Keyboard, Layers, LayoutGrid, Minus, RefreshCw, Search, Settings2, Sparkles, Square, Sun, SunDim, Users, X, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useFrame, useStore, type Route } from "../app/store";
import { defaults } from "../pages/Studio";
import { kindIcon } from "./icons";
import { designator } from "./Pads";

async function win() {
  const { getCurrentWindow } = await import("@tauri-apps/api/window");
  return getCurrentWindow();
}

type Page = Exclude<Route["page"], "device">;
export const NAV: { page: Page; label: string; icon: LucideIcon; group: string }[] = [
  { page: "rig", label: "Rig", icon: LayoutGrid, group: "Lighting" },
  { page: "studio", label: "Studio", icon: Layers, group: "Lighting" },
  { page: "library", label: "Effects", icon: Sparkles, group: "Lighting" },
  { page: "macros", label: "Macros", icon: Keyboard, group: "Input" },
  { page: "profiles", label: "Profiles", icon: Users, group: "Setup" },
  { page: "integrations", label: "Integrations", icon: Cable, group: "Setup" },
  { page: "settings", label: "Settings", icon: Settings2, group: "Setup" },
];
const TITLES: Record<Route["page"], string> = {
  rig: "Rig", device: "Rig", studio: "Studio", library: "Effects", macros: "Macros",
  profiles: "Profiles", integrations: "Integrations", settings: "Settings",
};

/** A device's average live colour, for its pad in the side list. */
function LiveDot({ id }: { id: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const last = useRef(0);
  useFrame((f) => {
    const now = performance.now();
    if (!ref.current || now - last.current < 120) return;
    last.current = now;
    const c = f.devices.get(id);
    if (!c || !c.length) return;
    let r = 0, g = 0, b = 0;
    const n = c.length / 3;
    for (let i = 0; i < c.length; i += 3) { r += c[i]; g += c[i + 1]; b += c[i + 2]; }
    const lit = r + g + b > n * 24;
    ref.current.style.background = lit ? `rgb(${(r / n) | 0},${(g / n) | 0},${(b / n) | 0})` : "";
  });
  return <span ref={ref} className="ldot" />;
}

/** The side rail: brand, sections, the board's devices, the active profile. */
export function Rail({ onPalette }: { onPalette: () => void }) {
  const { route, go, profile, snap } = useStore();
  const active = route.page === "device" ? "rig" : route.page;
  const groups = [...new Set(NAV.map((n) => n.group))];
  return (
    <nav className="rail" aria-label="Main">
      <div className="brand" data-tauri-drag-region>
        <img className="m" src="./mark.svg" alt="" width={22} height={22} />
        <img className="w" src="./wordmark.svg" alt="QUASAR" height={10} />
      </div>
      <div className="rail-scroll">
        {groups.map((g) => (
          <div className="navgroup" key={g}>
            <div className="navlabel">{g}</div>
            {NAV.filter((n) => n.group === g).map((n) => {
              const I = n.icon;
              const on = active === n.page && route.page !== "device";
              return (
                <button key={n.page} className={`navitem${on ? " on" : ""}`} aria-current={on ? "page" : undefined} onClick={() => go({ page: n.page } as Route)}>
                  {on && <motion.span layoutId="nav-on" className="navbg" transition={{ type: "spring", stiffness: 600, damping: 45 }} />}
                  <I size={16} strokeWidth={1.75} />
                  <span>{n.label}</span>
                </button>
              );
            })}
          </div>
        ))}
        {snap.devices.length > 0 && (
          <div className="navgroup">
            <div className="navlabel">Board</div>
            {snap.devices.map((d) => {
              const on = route.page === "device" && route.id === d.info.id;
              return (
                <button key={d.info.id} className={`navitem dev${on ? " on" : ""}${d.error ? " fault" : ""}`} title={d.info.name} aria-current={on ? "page" : undefined} onClick={() => go({ page: "device", id: d.info.id })}>
                  {on && <motion.span layoutId="nav-on" className="navbg" transition={{ type: "spring", stiffness: 600, damping: 45 }} />}
                  <LiveDot id={d.info.id} />
                  <span className="nm">{d.info.name}</span>
                  <span className="ref">{designator(d.info, snap.devices)}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
      <button className="railprofile" onClick={onPalette} title="Switch profile (Ctrl K)">
        <span className="pp" style={{ background: profile.accent }} />
        <span className="pn">
          <small>Profile</small>
          {profile.name}
        </span>
        <kbd>Ctrl K</kbd>
      </button>
    </nav>
  );
}

/** The top strip: where you are, search, live frame stats, window controls. */
export function Header({ onPalette }: { onPalette: () => void }) {
  const { api, route, snap } = useStore();
  const fps = useRef<HTMLElement>(null);
  const ms = useRef<HTMLElement>(null);
  const last = useRef(0);
  useFrame((f) => {
    const now = performance.now();
    if (now - last.current < 250) return;
    last.current = now;
    if (fps.current) fps.current.textContent = f.stats.fps.toFixed(0);
    if (ms.current) ms.current.textContent = f.stats.frame_ms.toFixed(1);
  });
  const dev = route.page === "device" ? snap.devices.find((d) => d.info.id === route.id) : null;
  return (
    <header className="topbar" data-tauri-drag-region>
      <div className="crumb" data-tauri-drag-region>
        <span>{TITLES[route.page]}</span>
        {dev && (
          <>
            <i>/</i>
            <b>{dev.info.name}</b>
          </>
        )}
      </div>
      <button className="searchbtn" onClick={onPalette}>
        <Search size={14} />
        <span>Search devices, effects, profiles</span>
        <kbd>Ctrl K</kbd>
      </button>
      <div className="right" data-tauri-drag-region>
        <span className="tele" title="Lighting engine">
          <b ref={fps}>60</b> fps <b ref={ms}>0.0</b> ms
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
          <div className="row demo-cta">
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

/** Rank whole words over scattered letters: "fire" finds Fire, not "Full brightness". */
function rank(value: string, search: string, keywords?: string[]) {
  const q = search.trim().toLowerCase();
  if (!q) return 1;
  const v = value.toLowerCase();
  if (v.startsWith(q)) return 1;
  if (v.split(/\s+/).some((w) => w.startsWith(q))) return 0.8;
  if (v.includes(q)) return 0.6;
  if (keywords?.some((k) => k.toLowerCase().startsWith(q))) return 0.4;
  return 0;
}

/** Ctrl+K: jump anywhere, switch profile, set an effect, run an action. */
export function Palette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { go, api, setSnap, snap, toast, library, profile, updateProfile } = useStore();
  const [q, setQ] = useState("");
  useEffect(() => {
    if (open) setQ("");
  }, [open]);
  const run = (fn: () => void | Promise<void>) => () => {
    onClose();
    void fn();
  };
  const brightness = (v: number) => {
    api.setBrightness(v);
    updateProfile((p) => ({ ...p, brightness: v }));
  };
  return (
    <Command.Dialog open={open} onOpenChange={(o) => !o && onClose()} label="Search QUASAR" className="palette" overlayClassName="palette-veil" filter={rank} loop>
      <div className="palette-in">
        <Search size={16} />
        <Command.Input value={q} onValueChange={setQ} placeholder="Search devices, effects, profiles…" />
        <kbd>Esc</kbd>
      </div>
      <Command.List>
        <Command.Empty>Nothing matches “{q}”.</Command.Empty>
        <Command.Group heading="Profiles">
          {snap.profiles.map((p) => (
            <Command.Item key={p.id} value={`${p.name} profile`} keywords={["profile"]} onSelect={run(async () => setSnap(await api.activateProfile(p.id)))}>
              <span className="pp" style={{ background: p.accent }} />
              {p.name}
              {p.id === snap.active_profile && <span className="meta">Active</span>}
            </Command.Item>
          ))}
        </Command.Group>
        <Command.Group heading="Go to">
          {NAV.map((n) => {
            const I = n.icon;
            return (
              <Command.Item key={n.page} value={n.label} keywords={["go", "page"]} onSelect={run(() => go({ page: n.page } as Route))}>
                <I size={15} strokeWidth={1.75} />
                {n.label}
              </Command.Item>
            );
          })}
        </Command.Group>
        {snap.devices.length > 0 && (
          <Command.Group heading="Devices">
            {snap.devices.map((d) => {
              const I = kindIcon[d.info.kind];
              return (
                <Command.Item key={d.info.id} value={`${d.info.name} ${designator(d.info, snap.devices)}`} keywords={[d.info.vendor, "device"]} onSelect={run(() => go({ page: "device", id: d.info.id }))}>
                  <I size={15} strokeWidth={1.75} />
                  {d.info.name}
                  <span className="meta">{designator(d.info, snap.devices)}</span>
                </Command.Item>
              );
            })}
          </Command.Group>
        )}
        <Command.Group heading="Actions">
          <Command.Item value="Rescan devices" keywords={["refresh", "scan"]} onSelect={run(async () => { toast("Rescanning devices"); setSnap(await api.rescan()); })}>
            <RefreshCw size={15} strokeWidth={1.75} /> Rescan devices
          </Command.Item>
          <Command.Item value="Lights off" keywords={["brightness", "dark", "0"]} onSelect={run(() => brightness(0))}>
            <SunDim size={15} strokeWidth={1.75} /> Lights off
          </Command.Item>
          <Command.Item value="Full brightness" keywords={["brightness", "100"]} onSelect={run(() => brightness(1))}>
            <Sun size={15} strokeWidth={1.75} /> Full brightness
          </Command.Item>
        </Command.Group>
        <Command.Group heading={`Effects for ${profile.name}`}>
          {library.map((e) => (
            <Command.Item
              key={e.id}
              value={`${e.name} effect`} keywords={[e.category, "effect"]}
              onSelect={run(() => {
                const scene = { layers: [{ id: `l${Date.now().toString(36)}`, effect: e.id, params: defaults(library, e.id), blend: "normal" as const, opacity: 1, enabled: true }] };
                api.setScene(scene);
                updateProfile((p) => ({ ...p, scene }));
                toast(`${e.name} on ${profile.name}`);
              })}
            >
              <Sparkles size={15} strokeWidth={1.75} />
              {e.name}
              <span className="meta">{e.category}</span>
            </Command.Item>
          ))}
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}
