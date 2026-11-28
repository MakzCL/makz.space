import { useState } from "react";
import { ArrowLeft, ArrowRight, CircleHelp, Download, Inbox, LoaderCircle, Minus, Square, Copy, Users, X } from "lucide-react";
import { applyDesktopUpdate, desktop, useDesktopUpdate, type DesktopUpdate } from "../desktop.ts";
import { applyWebUpdate, useWebUpdate } from "../webUpdate.ts";
import { Wordmark } from "./ui.tsx";
import { displayName, dmTitle, toast, useStore } from "../store.ts";
import { useRoute } from "../router.ts";
export function DesktopTitlebar() {
  const [maximized, setMaximized] = useState(false);
  const update = useDesktopUpdate();
  if (!desktop?.capabilities.customTitlebar || !desktop.windowControl) return null;
  const d = desktop;
  const control = async (action: "minimize" | "maximize" | "close") => {
    try { const result = await d.windowControl!(action); if (result) setMaximized(result.maximized); }
    // SEND for Windows 0.5.0–0.6.0 refused its own commands from the hosted app; 0.6.1 fixes it.
    catch { toast("These buttons need SEND for Windows 0.6.1 or newer. Download it from the website once: later updates install from the app.", "error"); }
  };
  return <header className="desktop-titlebar" onDoubleClick={e => { if (!(e.target as HTMLElement).closest("button")) control("maximize"); }}>
    <nav aria-label="Navigation history"><button aria-label="Go back" onClick={() => history.back()}><ArrowLeft size={14}/></button><button aria-label="Go forward" onClick={() => history.forward()}><ArrowRight size={14}/></button></nav>
    <span className="desktop-title"><Where /></span>
    <div className="desktop-tools">
      <button aria-label="Inbox" title="Inbox" onClick={() => window.dispatchEvent(new Event("send:inbox"))}><Inbox size={15}/></button>
      <button aria-label="Help and shortcuts" title="Help and shortcuts" onClick={() => window.dispatchEvent(new Event("send:shortcut-help"))}><CircleHelp size={15}/></button>
    </div>
    <div className="desktop-window-controls"><UpdateButton u={update} /><button aria-label="Minimise SEND" onClick={() => control("minimize")}><Minus size={13}/></button><button aria-label={maximized ? "Restore SEND" : "Maximise SEND"} onClick={() => control("maximize")}>{maximized ? <Copy size={11}/> : <Square size={11}/>}</button><button className="window-close" aria-label="Close SEND" onClick={() => control("close")}><X size={15}/></button></div>
  </header>;
}

/** Where you are, like a window title: Friends, the conversation, or the server's icon and name. */
function Where() {
  const route = useRoute();
  const conn = useStore((s) => s.conn);
  const gid = route.name === "channels" ? route.params.guild : "";
  const cid = route.name === "channels" ? route.params.channel : "";
  const guild = useStore((s) => (gid && gid !== "@me" ? s.guilds[gid] : undefined));
  const dm = useStore((s) => (gid === "@me" && cid ? s.dms[cid] : undefined));
  if (conn !== "ready" || route.name !== "channels") return <Wordmark />;
  if (guild) return <><span className="dt-icon">{guild.icon ? <img src={guild.icon} alt="" /> : guild.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2)}</span><span className="dt-name">{guild.name}</span></>;
  if (dm) { const other = dm.type === 1 ? dm.recipients?.[0] : null; return <span className="dt-name">{other ? displayName(other) : dmTitle(dm)}</span>; }
  return <><Users size={14} /><span className="dt-name">Friends</span></>;
}

/** Green download icon, shown only while an update is waiting. Nothing installs until it is pressed. */
function UpdateButton({ u }: { u: DesktopUpdate | null }) {
  const web = useWebUpdate();
  if (!desktop) return null;
  // A new desktop app wins (it brings the newest web app too); otherwise a new web build is an update as well.
  const desktopPending = !!u && (u.state === "ready" || u.state === "downloading" || (!!desktop.downloadUpdate && (u.state === "available" || (u.state === "error" && !!u.version))));
  if (!desktopPending && web) return <button className="desktop-update" aria-label="Update ready: click to restart SEND" title="Update ready: click to restart SEND" onClick={applyWebUpdate}><Download size={15} strokeWidth={2.4} /></button>;
  if (!u) return null;
  const canDownload = !!desktop.downloadUpdate;
  const show = u.state === "ready" || u.state === "downloading" || (canDownload && (u.state === "available" || (u.state === "error" && !!u.version)));
  if (!show) return null;
  const v = u.version ? ` ${u.version}` : "";
  if (u.state === "downloading") {
    const label = `Downloading update${v}… ${u.percent ?? 0}%`;
    return <button className="desktop-update busy" aria-label={label} title={label} disabled><LoaderCircle size={15} className="spin" /></button>;
  }
  const label = u.state === "ready" ? `Update${v} ready: restart to install` : u.state === "error" ? `Update${v} failed: click to try again` : `Update${v} available: click to download and install`;
  return <button className="desktop-update" aria-label={label} title={label} onClick={() => applyDesktopUpdate(u)}><Download size={15} strokeWidth={2.4} /></button>;
}
