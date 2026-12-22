import { html, toast } from '../ui.js';
import { t } from '../i18n.js';
import { icon } from '../icons.js';
import { notifyState, notifyOn, askLater, turnOn, turnOff, later } from '../notify.js';

const WHEN = 'A week before, the day before, on the day, the day after and a week after the breeding date. Around 8:00, also without signal.';

/** Settings and More: switch for this phone. Hidden where phone notifications do not exist. */
export function notifyCard() {
  if (!notifyState.permission) return '';
  const on = notifyOn();
  return html`<section class="card" data-testid="notify-card"><div class="card-head"><h2 class="card-title">${icon('bell')}${t('Breeding notifications')}</h2>
    <span class="badge ${on ? 'good' : 'muted'}">${t(on ? 'Turned on' : 'Turned off')}</span></div>
    <p class="muted">${t(WHEN)}</p>
    <button type="button" class="btn ${on ? '' : 'primary'}" data-act="${on ? 'notifyOff' : 'notifyOn'}">${t(on ? 'Turn off on this phone' : 'Turn on notifications')}</button></section>`;
}

/** Today: asks once, until answered. */
export function notifyBanner() {
  if (!notifyState.permission || notifyState.permission === 'granted' || askLater()) return '';
  return html`<section class="card" data-testid="notify-banner"><h2 class="card-title">${icon('bell')}${t('Breeding notifications')}</h2>
    <p class="muted">${t(WHEN)}</p>
    <div class="item-actions"><button type="button" class="btn small primary" data-act="notifyOn">${t('Turn on notifications')}</button>
      <button type="button" class="btn small ghost" data-act="notifyLater">${t('Not now')}</button></div></section>`;
}

export const notifyActions = {
  async notifyOn() {
    if (await turnOn()) toast(t('Notifications are on'));
    else toast(t('Android is blocking them. Allow notifications for Mleczna Droga in the phone settings.'), { kind: 'err', ms: 8000 });
  },
  notifyOff: () => turnOff(),
  notifyLater: () => later(),
};
