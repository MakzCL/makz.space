import { dispatch, useStore } from "./store.ts";
import { previewMode } from "./preview-mode.ts";
import { bundled, gatewayUrl } from "./origin.ts";

/**
 * Gateway connection with heartbeat and exponential-backoff reconnect.
 * After a reconnect the server sends a fresh READY; open channels then fetch
 * anything newer than their last known message (see actions.resyncOpenChannels),
 * so nothing is lost and nothing is duplicated (messages are keyed by id).
 */
let readyOnce = false;
let ws: WebSocket | null = null;
let hb: number | null = null;
let attempt = 0;
let stopped = false;
let lastSeq = 0;
let reconnectTimer: number | null = null;
let lastFrame = 0;
/** Frames are applied strictly in arrival order, even when one needs async decryption. */
let chain: Promise<void> = Promise.resolve();

export function connectGateway() {
  if (previewMode) return;
  stopped = false;
  if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) return;
  const proto = location.protocol === "https:" ? "wss" : "ws";
  // The desktop app's interface isn't on the server's address, so it connects there directly and signs in with
  // its session (the browser's cookie doesn't come along).
  ws = new WebSocket(bundled ? gatewayUrl() : `${proto}://${location.host}/gateway`);
  const sock = ws;
  if (bundled) sock.addEventListener("open", () => {
    (window as any).sendDesktop?.sessionToken?.().then((token: string | null) => { if (token && sock.readyState === WebSocket.OPEN) sock.send(JSON.stringify({ op: "identify", token })); }).catch(() => {});
  });
  lastFrame = Date.now();
  sock.onmessage = (e) => {
    lastFrame = Date.now();
    const f = JSON.parse(e.data);
    if (f.op === "hello") {
      if (hb) clearInterval(hb);
      const every = f.d.heartbeat_interval as number;
      hb = window.setInterval(() => {
        if (sock.readyState !== WebSocket.OPEN) return;
        // No frame (not even a heartbeat ack) for two intervals: the socket is dead even if the browser hasn't noticed.
        if (Date.now() - lastFrame > every * 2 + 5000) { sock.close(4000, "Heartbeat timeout"); return; }
        sock.send(JSON.stringify({ op: "heartbeat" }));
      }, every);
      return;
    }
    if (f.op === "heartbeat_ack") return;
    chain = chain.then(() => handle(sock, f)).catch((err) => console.error("[gateway]", err));
  };
  const handle = async (sock: WebSocket, f: any) => {
    if (sock !== ws) return;
    if (f.op === "error") { import("./store.ts").then((s) => s.toast(f.d?.message ?? "Something went wrong.", "error")); return; }
    if (f.op !== "dispatch") return;
    if (f.t === "MESSAGE_CREATE" || f.t === "MESSAGE_UPDATE") f.d = await (await import("./crypto/dm.ts")).decodeWire(f.d);
    lastSeq = f.s;
    if (f.t === "READY") {
      keepBackendAwake();
      const wasReconnect = attempt > 0 || useStore.getState().conn === "reconnecting";
      attempt = 0; readyOnce = true;
      dispatch(f.t, f.d);
      if (wasReconnect) import("./actions.ts").then((a) => a.resyncOpenChannels());
      return;
    }
    if (f.t === "SESSION_REVOKED") { stopped = true; import("./actions.ts").then((a) => a.signedOut(f.d?.reason)); return; }
    dispatch(f.t, f.d);
  };
  sock.onclose = (e) => {
    if (hb) clearInterval(hb);
    if (sock !== ws) return;
    ws = null;
    if (stopped || e.code === 4004) return;
    if (e.code === 4001) { import("./actions.ts").then((a) => a.signedOut()); return; }
    useStore.setState({ conn: "reconnecting" });
    // Still opening (no READY yet, e.g. the server is waking up): try again every second or so for the first
    // half minute, so the app opens as soon as the server is back instead of sitting out a long backoff.
    const delay = !readyOnce && attempt < 25 ? 900 + Math.random() * 300 : Math.min(30_000, 500 * 2 ** attempt) * (0.75 + Math.random() * 0.5);
    attempt++;
    reconnectTimer = window.setTimeout(connectGateway, delay);
  };
}

export function disconnectGateway() {
  stopped = true;
  if (reconnectTimer) clearTimeout(reconnectTimer);
  ws?.close();
  ws = null;
}

export function gwSend(op: string, d?: unknown) {
  if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ op, d }));
}

/** Reconnect now instead of waiting out the backoff timer. */
function reconnectNow() {
  if (stopped || previewMode) return;
  if (ws && Date.now() - lastFrame > 75_000) { const old = ws; ws = null; old.close(4000, "Stale"); }
  if (ws) return;
  if (reconnectTimer) clearTimeout(reconnectTimer);
  attempt = Math.max(attempt, 1); // the next READY triggers a resync of open channels
  connectGateway();
}
// Reconnect promptly when the network comes back or the tab/laptop wakes up.
window.addEventListener("online", reconnectNow);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") { if (pausedForBackground) { pausedForBackground = false; stopped = false; } reconnectNow(); } else parkSoon(); });

/* Inside the Android and iOS apps: when SEND goes to the background, close the connection after a short grace period
   so the server sees you as away and sends push notifications to the phone. Never during a call. */
let pausedForBackground = false, parkTimer: number | null = null, appBackground = false;
// The Android app tells the page directly (its WebView keeps reporting "visible" in the background).
window.addEventListener("send:appstate", (e) => {
  appBackground = (e as CustomEvent).detail === "background";
  if (appBackground) parkSoon();
  else { if (parkTimer) { clearTimeout(parkTimer); parkTimer = null; } if (pausedForBackground) { pausedForBackground = false; stopped = false; } reconnectNow(); }
});
const inNativeApp = /SENDAndroid\/|SENDiOS\//.test(navigator.userAgent);
function parkSoon() {
  if (!inNativeApp || stopped) return;
  if (parkTimer) clearTimeout(parkTimer);
  parkTimer = window.setTimeout(() => {
    parkTimer = null;
    if (!(document.visibilityState === "hidden" || appBackground) || stopped) return;
    const me = useStore.getState().me?.id;
    if (me && useStore.getState().voice[me]) return; // in a call: stay connected
    pausedForBackground = true; disconnectGateway();
  }, 20_000);
}
window.addEventListener("focus", reconnectNow);
export const gatewaySeq = () => lastSeq;

/**
 * The backend runs in a container that Cloudflare stops after an hour without new requests, and open connections
 * don't count as requests. During a long call with nothing else going on that stopped the backend and dropped
 * everyone. While SEND is connected it sends a tiny request every 10 minutes, which keeps the backend running.
 */
let keepAwake: number | null = null;
function keepBackendAwake() {
  if (keepAwake) return;
  keepAwake = window.setInterval(() => {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    // Errors are caught inside the import callback: Vite reports any rejection of this chain as a
    // module load failure, and that used to reload the page and drop the user from voice.
    import("./api.ts").then((a) => a.api.get("/api/health").catch(() => { /* next time */ }), () => { /* next time */ });
  }, 10 * 60_000);
}
