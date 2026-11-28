/**
 * Inviting people into a call from inside SEND.
 *
 * Next to "Invite to Voice" a small list shows the people you're most likely to invite, each with a one-click
 * invite, and "See more…" opens the full window: everyone in the server and your friends, with a search, an
 * Invite button each, and the call's invite link to copy. Inviting sends that person a message with the link,
 * which shows as a "Join Voice" card; pressing it joins the server if needed and drops them into the call.
 */
import { Check, Lock, Search, Share2, UserPlus, Users, Volume2 } from "lucide-react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ChannelType, P, type Channel, type Invite, type User } from "@send/shared";
import { api, errMsg } from "../api.ts";
import { loadMembers } from "../actions.ts";
import { publicOrigin } from "../origin.ts";
import { navigate } from "../router.ts";
import { displayName, dmTitle, toast, useStore } from "../store.ts";
import { Avatar, Modal } from "../components/ui.tsx";
import { openDialog } from "../components/Shell.tsx";
import { isPhone } from "../mobile.ts";
import { joinVoice, useVoice } from "../voice/session.ts";

const VOICE_TYPES: number[] = [ChannelType.VOICE, ChannelType.STAGE];
export const isVoiceChannel = (type: number | undefined) => type != null && VOICE_TYPES.includes(type);

const INVITE_AGE = 7 * 86400;
/** One link per call while the app is open, so a second Invite press doesn't make a new one. */
const links = new Map<string, Promise<Invite>>();
/** Who you've already invited to which call (this visit), shared by the quick list and the window. */
const sentTo = new Map<string, Set<string>>();
const sentListeners = new Set<() => void>();

function inviteFor(channelId: string) {
  let p = links.get(channelId);
  if (!p) {
    p = api.post<Invite>(`/api/channels/${channelId}/invites`, { max_age: INVITE_AGE, max_uses: 0 });
    p.catch(() => links.delete(channelId));
    links.set(channelId, p);
  }
  return p;
}

type Target = { key: string; section: "members" | "friends" | "groups"; name: string; sub: string; user: User | null; channel?: Channel; online: boolean };

/** Hidden from @everyone, itself or through its category: only some members can see it. */
function isPrivate(guildId: string, channel: Channel | undefined, all: Channel[]) {
  const VIEW = P.VIEW_CHANNEL;
  const hides = (c: Channel | undefined) => !!c?.permission_overwrites?.some((o) => o.target_id === guildId && (BigInt(o.deny || "0") & VIEW) !== 0n);
  return hides(channel) || hides(all.find((c) => c.id === channel?.parent_id));
}

/** Who can be invited to this call: server members first (online on top), then friends outside it, then groups. */
function useTargets(guildId: string, channelId: string) {
  const guild = useStore((s) => s.guilds[guildId]);
  const members = useStore((s) => s.members[guildId]);
  const dms = useStore((s) => s.dms);
  const relationships = useStore((s) => s.relationships);
  const presences = useStore((s) => s.presences);
  const activities = useStore((s) => s.activities);
  const meId = useStore((s) => s.me?.id);
  const inCallIds = useStore((s) => Object.values(s.voice).filter((v) => v.channel_id === channelId).map((v) => v.user_id).sort().join(","));
  useEffect(() => { if (guild && !useStore.getState().members[guildId]) loadMembers(guildId); }, [guildId, !!guild]); // eslint-disable-line react-hooks/exhaustive-deps
  return useMemo<Target[]>(() => {
    const inCall = new Set(inCallIds.split(",").filter(Boolean));
    const skip = (u: User | null | undefined) => !u || u.id === meId || u.bot || inCall.has(u.id) || relationships[u.id]?.type === 2;
    const online = (id: string) => (presences[id] ?? "offline") !== "offline";
    const sub = (u: User) => { const a = activities[u.id]; return a ? `Playing ${a.name}` : u.username; };
    const out: Target[] = []; const seen = new Set<string>();
    for (const m of Object.values(members ?? {})) {
      if (skip(m.user)) continue;
      seen.add(m.user.id);
      out.push({ key: `u${m.user.id}`, section: "members", name: m.nick || displayName(m.user), sub: sub(m.user), user: m.user, online: online(m.user.id) });
    }
    for (const r of Object.values(relationships)) {
      if (r.type !== 1 || seen.has(r.id) || skip(r.user)) continue;
      seen.add(r.id);
      out.push({ key: `u${r.id}`, section: "friends", name: displayName(r.user), sub: sub(r.user), user: r.user, online: online(r.id) });
    }
    for (const c of Object.values(dms)) if (c.type === ChannelType.GROUP_DM) out.push({ key: `c${c.id}`, section: "groups", name: dmTitle(c), sub: `${(c.recipients?.length ?? 0) + 1} members`, user: null, channel: c, online: false });
    const order = { members: 0, friends: 1, groups: 2 };
    return out.sort((a, b) => order[a.section] - order[b.section] || Number(b.online) - Number(a.online) || a.name.localeCompare(b.name));
  }, [members, dms, relationships, presences, activities, meId, inCallIds]);
}

