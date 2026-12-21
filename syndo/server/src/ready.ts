import { guildExpressions } from "./routes/expressions.ts";
import { P, basePermissions, channelPermissions, has, type Guild } from "@send/shared";
import { config } from "./config.ts";
import { q, q1 } from "./db.ts";
import { USER_COLS, channelOut, mediaUrl, prefixedCols, prefixedUser, roleOut, selfOut, userOut } from "./serialize.ts";
import { loadMember } from "./perms.ts";

/** A guild as one member sees it: only channels they can view, each with their computed permissions. */
export async function guildFor(userId: string, guildId: string): Promise<Guild | null> {
  // Everything this needs is independent, so it is fetched at once instead of one query after another.
  const [g, member, roles, chans, owRows, u, expressions, stage_instances] = await Promise.all([
    q1<any>("select g.*, (select count(*)::int from members where guild_id = g.id) as member_count from guilds g where id = $1", [guildId]),
    loadMember(guildId, userId),
    q<any>("select * from roles where guild_id = $1 order by position", [guildId]),
    q<any>("select * from channels where guild_id = $1 and type not in (11,12) order by position, id", [guildId]),
    q<any>(`select po.channel_id::text, po.target_id::text, po.target_type, po.allow::text, po.deny::text
              from permission_overwrites po join channels c on c.id = po.channel_id where c.guild_id = $1 and c.type not in (11,12)`, [guildId]),
    q1<any>(`select ${USER_COLS} from users u where id = $1`, [userId]),
    guildExpressions(guildId),
    q<any>("select channel_id::text, guild_id::text, topic, started_by::text, created_at from stage_instances where guild_id = $1", [guildId]),
  ]);
  if (!g || !member) return null;
  const roleLike = roles.map((r) => ({ id: r.id, permissions: String(r.permissions), position: r.position }));
  const ows = new Map<string, any[]>(chans.map((c) => [String(c.id), []]));
  for (const r of owRows) ows.get(r.channel_id)?.push(r);
  const base = basePermissions(g, member, roleLike);
  const channels = chans
    .map((c) => {
      const p = channelPermissions(g, member, roleLike, ows.get(c.id)!);
      return { c, p };
    })
    .filter(({ p }) => has(p, P.VIEW_CHANNEL))
    .map(({ c, p }) => channelOut(c, has(base, P.MANAGE_ROLES) || has(p, P.MANAGE_ROLES) ? ows.get(c.id) : [], { my_permissions: p.toString() }));
  return {
    id: g.id, name: g.name, icon: mediaUrl(g.icon_key), banner: mediaUrl(g.banner_key), description: g.description,
    owner_id: g.owner_id, system_channel_id: g.system_channel_id, afk_channel_id: g.afk_channel_id, afk_timeout: g.afk_timeout,
    vanity_code: g.vanity_code, tag: g.tag, rules_channel_id: g.rules_channel_id, verification_level: g.verification_level,
    discoverable: g.discoverable, created_at: g.created_at, member_count: g.member_count,
    roles: roles.map(roleOut),
    channels,
    emojis: expressions.emojis,
    sounds: expressions.sounds,
    stickers: expressions.stickers,
    premium_tier: g.premium_tier ?? 0, premium_count: g.premium_count ?? 0, show_boost_bar: !!g.show_boost_bar, perks: g.perks ?? {},
    discovery_category: g.discovery_category ?? null, discovery_keywords: g.discovery_keywords ?? [],
    stage_instances,
    me: {
      guild_id: g.id, user: userOut(u), nick: member.nick, roles: member.roles, joined_at: member.joined_at,
      communication_disabled_until: member.communication_disabled_until ?? null, mute: member.mute, deaf: member.deaf,
      guild_avatar: mediaUrl(member.avatar_key), guild_bio: member.bio ?? null,
      guild_banner: mediaUrl(member.banner_key), guild_pronouns: member.pronouns ?? null, guild_profile_theme: member.profile_theme ?? null, guild_status: member.custom_status ?? null,
      pending: !!member.pending, premium_since: member.premium_since ?? null,
    },
  };
}

export async function privateChannelsFor(userId: string) {
  const chans = await q<any>(
    `select c.* from channels c join channel_recipients r on r.channel_id = c.id
      where r.user_id = $1 and c.type in (1,3) order by coalesce(c.last_message_id, c.id) desc`, [userId]);
  if (!chans.length) return [];
  const recips = await q<any>(
    `select r.channel_id::text, ${prefixedCols("u", "u_")} from channel_recipients r join users u on u.id = r.user_id
      where r.channel_id = any($1::bigint[]) and r.user_id <> $2`, [chans.map((c) => c.id), userId]);
  return chans.map((c) => channelOut(c, [], { recipients: recips.filter((r) => r.channel_id === c.id).map((r) => prefixedUser(r, "u_")!) }));
}

export async function relationshipsFor(userId: string) {
  const rows = await q<any>(
    `select r.type, r.created_at, ${prefixedCols("u", "u_")} from relationships r join users u on u.id = r.other_id where r.user_id = $1`, [userId]);
  return rows.map((r) => ({ id: r.u_id, type: r.type, since: r.created_at, user: prefixedUser(r, "u_")! }));
}

export async function buildReady(userId: string, sessionId: string, presences: Record<string, string>, voiceStates: unknown[]) {
  // All independent: fetched at once (the app waits for this before it opens).
  const [me, guilds, read_states, private_channels, relationships, notification_settings, threads, passkey] = await Promise.all([
    q1<any>("select * from users where id = $1", [userId]),
    q<{ guild_id: string }>("select guild_id::text from members where user_id = $1 order by joined_at", [userId])
      .then(async (gids) => (await Promise.all(gids.map((g) => guildFor(userId, g.guild_id)))).filter(Boolean)),
    q<any>("select channel_id::text, last_read_id::text as last_read_id, mention_count from read_states where user_id = $1", [userId]),
    privateChannelsFor(userId),
    relationshipsFor(userId),
    q<any>("select scope_id::text, scope_kind, level, muted, muted_until, suppress_everyone, suppress_roles, hide_muted, mobile_push from notification_settings where user_id = $1", [userId]),
    q<any>("select channel_id::text from thread_members where user_id = $1", [userId]),
    q1<any>("select 1 from passkeys where user_id = $1 limit 1", [userId]),
  ]);
  return {
    session_id: sessionId,
    user: selfOut(me),
    guilds,
    private_channels,
    relationships,
    read_states,
    presences,
    voice_states: voiceStates,
    limits: config.limits,
    notification_settings,
    joined_threads: threads.map((r) => r.channel_id),
    has_passkey: !!passkey,
  };
}
