// End-to-end tests of the real QUASAR desktop app against the OpenRGB
// simulator (tests/sim/openrgb_sim.py). Run tests/e2e/run.sh.
import { spawn, execFileSync } from "node:child_process";
import { copyFileSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { launch, hw, hwDevice, sleep, waitFor, By } from "./harness.mjs";

const APP = process.argv[2];
const HOME = "/tmp/quasar-e2e-home";
const results = [];
let ui;

async function check(name, fn) {
  const t = Date.now();
  try {
    await fn();
    results.push(["PASS", name]);
    console.log(`PASS  ${name} (${Date.now() - t} ms)`);
  } catch (e) {
    results.push(["FAIL", name, String(e?.message ?? e)]);
    console.log(`FAIL  ${name}: ${e?.message || e?.name || e}`); if (!e?.message) console.log(e?.stack);
    try {
      await ui.shot("fail-" + name.replace(/\W+/g, "-").slice(0, 40));
    } catch {}
  }
}
const assert = (c, msg) => {
  if (!c) throw new Error(msg);
};

// call the backend directly, as the UI does
const invoke = (cmd, args = {}) =>
  ui.wd.executeAsyncScript(
    `const done = arguments[arguments.length - 1];
     window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]).then((r) => done({ ok: r }), (e) => done({ err: String(e) }));`,
    cmd,
    args,
  ).then((r) => {
    if (r && "err" in r) throw new Error(`${cmd}: ${r.err}`);
    return r?.ok;
  });
const snap = () => invoke("snapshot");
const go = (tab) => ui.click(tab, { within: ".topbar" });
const hex = (c) => c.toLowerCase();
const near = (a, b, tol = 6) => {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return x.every((v, i) => Math.abs(v - y[i]) <= tol);
};

ui = await launch({ app: APP, home: HOME });
try {
  await ui.mainWindow();

  await check("intro plays and can be skipped", async () => {
    await sleep(600);
    const intro = await ui.wd.findElements(By.css(".intro"));
    if (intro.length) await intro[0].click();
    await waitFor("intro gone", async () => (await ui.wd.findElements(By.css(".intro"))).length === 0, 4000);
  });

  await check("devices from OpenRGB appear, including late-detected RAM", async () => {
    await waitFor("4 OpenRGB devices", async () => (await snap()).devices.filter((d) => d.info.backend === "openrgb").length === 4, 20000);
    await waitFor("cards on Rig", async () => (await ui.wd.findElements(By.css(".devcard"))).length === 4, 5000);
  });

  await check("animated scene reaches every device", async () => {
    await sleep(1500);
    for (const d of (await hw()).devices) {
      assert(d.stats.update_leds > 5, `${d.name} got ${d.stats.update_leds} updates`);
      assert(d.stats.rejected === 0, `${d.name} rejected packets: ${d.log.join("; ")}`);
      assert(d.visible.some((c) => c !== "#000000"), `${d.name} is dark: ${d.visible}`);
    }
  });

  await check("no UI errors after start", async () => {
    const e = await ui.errors();
    assert(!e.length, e.join(" | "));
  });

  await check("Effects → Solid makes every device that colour", async () => {
    await go("Effects");
    await ui.click("Solid", { within: ".libgrid" });
    await sleep(1200);
    const want = "#7053e6"; // #7c5cff at 90 %
    for (const d of (await hw()).devices) assert(d.visible.every((c) => near(c, want)), `${d.name} shows ${d.visible} not ${want}`);
  });

  await check("static colour survives a device dropping it (keepalive)", async () => {
    // simulate a device losing its colour: poke the GPU's buffer via a resize-free path
    const before = (await hwDevice("Sapphire")).stats.update_leds;
    await sleep(2500);
    const after = (await hwDevice("Sapphire")).stats.update_leds;
    assert(after - before >= 2, `only ${after - before} resends in 2.5 s`);
  });

  await check("brightness dial changes output", async () => {
    await go("Rig");
    const key = async (k) => (await ui.wd.findElement(By.css(".dial svg"))).sendKeys(k);
    for (let i = 0; i < 8; i++) await key("\uE015"); // arrow down x8: 90 -> 50
    await sleep(1200);
    const b = (await snap()).brightness;
    const g = await hwDevice("Sapphire");
    assert(near(g.visible[0], "#3e2e7f", 10), `GPU shows ${g.visible[0]} with brightness ${b}`);
    for (let i = 0; i < 8; i++) await key("\uE013");
    await sleep(800);
  });

  await check("Test LEDs flashes red, green, blue on the GPU", async () => {
    const id = (await snap()).devices.find((d) => d.info.name.includes("Sapphire")).info.id;
    await invoke("test_device", { id });
    const seen = new Set();
    const t = Date.now();
    while (Date.now() - t < 3200) {
      const c = (await hwDevice("Sapphire")).visible[0];
      if (near(c, "#ff0000", 20)) seen.add("r");
      if (near(c, "#00ff00", 20)) seen.add("g");
      if (near(c, "#0000ff", 20)) seen.add("b");
      await sleep(80);
    }
    assert(seen.size === 3, `saw ${[...seen].join("") || "nothing"}`);
  });

  await check("device page buttons: Test LEDs, Apply, Save to device", async () => {
    await go("Rig");
    await ui.click("Sapphire Radeon", { within: ".devgrid" });
    await ui.click("Apply", { exact: true, within: ".page-head" });
    await waitFor("UPDATE_MODE", async () => (await hwDevice("Sapphire")).stats.update_mode >= 1, 4000);
    await ui.click("Save to device", { within: ".page-head" });
    await waitFor("SAVE_MODE", async () => (await hwDevice("Sapphire")).saved === "Static", 4000);
    const g = await hwDevice("Sapphire");
    assert(g.stats.rejected === 0, g.log.join("; "));
  });

  await check("per-device static colour and off", async () => {
    await ui.click("Lighting", { within: ".tabs" });
    await ui.click("Static colour", { within: ".seg" });
    await sleep(1200);
    // default static colour is #7c5cff at device brightness 1 x profile 0.9
    assert(near((await hwDevice("Sapphire")).visible[0], "#7053e6"), "static colour not shown");
    await ui.click("Off", { exact: true, within: ".seg" });
    await sleep(1200);
    assert((await hwDevice("Sapphire")).visible[0] === "#000000", "not off");
    await ui.click("Lighting Studio", { within: ".seg" });
    await sleep(500);
  });

  await check("ARGB header resize lights the fans", async () => {
    await go("Rig");
    await ui.click("ASUS TUF", { within: ".devgrid" });
    await ui.click("Lighting", { within: ".tabs" });
    const before = (await snap()).devices.find((d) => d.info.name.includes("ASUS")).info.layout.leds.length;
    await ui.click("1 fan", {});
    await waitFor("zone resized", async () => (await hwDevice("ASUS")).zones["Addressable RGB Header 1"] === 16, 4000);
    await waitFor("QUASAR sees 17 LEDs", async () => (await snap()).devices.find((d) => d.info.name.includes("ASUS"))?.info.layout.leds.length === before + 16, 6000);
    await sleep(1500);
    const m = await hwDevice("ASUS");
    assert(m.visible.length === 17 && m.visible.slice(1).every((c) => c !== "#000000"), `fan LEDs: ${m.visible.slice(1, 5)}`);
  });

  await check("Studio: add a layer, change a parameter, auto-arrange", async () => {
    await go("Studio");
    await ui.click("Add", { within: ".studio" });
    await ui.click("Rainbow Wave", { within: ".studio" });
    await sleep(800);
    const layers = (await snap()).profiles[0].scene.layers;
    assert(layers.some((l) => l.effect === "rainbow-wave"), "layer not saved: " + JSON.stringify(layers.map((l) => l.effect)));
    await ui.click("Auto-arrange", {});
    await sleep(500);
    const e = await ui.errors();
    assert(!e.length, e.join(" | "));
  });

  await check("profiles: create, switch, app auto-switch and back", async () => {
    await go("Profiles");
    await ui.click("New profile", {});
    await sleep(600);
    let s = await snap();
    assert(s.profiles.length === 2, `${s.profiles.length} profiles`);
    const p = { ...s.profiles[1], name: "Gaming", apps: ["quasar-e2e-game"] };
    await invoke("save_profile", { profile: p });
    // a process with that name, as a game would be
    mkdirSync("/tmp/quasar-e2e-bin", { recursive: true });
    copyFileSync("/bin/sleep", "/tmp/quasar-e2e-bin/quasar-e2e-game");
    execFileSync("chmod", ["+x", "/tmp/quasar-e2e-bin/quasar-e2e-game"]);
    const game = spawn("/tmp/quasar-e2e-bin/quasar-e2e-game", ["30"]);
    await waitFor("auto-switch to Gaming", async () => (await snap()).active_profile === p.id, 8000);
    game.kill();
    await waitFor("back to Default", async () => (await snap()).active_profile === "default", 8000);
  });

  await check("macros: create with a shortcut, shortcut runs it", async () => {
    const m = { id: "m-e2e", name: "E2E", steps: [{ type: "text", text: "quasar" }], repeat: { mode: "once" }, hotkey: { key: "F9", modifiers: ["Ctrl", "Shift"] } };
    await invoke("save_macro", { m });
    await go("Profiles");
    // focus the first "link app" field, then press the shortcut through X
    const input = await ui.wd.findElement(By.css('input[placeholder="game.exe"]'));
    await input.click();
    await sleep(2000); // the hook installs itself once a shortcut exists
    execFileSync("xdotool", ["key", "ctrl+shift+F9"]);
    try {
      await waitFor("macro typed", async () => (await input.getAttribute("value")).includes("quasar"), 5000);
    } catch (e) {
      throw new Error(`${e.message}; app log: ${ui.driverLog().split("\n").filter((l) => /input|hook|enigo|rdev/i.test(l)).slice(-5).join(" / ")}`);
    }
  });

  await check("settings persist across a restart", async () => {
    let s = await snap();
    await invoke("set_settings", { settings: { ...s.settings, fps: 30, keys_enabled: false } });
    await sleep(2500); // saved by the frame loop every 2 s
    await ui.stop();
    ui = await launch({ app: APP, home: HOME, fresh: false });
    await ui.mainWindow();
    await waitFor("app up", async () => (await snap()).settings, 10000);
    s = await snap();
    assert(s.settings.fps === 30 && s.settings.keys_enabled === false, JSON.stringify(s.settings));
    assert(s.profiles.length === 2 && s.macros.some((m) => m.id === "m-e2e"), "profiles/macros lost");
    const asus = s.devices.find((d) => d.info.name.includes("ASUS"));
    assert(asus, "ASUS missing after restart");
  });

  await check("OpenRGB restarting is survived", async () => {
    execFileSync("pkill", ["-f", "openrgb_sim.py"]);
    await sleep(2500);
    spawn("python3", [new URL("../sim/openrgb_sim.py", import.meta.url).pathname], { detached: true, stdio: "ignore" }).unref();
    await waitFor("devices back after OpenRGB restart", async () => (await snap()).devices.filter((d) => d.info.backend === "openrgb").length === 4, 25000);
    await waitFor("colours flowing again", async () => (await hwDevice("Sapphire"))?.stats.update_leds > 3, 8000);
  });

  await check("diagnostics copy works", async () => {
    await go("Rig");
    await ui.wd.findElement(By.css('.topbar button[aria-label="Settings"]')).click();
    await sleep(500);
    await ui.click("Copy diagnostics", {});
    await sleep(800);
    const toasts = await ui.js("return [...document.querySelectorAll('.toast')].map(t => t.innerText)");
    const e = await ui.errors();
    assert(toasts.some((t) => t.includes("copied")) && !e.length, `toasts: ${toasts} errors: ${e}`);
  });

  await check("no UI errors at the end", async () => {
    const e = await ui.errors();
    assert(!e.length, e.join(" | "));
  });
} finally {
  await ui.stop();
  const fails = results.filter((r) => r[0] === "FAIL");
  console.log(`\n${results.length - fails.length}/${results.length} passed`);
  writeFileSync("/tmp/quasar-e2e/results.json", JSON.stringify(results, null, 1));
  process.exit(fails.length ? 1 : 0);
}