function useSent(channelId: string) {
  const [, bump] = useState(0);
  useEffect(() => { const f = () => bump((n) => n + 1); sentListeners.add(f); return () => { sentListeners.delete(f); }; }, []);
  return sentTo.get(channelId) ?? new Set<string>();
}

/** Send one person (or group) the call's invite link in a message. */
async function sendInvite(channelId: string, t: Target) {
  const inv = await inviteFor(channelId);
  let cid = t.channel?.id;
  if (!cid) {
    const c = await api.post<Channel>("/api/users/@me/channels", { recipient_id: t.user!.id });
    useStore.setState((s) => ({ dms: { ...s.dms, [c.id]: c } }));
    cid = c.id;
  }
  await api.post(`/api/channels/${cid}/messages`, { content: `${publicOrigin}/invite/${inv.code}` });
  const next = new Set(sentTo.get(channelId)).add(t.key); sentTo.set(channelId, next);
  sentListeners.forEach((f) => f());
}

function useSender(channelId: string) {
  const [busy, setBusy] = useState<string | null>(null);
  const send = async (t: Target) => {
    setBusy(t.key);
    try { await sendInvite(channelId, t); } catch (e) { toast(errMsg(e), "error"); } finally { setBusy(null); }
  };
  return { busy, send };
}

/* ------------------------------------------------------------------ quick list next to the row -- */

/**
 * The "Invite to Voice" row in the channel list: hovering it (or focusing it) shows the five most likely people with
 * a one-click invite and "See more…"; clicking the row opens the full window.
 */
export function VoiceInviteRow({ guildId, channelId, children }: { guildId: string; channelId: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const rowRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const show = () => { if (isPhone()) return; if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(true), 180); };
  const hide = () => { if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(false), 220); };
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const full = () => { setOpen(false); openDialog({ kind: "invite", guildId, channelId }); };
  return <>
    <button ref={rowRef} className={`voice-participant voice-invite ${open ? "open" : ""}`} onClick={full} onMouseEnter={show} onMouseLeave={hide} aria-haspopup="dialog">{children}</button>
    {open && <QuickInvite anchor={rowRef} guildId={guildId} channelId={channelId} onEnter={show} onLeave={hide} onMore={full} onClose={() => setOpen(false)} />}
  </>;
}

