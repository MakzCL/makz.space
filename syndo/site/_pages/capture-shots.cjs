// Screenshots for the website (assets/chat.jpg, call.jpg, golive.jpg) in SEND's default look.
// Run against a local SEND server on :3900:  node site/_pages/capture-shots.cjs <out dir>
const { chromium } = require('playwright');
const BASE = 'http://localhost:3900', OUT = process.argv[2];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SFX = Date.now().toString(36).slice(-4);

// A game-like scene drawn into a canvas, used as the streamer's screen.
const GAME = () => {
  const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const g = c.getContext('2d'); let t = 0;
  const draw = () => {
    t += 1 / 30;
    const sky = g.createLinearGradient(0, 0, 0, 720); sky.addColorStop(0, '#141310'); sky.addColorStop(.6, '#3a2f0c'); sky.addColorStop(1, '#6b5310');
    g.fillStyle = sky; g.fillRect(0, 0, 1280, 720);
    g.fillStyle = '#f7ba00'; g.beginPath(); g.arc(900, 250, 95, 0, Math.PI * 2); g.fill();
    for (const [y, col, amp, sp] of [[470, '#2a2620', 40, .4], [540, '#1d1b17', 55, .7], [610, '#121110', 35, 1.1]]) {
      g.fillStyle = col; g.beginPath(); g.moveTo(0, 720);
      for (let x = 0; x <= 1280; x += 20) g.lineTo(x, y + Math.sin(x / 140 + t * sp) * amp);
      g.lineTo(1280, 720); g.fill();
    }
    g.fillStyle = '#ffffff'; g.fillRect(250 + Math.sin(t) * 30, 520 + Math.cos(t * 2) * 12, 26, 38);
    g.font = '800 46px Cabinet Grotesk, sans-serif'; g.fillStyle = '#ffffff'; g.fillText('SCORE 12,480', 48, 84);
    requestAnimationFrame(draw);
  };
  draw();
  const stream = c.captureStream(30);
  navigator.mediaDevices.getDisplayMedia = async () => stream;
};

// The desktop app's screen picker, with a few made-up windows to choose from.
const DESKTOP = () => {
  const thumb = (title, a, b, game) => {
    const c = document.createElement('canvas'); c.width = 360; c.height = 225; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 360, 225); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, 360, 225);
    g.fillStyle = '#ffffffd9'; g.fillRect(14, 14, 332, 16);
    if (game) { g.fillStyle = '#f7ba00'; g.beginPath(); g.arc(260, 95, 34, 0, 7); g.fill(); g.fillStyle = '#0e0e0dcc'; g.fillRect(0, 150, 360, 75); }
    else { g.fillStyle = '#00000040'; for (let i = 0; i < 3; i++) g.fillRect(14, 46 + i * 18, 220 - i * 40, 8); }
    g.font = '800 26px Cabinet Grotesk, sans-serif'; g.fillStyle = '#fff'; g.fillText(title, 16, 205);
    return c.toDataURL('image/jpeg', .9);
  };
  const sources = [
    { id: 'w1', kind: 'window', name: 'Hollow Peaks', app: 'HollowPeaks.exe', thumb: thumb('Hollow Peaks', '#2b2208', '#6b5310', true), width: 1920, height: 1080, primary: false },
    { id: 'w2', kind: 'window', name: 'Project notes: Editor', app: 'Editor.exe', thumb: thumb('Project notes', '#1d1d1b', '#34342f'), width: 1600, height: 1000, primary: false },
    { id: 'w3', kind: 'window', name: 'Photos', app: 'Photos.exe', thumb: thumb('Photos', '#163d2c', '#2c6b4a'), width: 1400, height: 900, primary: false },
    { id: 'w4', kind: 'window', name: 'Music', app: 'Music.exe', thumb: thumb('Music', '#4a2a10', '#a6501c'), width: 1400, height: 900, primary: false },
    { id: 's1', kind: 'screen', name: 'Screen 1', app: '', thumb: thumb('Screen 1', '#0e0e0d', '#2a2a26'), width: 2560, height: 1440, primary: true },
  ];
  const noop = () => () => {}; const pr = async () => ({});
  const capture = { sources: async () => sources, soundSources: async () => [{ pid: 1, name: 'HollowPeaks.exe', role: 'shared' }], start: async () => ({ id: 1, ack() {}, stop() {} }) };
  window.sendDesktop = new Proxy({ version: '0.8.8', platform: 'win32', shell: 'tauri', server: location.origin, bundled: true, capture,
    capabilities: { customTitlebar: true, nativeCapture: true, systemAudio: true }, windowControl: async () => ({ maximized: false }) },
    { get: (t, k) => (k in t ? t[k] : String(k).startsWith('on') ? noop : pr) });
};

