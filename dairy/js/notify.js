// Phone notifications (Android app) for the breeding deadline after calving.
// They are planned ahead on the phone itself, so they arrive without signal and
// with the app closed. Every change to the records replaces the whole plan.
import { D, tz } from './store.js';
import { breedingNotices } from './logic.js';
import { partsIn, zonedToMs } from './time.js';
import { t } from './i18n.js';
import { isAndroidApp } from './updates.js';
import * as db from './db.js';

const HOUR = 8;
const MAX = 150; // Android keeps at most 500 alarms per app
const OFF_KEY = 'dairy-notify-off';
const LATER_KEY = 'dairy-notify-later';
const CHANNEL = 'breeding';
export const notifyState = { permission: null };
const native = (method, opts = {}) => window.Capacitor.nativePromise('LocalNotifications', method, opts);
const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const save = (k, v) => { try { if (v) localStorage.setItem(k, '1'); else localStorage.removeItem(k); } catch { /* ignore */ } };
const rerender = () => window.dispatchEvent(new Event('rerender'));

export const notifyOn = () => notifyState.permission === 'granted' && !read(OFF_KEY);
export const askLater = () => !!read(LATER_KEY);

function title(offset) {
  if (offset === 0) return t('Breeding is due today');
  if (offset === -1) return t('Breeding is due tomorrow');
  if (offset === 1) return t('Breeding was due yesterday');
  return offset < 0 ? t('Breeding is due in {n} days', { n: -offset }) : t('Breeding is {n} days overdue', { n: offset });
}

/** What will be shown and when: one notification per day and kind, naming the cows. */
export function plan(now = Date.now()) {
  const zone = tz();
  return breedingNotices(D(), now).map((n) => {
    const [y, m, d] = n.day.split('-').map(Number);
    const shown = n.codes.slice(0, 8).join(', ') + (n.codes.length > 8 ? ` +${n.codes.length - 8}` : '');
    return {
      id: Math.round(Date.UTC(y, m - 1, d) / 86400000) * 20 + n.offset + 7,
      ms: zonedToMs(y, m, d, HOUR, 0, zone),
      title: title(n.offset),
      body: `${shown}. ${n.offset > 0 ? t('Time for injections (heat synchronisation).') : t('Watch for heat and inseminate.')}`,
      go: n.ids.length === 1 ? `#/animal/${n.ids[0]}` : '#/breeding/rebreed',
    };
  }).filter((n) => n.ms > now).sort((a, b) => a.ms - b.ms).slice(0, MAX);
}

let last = null;
let running = Promise.resolve();
function apply() {
  running = running.then(async () => {
    const list = notifyOn() ? plan() : [];
    const sig = JSON.stringify(list);
    if (sig === last) return;
    const pending = (await native('getPending')).notifications || [];
    if (pending.length) await native('cancel', { notifications: pending.map((n) => ({ id: n.id })) });
    if (list.length) {
      await native('createChannel', { id: CHANNEL, name: t('Breeding deadlines'), importance: 4, vibration: true });
      await native('schedule', {
        notifications: list.map((n) => ({
          id: n.id, title: n.title, body: n.body, largeBody: n.body, channelId: CHANNEL, smallIcon: 'ic_stat_cow', iconColor: '#1f6b3a',
          isExactNotification: false, // an exact alarm would send the farmer to a system settings screen
          schedule: { at: new Date(n.ms).toISOString(), allowWhileIdle: true }, extra: { go: n.go },
        })),
      });
    }
    last = sig;
  }).catch((err) => { console.warn('Notifications not planned', err); });
  return running;
}

let timer = 0;
export async function startNotify() {
  if (!isAndroidApp()) return;
  try { notifyState.permission = (await native('checkPermissions')).display; } catch { return; } // app built before notifications existed
  window.Capacitor.addListener?.('LocalNotifications', 'localNotificationActionPerformed', (e) => {
    const go = e?.notification?.extra?.go;
    if (typeof go === 'string' && go.startsWith('#/')) location.hash = go;
  });
  document.addEventListener('visibilitychange', async () => { // permission may have been changed in the phone's settings
    if (document.hidden) return;
    try {
      const p = (await native('checkPermissions')).display;
      if (p !== notifyState.permission) { notifyState.permission = p; rerender(); }
    } catch { /* keep the last known state */ }
    apply();
  });
  db.onChange(() => { clearTimeout(timer); timer = setTimeout(apply, 1200); });
  rerender();
  apply();
}

/** Returns false when Android refuses (turned off for the app in the phone's settings). */
export async function turnOn() {
  notifyState.permission = (await native('requestPermissions')).display;
  const ok = notifyState.permission === 'granted';
  if (ok) save(OFF_KEY, false);
  await apply();
  rerender();
  return ok;
}
export async function turnOff() { save(OFF_KEY, true); await apply(); rerender(); }
export function later() { save(LATER_KEY, true); rerender(); }