function QuickInvite({ anchor, guildId, channelId, onEnter, onLeave, onMore, onClose }: { anchor: React.RefObject<HTMLElement | null>; guildId: string; channelId: string; onEnter: () => void; onLeave: () => void; onMore: () => void; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const targets = useTargets(guildId, channelId).filter((t) => t.section !== "groups").slice(0, 5);
  const sent = useSent(channelId);
  const { busy, send } = useSender(channelId);
  useEffect(() => { inviteFor(channelId).catch(() => {}); }, [channelId]);
  useLayoutEffect(() => {
    const el = ref.current, a = anchor.current; if (!el || !a) return;
    const r = a.getBoundingClientRect(), side = a.closest(".sidebar")?.getBoundingClientRect();
    const left = Math.min((side?.right ?? r.right) + 10, window.innerWidth - el.offsetWidth - 8);
    const top = Math.max(8, Math.min(r.top - 12, window.innerHeight - el.offsetHeight - 8));
    Object.assign(el.style, { left: `${left}px`, top: `${top}px` });
  });
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    const down = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node) && !anchor.current?.contains(e.target as Node)) onClose(); };
    window.addEventListener("keydown", key); window.addEventListener("pointerdown", down);
    return () => { window.removeEventListener("keydown", key); window.removeEventListener("pointerdown", down); };
  }, [onClose]); // eslint-disable-line react-hooks/exhaustive-deps
  return createPortal(
    <div ref={ref} className="vinv-quick" role="dialog" aria-label="Invite to Voice" onMouseEnter={onEnter} onMouseLeave={onLeave}>
      {targets.map((t) => {
        const done = sent.has(t.key);
        return <div key={t.key} className="vinv-q-row">
          <Avatar user={t.user} size={28} status="" />
          <span className="ellipsis"><strong>{t.name}</strong>{t.sub.startsWith("Playing") && <small className="block vinv-playing ellipsis">{t.sub}</small>}</span>
          <button className={`icon-btn sm ${done ? "ok" : ""}`} aria-label={done ? `Invited ${t.name}` : `Invite ${t.name}`} title={done ? "Invited" : "Invite"} disabled={done || busy === t.key} onClick={() => send(t)}>
            {done ? <Check size={17} /> : <UserPlus size={17} />}
          </button>
        </div>;
      })}
      {!targets.length && <p className="muted small vinv-q-empty">Everyone you know is already here.</p>}
      <button className="vinv-q-more" onClick={onMore}><Users size={17} aria-hidden /> See more…</button>
    </div>, document.body);
}

/* ------------------------------------------------------------------------------- the full window -- */

const SECTION = { members: "Server Members", friends: "Friends", groups: "Group Messages" } as const;

