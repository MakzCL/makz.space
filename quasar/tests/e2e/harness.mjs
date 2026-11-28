// Shared plumbing for desktop end-to-end tests: starts tauri-driver,
// launches the real QUASAR binary against the OpenRGB simulator, and gives
// helpers for the UI and for the simulated hardware's state.
import { spawn } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { Builder, By, until } from "selenium-webdriver";

export const SIM = "http://127.0.0.1:6799";
export const OUT = process.env.E2E_OUT ?? "/tmp/quasar-e2e";
mkdirSync(OUT, { recursive: true });

export async function hw() {
  return (await fetch(SIM + "/")).json();
}
export async function hwDevice(name) {
  return (await hw()).devices.find((d) => d.name.includes(name));
}
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function waitFor(what, fn, ms = 15000) {
  const t = Date.now();
  let last;
  while (Date.now() - t < ms) {
    try {
      last = await fn();
      if (last) return last;
    } catch (e) {
      last = e;
    }
    await sleep(250);
  }
  throw new Error(`timed out waiting for ${what} (last: ${last})`);
}

export async function launch({ app, home, fresh = true }) {
  if (fresh) rmSync(home, { recursive: true, force: true });
  mkdirSync(home, { recursive: true });
  const env = { ...process.env, HOME: home, XDG_CONFIG_HOME: `${home}/.config`, XDG_DATA_HOME: `${home}/.local/share`, WEBKIT_DISABLE_DMABUF_RENDERER: "1", WEBKIT_DISABLE_COMPOSITING_MODE: "1", LIBGL_ALWAYS_SOFTWARE: "1" };
  const driver = spawn("tauri-driver", ["--native-driver", "/usr/bin/WebKitWebDriver"], { env, stdio: ["ignore", "pipe", "pipe"] });
  let drvlog = "";
  driver.stdout.on("data", (d) => (drvlog += d));
  driver.stderr.on("data", (d) => (drvlog += d));
  await sleep(1200);
  const caps = { browserName: "wry", "tauri:options": { application: app } };
  const wd = await new Builder().usingServer("http://127.0.0.1:4444/").withCapabilities(caps).build();
  const ui = new UI(wd);
  ui.stop = async () => {
    try {
      await wd.quit();
    } catch {}
    driver.kill();
  };
  ui.driverLog = () => drvlog;
  return ui;
}

export class UI {
  constructor(wd) {
    this.wd = wd;
    this.shots = 0;
  }
  async mainWindow() {
    // the splash window goes away; find the one showing the app
    return waitFor("main window", async () => {
      for (const h of await this.wd.getAllWindowHandles()) {
        await this.wd.switchTo().window(h);
        const url = await this.wd.getCurrentUrl();
        if (!url.includes("splash")) return h;
      }
    }, 30000);
  }
  async js(src, ...args) {
    return this.wd.executeScript(src, ...args);
  }
  async text() {
    return this.js("return document.body.innerText");
  }
  async shot(name) {
    const png = await this.wd.takeScreenshot();
    const { writeFileSync } = await import("node:fs");
    const f = `${OUT}/${String(++this.shots).padStart(2, "0")}-${name}.png`;
    writeFileSync(f, png, "base64");
    return f;
  }
  async click(text, { exact = false, within = "body" } = {}) {
    // match on rendered text in the page (WebDriver getText is unreliable
    // for transformed and nested labels), then click through WebDriver
    const el = await waitFor(`button "${text}"`, async () =>
      this.js(
        `const [want, exact, within] = arguments;
         const norm = (s) => s.replace(/\\s+/g, " ").trim().toLowerCase();
         for (const root of document.querySelectorAll(within))
           for (const e of root.querySelectorAll("button, a")) {
             const t = norm(e.innerText || e.getAttribute("aria-label") || "");
             const r = e.getBoundingClientRect();
             if ((exact ? t === norm(want) : t.includes(norm(want))) && r.width > 0 && r.height > 0) { e.scrollIntoView({ block: "center" }); return e; }
           }
         return null;`,
        text, exact, within,
      ),
    );
    await el.click();
    await sleep(350);
  }
  async errors() {
    return this.js("return window.__errors || []");
  }
}
export { By, until };
