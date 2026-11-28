import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import { startServer, stopServer, Client } from "./helpers.ts";
import { config } from "../src/config.ts";
import { LARGE_CALL, serverCalls } from "../src/callMode.ts";
before(startServer); after(stopServer);

test("a call moves to the call server when it gets large, bringing everyone already in it", async () => {
  const prevMode = config.voiceMode, prevSfu = { ...config.sfu }, original = globalThis.fetch;
  config.voiceMode = "mesh"; config.sfu.appId = "test-app"; config.sfu.secret = "test-secret";
  let next = 0;
  globalThis.fetch = (async (input: any, init: any) => {
    const url = String(input);
    if (url.startsWith("https://rtc.live.cloudflare.com/")) return Response.json(url.endsWith("/sessions/new") ? { sessionId: "cm-session-" + (++next) } : {});
    return original(input, init);
  }) as typeof fetch;
  const people: Client[] = []; let gws: any[] = [];
  try {
    const owner = await new Client("cmowner").register(); people.push(owner);
    const guild = (await owner.post("/api/guilds", { name: "Big" })).body;
    const voice = guild.channels.find((c: any) => c.type === 2), text = guild.channels.find((c: any) => c.type === 0);
    const inv = (await owner.post(`/api/channels/${text.id}/invites`, {})).body;
    for (let i = 1; i < LARGE_CALL; i++) { const c = await new Client(`cmuser${i}`).register(); await c.post(`/api/invites/${inv.code}`, {}); people.push(c); }
    gws = await Promise.all(people.map((c) => c.connect()));
    // The first LARGE_CALL - 1 people join: direct connections.
    for (let i = 0; i < LARGE_CALL - 1; i++) {
      const t = await people[i]!.post("/api/voice/token", { channel_id: voice.id });
      assert.equal(t.body.provider, "mesh", `person ${i + 1} connects directly`);
      gws[i]!.send("voice_state", { channel_id: voice.id });
    }
    await gws[0]!.next("VOICE_STATE_UPDATE", (d: any) => d.user_id === people[LARGE_CALL - 2]!.user.id && d.channel_id === voice.id);
    // The next person makes it a large call: they go to the call server, everyone else is asked to rejoin.
    const rejoins = gws.slice(0, LARGE_CALL - 1).map((g) => g.next("VOICE_REJOIN", (d: any) => d.channel_id === voice.id));
    const big = await people[LARGE_CALL - 1]!.post("/api/voice/token", { channel_id: voice.id });
    assert.equal(big.body.provider, "cloudflare");
    await Promise.all(rejoins);
    assert.equal(gws[LARGE_CALL - 1]!.has("VOICE_REJOIN"), false, "the newcomer isn't asked to rejoin");
    assert.ok(serverCalls().includes(voice.id));
    // Rejoining puts them on the call server too.
    const again = await people[0]!.post("/api/voice/token", { channel_id: voice.id });
    assert.equal(again.body.provider, "cloudflare");
    // Everyone leaves: the channel goes back to direct connections.
    for (const g of gws.slice(0, LARGE_CALL - 1)) g.send("voice_state", { channel_id: null });
    await new Promise((r) => setTimeout(r, 400));
    assert.equal(serverCalls().includes(voice.id), false);
    const later = await people[1]!.post("/api/voice/token", { channel_id: voice.id });
    assert.equal(later.body.provider, "mesh");
  } finally {
    for (const g of gws) g.close();
    globalThis.fetch = original; config.voiceMode = prevMode; Object.assign(config.sfu, prevSfu);
  }
});