export function VoiceInviteSheet({ guildId, channelId, onClose }: { guildId: string; channelId: string; onClose: () => void }) {
  const guild = useStore((s) => s.guilds[guildId]);
  const channel = guild?.channels.find((c) => c.id === channelId);
  const targets = useTargets(guildId, channelId);
  const sent = useSent(channelId);
  const { busy, send } = useSender(channelId);
  const [inv, setInv] = useState<Invite | null>(null); const [err, setErr] = useState<string | null>(null);
  const [q, setQ] = useState(""); const [copied, setCopied] = useState(false);
  const [hidden, setHidden] = useState<Record<string, boolean>>({});
  useEffect(() => { inviteFor(channelId).then(setInv).catch((e) => setErr(errMsg(e))); }, [channelId]);
  const link = inv ? `${publicOrigin}/invite/${inv.code}` : "";
  const where = channel?.name ?? "the call";
  const priv = !!guild && isPrivate(guildId, channel, guild.channels);
  const needle = q.trim().toLowerCase();
  const shown = needle ? targets.filter((t) => t.name.toLowerCase().includes(needle) || (t.user?.username ?? "").toLowerCase().includes(needle)) : targets;
  const sections = (["members", "friends", "groups"] as const).map((k) => ({ k, list: shown.filter((t) => t.section === k) })).filter((x) => x.list.length);
  const copy = () => navigator.clipboard?.writeText(link).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600); }).catch(() => toast(link, "info"));
  const share = () => navigator.share?.({ title: `Join me in ${where}`, text: `Join me in ${where} on SEND`, url: link }).catch(() => { /* closed */ });
  const editLink = () => { onClose(); openDialog({ kind: "invite", guildId, channelId, link: true }); };

  return (
    <Modal title={`Invite friends to ${guild?.name ?? "the server"}`} onClose={onClose} className="vinv">
      <p className="vinv-land">Recipients will land in <span className="vinv-where">{priv ? <Lock size={14} aria-hidden /> : <Volume2 size={15} aria-hidden />}{where}</span></p>
      <label className="vinv-search"><Search size={18} aria-hidden /><input autoFocus={!isPhone()} placeholder="Search for friends" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search for friends" /></label>
      {priv && <p className="vinv-private"><Lock size={13} aria-hidden /> This channel is private: only some members and roles can see it.</p>}
      <div className="vinv-list" role="list">
        {sections.map(({ k, list }) => <div key={k} className="vinv-sec">
          <button className="vinv-sec-h" aria-expanded={!hidden[k]} onClick={() => setHidden((h) => ({ ...h, [k]: !h[k] }))}>{SECTION[k]} <span aria-hidden>{hidden[k] ? "›" : "⌄"}</span></button>
          {!hidden[k] && list.map((t) => {
            const done = sent.has(t.key);
            return <div key={t.key} role="listitem" className="vinv-row">
              {t.user ? <Avatar user={t.user} size={36} status="" /> : <span className="vinv-group" aria-hidden><Users size={18} /></span>}
              <span className="vinv-who ellipsis"><strong className="ellipsis">{t.name}</strong><small className={`block ellipsis ${t.sub.startsWith("Playing") ? "vinv-playing" : "muted"}`}>{t.sub}</small></span>
              <button className={`btn sm vinv-btn ${done ? "vinv-sent" : ""}`} disabled={!inv || done || busy === t.key} onClick={() => send(t)}>
                {done ? <><Check size={15} /> Sent</> : busy === t.key ? "Sending…" : "Invite"}
              </button>
            </div>;
          })}
        </div>)}
        {!sections.length && <p className="muted vinv-empty">{q ? "Nobody matches that name." : "Nobody to invite yet. Send the link below instead."}</p>}
      </div>
      <div className="vinv-foot">
        <strong>Or send a server invite link to a friend</strong>
        {err ? <p className="danger-text">{err}</p> : <div className="vinv-link">
          <input readOnly value={link || "Making a link…"} aria-label="Invite link" onFocus={(e) => e.currentTarget.select()} />
          {isPhone() && typeof navigator.share === "function" && <button className="btn sm" disabled={!inv} onClick={share} aria-label="Share link"><Share2 size={15} /></button>}
          <button className={`btn primary sm ${copied ? "copied" : ""}`} disabled={!inv} onClick={copy}>{copied ? "Copied" : "Copy"}</button>
        </div>}
        <small className="muted">Your invite link expires in 7 days. <button className="link" onClick={editLink}>Edit invite link.</button></small>
      </div>
    </Modal>
  );
}

/* ------------------------------------------------------------- invite cards in messages -- */
const HOSTS = new Set([new URL(publicOrigin).host, location.host, "syndo.makz.space"]);
const LINK_RE = /https?:\/\/([^\s/]+)\/invite\/([A-Za-z0-9-]{3,32})(?![A-Za-z0-9-])/g;

/** Invite codes for SEND's own invite links in a message (at most three). */
export function inviteCodes(content: string | null | undefined): string[] {
  if (!content) return [];
  const out: string[] = [];
  for (const m of content.matchAll(LINK_RE)) if (HOSTS.has(m[1]!) && !out.includes(m[2]!)) out.push(m[2]!);
  return out.slice(0, 3);
}
/** The message is nothing but one invite link: show just the card. */
export const onlyInviteLink = (content: string | null | undefined) => !!content && inviteCodes(content).length === 1 && /^\s*https?:\/\/\S+\s*$/.test(content);

