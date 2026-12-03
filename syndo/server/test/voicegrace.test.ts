import { before, after, test } from "node:test";
import assert from "node:assert/strict";
process.env.SEND_VOICE_GRACE_MS = "1500";
import { startServer, stopServer, Client } from "./helpers.ts";
before(startServer); after(stopServer);

test("a dropped connection keeps you in the call for a grace period; reconnecting keeps you there", async () => {
  const a = await new Client("graceana").register(), b = await new Client("graceben").register();
  const guild = (await a.post("/api/guilds", { name: "Grace" })).body;
  const voice = guild.channels.find((c: any) => c.type === 2), text = guild.channels.find((c: any) => c.type === 0);
  const inv = (await a.post(`/api/channels/${text.id}/invites`, {})).body; await b.post(`/api/invites/${inv.code}`, {});
  const gb = await b.connect();
  let ga = await a.connect();
  ga.send("voice_state", { channel_id: voice.id });
  await gb.next("VOICE_STATE_UPDATE", (d: any) => d.user_id === a.user.id && d.channel_id === voice.id);
  // The connection drops (Wi-Fi blip): B doesn't see A leave straight away.
  ga.close(); await new Promise((r) => setTimeout(r, 600));
  assert.equal(gb.has("VOICE_STATE_UPDATE", (d: any) => d.user_id === a.user.id && d.channel_id === null), false, "no leave during the grace period");
  // A reconnects and says it's still in the call: stays, even after the grace period ends.
  ga = await a.connect(); ga.send("voice_state", { channel_id: voice.id });
  await new Promise((r) => setTimeout(r, 2000));
  assert.equal(gb.has("VOICE_STATE_UPDATE", (d: any) => d.user_id === a.user.id && d.channel_id === null), false, "reconnecting keeps you in the call");
  // A drops and doesn't come back: after the grace period everyone sees A leave.
  ga.close();
  await gb.next("VOICE_STATE_UPDATE", (d: any) => d.user_id === a.user.id && d.channel_id === null, 4000);
  gb.close();
});
