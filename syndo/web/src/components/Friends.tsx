import { MobileNavButton } from "./ui.tsx";
import { askConfirm, askText } from "./overlay.tsx";
import { Check, Gamepad2, MessageSquare, Search, Shield, UserMinus, Users, Volume2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { Activity, User } from "@send/shared";
import { navigate } from "../router.ts";
import { api, errMsg } from "../api.ts";
import { openDm } from "../actions.ts";
import { setTitle } from "../router.ts";
import { displayName, toast, useStore } from "../store.ts";
import type { Dialog } from "./Shell.tsx";
import { Avatar, statusLabel } from "./ui.tsx";

type Tab = "online" | "all" | "pending" | "blocked" | "add";

const FRIEND_TABS = { online: "Online", all: "All", pending: "Pending", blocked: "Blocked" } as const;

export function Friends({ onDialog }: { onDialog: (d: Dialog) => void }) {
  const [tab, setTab] = useState<Tab>("online");
  // Other screens (the phone "Add Friends" button) can open a tab directly.
  useEffect(() => { const on = (e: Event) => setTab((e as CustomEvent<Tab>).detail); window.addEventListener("send:friends-tab", on); return () => window.removeEventListener("send:friends-tab", on); }, []);
  const rels = useStore((s) => s.relationships);
  const presences = useStore((s) => s.presences);
  const activities = useStore((s) => s.activities);
  const statuses = useStore((s) => s.customStatuses);
  const [query, setQuery] = useState("");
  useEffect(() => setTitle("Friends"), []);
  useEffect(() => setQuery(""), [tab]);
  const list = Object.values(rels).filter((r) =>
    tab === "online" ? r.type === 1 && (presences[r.id] ?? "offline") !== "offline"
      : tab === "all" ? r.type === 1 : tab === "pending" ? r.type === 3 || r.type === 4 : tab === "blocked" ? r.type === 2 : false)
    .filter((r) => !query.trim() || `${displayName(r.user)} ${r.user.username}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => displayName(a.user).localeCompare(displayName(b.user)));
  const pending = Object.values(rels).filter((r) => r.type === 3).length;
  const act = async (fn: () => Promise<unknown>) => { try { await fn(); } catch (e) { toast(errMsg(e), "error"); } };
  return (
    <div className="friends">
      <header className="ch-h">
        <MobileNavButton /><Users size={22} aria-hidden /><h1 className="t">Friends</h1>
        <div className="tabs" role="tablist" aria-label="Friend lists">
          {(["online", "all", "pending", "blocked"] as const).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>
              {FRIEND_TABS[t]}{t === "pending" && pending > 0 && <span className="badge inline">{pending}</span>}
            </button>
          ))}
          <button role="tab" aria-selected={tab === "add"} className={`add ${tab === "add" ? "active" : ""}`} onClick={() => setTab("add")}>Add friend</button>
          <button className="btn sm" onClick={() => onDialog({ kind: "groupDm" })}>New group</button>
        </div>
      </header>
      <div className="friends-cols">
      <div className="friends-body">
        {tab === "add" ? <AddFriend /> : (
          <>
            <label className="friends-search"><Search size={16} aria-hidden /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" aria-label="Search friends" /></label>
            <h2 className="side-sec">{tab === "online" ? "Online" : tab === "all" ? "All friends" : tab === "pending" ? "Pending" : "Blocked"}: {list.length}</h2>
            {!list.length && <p className="muted pad list-empty">{tab === "online" ? "No friends are online right now." : tab === "pending" ? "No pending requests." : tab === "blocked" ? "You haven't blocked anyone." : "No friends yet: add someone by their username."}</p>}
            <ul className="friend-list">
              {list.map((r) => (
                <li key={r.id} className="friend">
                  <Avatar user={r.user} size={36} status={r.type === 1 ? "" : null} />
                  <div className="ellipsis"><strong>{displayName(r.user)}</strong> <span className="muted small">@{r.user.username}</span>
                    <small className="block muted">{r.type === 3 ? "Incoming friend request" : r.type === 4 ? "Outgoing friend request" : r.type === 2 ? "Blocked" : activities[r.id] ? <span className="friend-activity"><Gamepad2 size={13} aria-hidden />{activityText(activities[r.id]!)}</span> : statuses[r.id]?.text ? `${statuses[r.id]!.emoji ? statuses[r.id]!.emoji + " " : ""}${statuses[r.id]!.text}` : statusLabel(presences[r.id] ?? "offline")}</small></div>
                  <div className="friend-actions">
                    {r.type === 1 && <button className="icon-btn" aria-label={`Message ${displayName(r.user)}`} onClick={() => openDm(r.id)}><MessageSquare size={18} /></button>}
                    {r.type === 3 && <button className="icon-btn ok" aria-label="Accept" onClick={() => act(() => api.put(`/api/users/@me/relationships/${r.id}`, { type: 1 }))}><Check size={18} /></button>}
                    {(r.type === 3 || r.type === 4) && <button className="icon-btn danger" aria-label={r.type === 3 ? "Decline" : "Cancel request"} onClick={() => act(() => api.del(`/api/users/@me/relationships/${r.id}`))}><X size={18} /></button>}
                    {r.type === 1 && <button className="icon-btn" aria-label="Remove friend" onClick={async () => (await askConfirm({ title: `Remove ${displayName(r.user)}?`, body: "You can send a new friend request later.", confirmLabel: "Remove friend", danger: true })) && act(() => api.del(`/api/users/@me/relationships/${r.id}`))}><UserMinus size={18} /></button>}
                    {r.type !== 2 && <button className="icon-btn" aria-label="Block" onClick={async () => (await askConfirm({ title: `Block ${displayName(r.user)}?`, body: "They won't be able to message or call you, and won't be told.", confirmLabel: "Block", danger: true })) && act(() => api.put(`/api/users/@me/relationships/${r.id}`, { type: 2 }))}><Shield size={18} /></button>}
                    {r.type === 2 && <button className="btn sm" onClick={() => act(() => api.del(`/api/users/@me/relationships/${r.id}`))}>Unblock</button>}
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <ActiveNow />
      </div>
    </div>
  );
}

const verb = (a: Activity) => a.type === 1 ? "Streaming" : a.type === 2 ? "Listening to" : a.type === 3 ? "Watching" : a.type === 5 ? "Competing in" : "Playing";
const activityText = (a: Activity) => `${verb(a)} ${a.name}`;
function elapsed(from?: number | null) {
  if (!from) return "";
  const m = Math.max(0, Math.round((Date.now() - from) / 60000));
  return m < 1 ? "just started" : m < 60 ? `${m}m` : `${Math.floor(m / 60)}h${m % 60 && m < 600 ? ` ${m % 60}m` : ""}`;
}

/**
 * What friends are up to right now: games and other activities, and voice channels they're hanging out in.
 * Clicking a voice card opens that channel.
 */
function ActiveNow() {
  const rels = useStore((s) => s.relationships);
  const activities = useStore((s) => s.activities);
  const voice = useStore((s) => s.voice);
  const guilds = useStore((s) => s.guilds);
  const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 60000); return () => clearInterval(t); }, []);
  const cards = useMemo(() => {
    const friends = Object.values(rels).filter((r) => r.type === 1);
    const out: { key: string; user: User; title: string; sub: string; icon: "game" | "voice"; go?: () => void }[] = [];
    for (const r of friends) {
      const v = Object.values(voice).find((x: any) => x.user_id === r.id) as any;
      const g = v?.guild_id ? guilds[v.guild_id] : null;
      const ch = g?.channels.find((c) => c.id === v?.channel_id);
      if (ch && g) out.push({ key: `v${r.id}`, user: r.user, title: displayName(r.user), sub: `In ${ch.name} · ${g.name}`, icon: "voice", go: () => navigate(`/channels/${g.id}/${ch.id}`) });
      const a = activities[r.id];
      if (a) out.push({ key: `a${r.id}`, user: r.user, title: displayName(r.user), sub: `${activityText(a)}${a.started_at ? ` · ${elapsed(a.started_at)}` : ""}`, icon: "game" });
    }
    return out;
  }, [rels, activities, voice, guilds]);
  return (
    <aside className="active-now" aria-label="Active now">
      <h2>Active Now</h2>
      {!cards.length ? (
        <div className="active-empty"><strong>It's quiet for now</strong><p className="muted">When a friend starts playing something or hops into a voice channel, it shows up here.</p></div>
      ) : cards.map((c) => (
        <button key={c.key} className={`active-card ${c.go ? "" : "static"}`} onClick={c.go} disabled={!c.go}>
          <Avatar user={c.user} size={32} status="" />
          <span className="ellipsis"><strong>{c.title}</strong><small className="block muted ellipsis">{c.sub}</small></span>
          {c.icon === "voice" ? <Volume2 size={16} aria-hidden /> : <Gamepad2 size={16} aria-hidden />}
        </button>
      ))}
    </aside>
  );
}

function AddFriend() {
  const [name, setName] = useState(""); const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <form className="add-friend" onSubmit={async (e) => {
      e.preventDefault();
      try { await api.post("/api/users/@me/relationships", { username: name.trim().replace(/^@/, "") }); setMsg({ ok: true, text: `Friend request sent to @${name}.` }); setName(""); }
      catch (x) { setMsg({ ok: false, text: errMsg(x) }); }
    }}>
      <h2>Add a friend</h2>
      <p className="muted">Add someone by their username. Usernames aren't case-sensitive.</p>
      <div className="add-row">
        <input autoFocus value={name} onChange={(e) => { setName(e.target.value); setMsg(null); }} placeholder="username" aria-label="Username" maxLength={33} />
        <button className="btn primary" disabled={!name.trim()}>Send request</button>
      </div>
      {msg && <p className={msg.ok ? "ok-text" : "danger-text"} role="status">{msg.text}</p>}
    </form>
  );
}