const previews = new Map<string, Promise<Invite>>();
const preview = (code: string) => {
  let p = previews.get(code);
  if (!p) { p = api.get<Invite>(`/api/invites/${encodeURIComponent(code)}`); p.catch(() => setTimeout(() => previews.delete(code), 30_000)); previews.set(code, p); }
  return p;
};

export function InviteCards({ content, mine }: { content: string | null | undefined; mine: boolean }) {
  const codes = inviteCodes(content);
  if (!codes.length) return null;
  return <>{codes.map((c) => <InviteCardView key={c} code={c} mine={mine} />)}</>;
}

function InviteCardView({ code, mine }: { code: string; mine: boolean }) {
  const [inv, setInv] = useState<Invite | null>(null); const [gone, setGone] = useState(false); const [busy, setBusy] = useState(false);
  useEffect(() => { let live = true; preview(code).then((i) => live && setInv(i)).catch(() => live && setGone(true)); return () => { live = false; }; }, [code]);
  const member = useStore((s) => (inv ? !!s.guilds[inv.guild.id] : false));
  const ch = inv?.channel ?? null;
  const voice = isVoiceChannel(ch?.type);
  const peopleIds = useStore((s) => (ch && voice ? Object.values(s.voice).filter((v) => v.channel_id === ch.id).map((v) => v.user_id).join(",") : ""));
  const users = useStore((s) => s.users); const self = useStore((s) => s.me);
  const people = peopleIds ? peopleIds.split(",").map((id) => (id === self?.id ? self : users[id]) ?? null) : [];
  const here = useVoice((v) => !!ch && v.channelId === ch.id && v.status !== "error");
  const chName = useStore((s) => (ch && inv ? s.guilds[inv.guild.id]?.channels.find((c) => c.id === ch.id)?.name ?? ch.name : null));

  if (gone) return <div className="inv-card dead"><p className="muted small">This invite has expired or is no longer valid.</p></div>;
  if (!inv) return <div className="inv-card loading" aria-busy="true"><span className="inv-ic" /><span className="muted small">Loading invite…</span></div>;

  const go = async () => {
    setBusy(true);
    try {
      if (!member) await api.post(`/api/invites/${encodeURIComponent(code)}`);
      const target = ch ? `/channels/${inv.guild.id}/${ch.id}` : `/channels/${inv.guild.id}`;
      navigate(target);
      if (voice && ch) await joinVoice(ch.id);
    } catch (e) { toast(errMsg(e), "error"); } finally { setBusy(false); }
  };
  const head = voice ? (mine ? "You sent an invite to join a voice channel" : "You've been invited to join a voice channel") : (mine ? "You sent an invite to join a server" : "You've been invited to join a server");
  const label = voice ? (here ? "In the call" : busy ? "Joining…" : "Join Voice") : member ? "Joined" : busy ? "Joining…" : "Join";
  return (
    <div className={`inv-card ${voice ? "voice" : ""}`}>
      <div className="inv-head">{head}</div>
      <div className="inv-body">
        <span className="inv-ic">{inv.guild.icon ? <img src={inv.guild.icon} alt="" /> : <b>{inv.guild.name.slice(0, 2)}</b>}</span>
        <span className="inv-text">
          <strong className="ellipsis">{voice && chName ? <><Volume2 size={16} aria-hidden /> {chName}</> : inv.guild.name}</strong>
          <small className="muted ellipsis">{voice ? <>{inv.guild.name}{people.length ? ` · ${people.length} in the call` : ""}</> : `${inv.guild.member_count} member${inv.guild.member_count === 1 ? "" : "s"}`}</small>
        </span>
        {voice && people.length > 0 && <span className="inv-people" aria-hidden>{people.slice(0, 4).map((u, i) => <Avatar key={u?.id ?? i} user={u} size={24} plain />)}</span>}
        <button className={`btn ${voice ? "join-voice" : "primary"}`} disabled={busy || here} onClick={go}>{label}</button>
      </div>
    </div>
  );
}