(async () => {
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  const mk = async (name, init) => {
    const c = await b.newContext({ viewport: { width: 1440, height: 880 }, deviceScaleFactor: 1.5, permissions: ['microphone', 'camera'] });
    await c.addInitScript(() => { try { localStorage.setItem('send.whatsNew.seen', 'skip'); for (const k of ['send.desktop-prompt.dismissed.v1', 'send.android-prompt.dismissed.v1']) localStorage.setItem(k, '1'); } catch {} });
    if (init) await c.addInitScript(init);
    const p = await c.newPage(); p.on('pageerror', (e) => console.log('pageerror', name, e.message.slice(0, 160)));
    await p.goto(BASE + '/login');
    const r = await p.evaluate(async ([u, n]) => (await fetch('/api/auth/register', { method: 'POST', headers: { 'content-type': 'application/json', 'x-send-client': '1' }, body: JSON.stringify({ email: `${u}@example.test`, username: u, password: 'correct horse battery', display_name: n }) })).json(), [`${name.toLowerCase()}${SFX}`, name]);
    p.uid = r.user?.id; return p;
  };
  const api = (p, m, path, body) => p.evaluate(async ([m, path, body]) => { const r = await fetch(path, { method: m, headers: body ? { 'content-type': 'application/json', 'x-send-client': '1' } : { 'x-send-client': '1' }, body: body ? JSON.stringify(body) : undefined }); return r.json().catch(() => null); }, [m, path, body]);
  const A = await mk('Makz'), H = await mk('Holo', GAME), R = await mk('Aria'), J = await mk('Juno', DESKTOP);
  const g = await api(A, 'POST', '/api/guilds', { name: 'Night Owls' });
  const text = g.channels.find((c) => c.type === 0), voice = g.channels.find((c) => c.type === 2);
  for (const n of ['clips', 'memes', 'game-night']) await api(A, 'POST', `/api/guilds/${g.id}/channels`, { name: n, type: 0 });
  await api(A, 'POST', `/api/guilds/${g.id}/channels`, { name: 'Lounge', type: 2 });
  const inv = await api(A, 'POST', `/api/channels/${text.id}/invites`, {});
  for (const p of [H, R, J]) await api(p, 'POST', `/api/invites/${inv.code}`);
  const lines = [[R, 'who is around tonight? 🌙'], [H, 'me! finally beat the second boss in Hollow Peaks'], [J, 'no way, the one with the lantern?? that fight took me a week'], [H, "that's the one. streaming the next area in a bit if anyone wants to watch"], [A, 'hop in General, I\'ll bring snacks 🍿'], [R, 'omw, also the new look is so clean'], [J, 'ok joining in 5 ✌️']];
  for (const [p, t] of lines) { await api(p, 'POST', `/api/channels/${text.id}/messages`, { content: t }); await sleep(200); }
  for (const p of [H, R, J]) await p.goto(`${BASE}/channels/${g.id}/${text.id}`);
  await A.goto(`${BASE}/channels/${g.id}/${text.id}`); await sleep(5000);
  await A.screenshot({ path: `${OUT}/chat.png` });
  // Call: Makz, Holo and Aria in General, Holo streaming the game, Makz watching.
  for (const p of [A, H, R]) { await p.goto(`${BASE}/channels/${g.id}/${voice.id}`); await sleep(1500); await p.getByRole('button', { name: 'Join Voice' }).first().click(); await sleep(2500); }
  await H.locator('button[title="Share your screen"]').first().click(); await sleep(800);
  await H.getByRole('button', { name: 'Go Live' }).click(); await sleep(5000);
  await A.getByRole('button', { name: 'Watch Stream' }).first().click().catch((e) => console.log('watch', e.message)); await sleep(7000);
  await A.screenshot({ path: `${OUT}/call.png` });
  // Go Live picker in the desktop app (Juno).
  await J.goto(`${BASE}/channels/${g.id}/${voice.id}`); await sleep(1500); await J.getByRole('button', { name: 'Join Voice' }).first().click(); await sleep(3000);
  await J.locator('button[title="Share your screen"]').first().click(); await sleep(2500);
  const dlg = J.locator('.modal').last();
  await dlg.screenshot({ path: `${OUT}/golive.png` });
  await b.close();
})();
