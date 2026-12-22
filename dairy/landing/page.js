// Landing page: newest download link, calving-date calculator, Polish/English.
(() => {
  const EN = {
    h1: 'Know when to breed every cow', lead: 'Mleczna Droga counts the days since calving, reminds you about breeding and keeps track of milk withdrawal. Your whole herd is on your phone, even without internet.',
    dl: 'Download for Android', how: 'How do I install it?', ios: 'On an iPhone? This app only works on Android phones.',
    cH: 'When did the cow calve?', cP: 'Enter the date and see when the app will remind you about breeding. The target is 90 days after calving.', cL: 'Calving date',
    f1h: 'Each cow shows what to do', f1p: 'Days since calving, the date to breed by and when to expect the next heat. After insemination the app moves on to the pregnancy check by itself.',
    f2h: 'One list for the whole day', f2p: 'Checks, breeding, drying off and calvings in one place. Overdue ones are at the top.',
    f3h: 'Withheld milk stands out', f3p: 'After a treatment you see in red which cow’s milk to keep back, and until when. You can also record milkings, sales and payments.',
    mH: 'Made for work in the barn', m1h: 'Works without internet', m1p: 'Your records are on your phone. No signal needed.',
    m2h: 'Several phones, one herd', m2p: 'If you want, turn on syncing and invite family or workers. The app has chat and calls too.', m3h: 'Photos of cows', m3p: 'Add a photo so you know at once which cow it is.',
    m4h: 'PIN login', m4p: 'Everyone has their own account. Strangers can’t look at your records.', m5h: 'Backup', m5p: 'Save the whole farm to one file and move it to a new phone.', m6h: 'Polish and English', m6p: 'Big buttons, light and dark screen.',
    iH: 'How to install', iP: 'The app isn’t in the Play Store, so your phone will ask for permission. That is normal when installing from a file.',
    i1: 'Open this page on your phone and tap “Download for Android”.', i2: 'Open the downloaded file. If your phone asks, allow your browser to install apps.', i3: 'Tap “Install” and open Mleczna Droga.', i4: 'Choose “Start a new farm”. If you have an invite code, choose “Join a farm with a code”.',
    q1: 'My Samsung blocks the install', a1: 'Go to Settings → Security and privacy → Auto Blocker and turn it off for the install. You can turn it back on afterwards.',
    q2: 'I have an older version (2.2)', a2: 'The new version installs next to the old one. In the old one choose More → Backup & restore → Download full backup, then “Mleczna Droga 2.3” in the share menu. Only remove the old app once you see all your cows in the new one.',
    q3: 'How do I get new versions?', a3: 'The app checks for a newer version by itself and offers the update. Your records stay.',
    qr: 'On a computer? Scan the code with your phone.', fH: 'Start with one cow', fS: 'The screenshots show sample cows. The app helps you keep track of dates, but doesn’t replace a vet.',
    aHerd: 'Herd list with a bar showing days until breeding', aToday: 'App home screen: herd, breeding, health and milk', aCow: 'Cow page: breeding in 38 days, day 52 of 90', aTodo: 'To-do list: checks, breeding, calvings and drying off', aMilk: 'Milk screen with a withheld-milk warning',
  };
  const $ = (id) => document.getElementById(id);
  const els = [...document.querySelectorAll('[data-t]')]; const alts = [...document.querySelectorAll('[data-alt]')];
  const PL = {}; for (const e of els) PL[e.dataset.t] = e.textContent; for (const e of alts) PL[e.dataset.alt] = e.alt;
  let lang = 'pl'; let latest = null;
  try { lang = localStorage.getItem('lang') || (/^pl\b/i.test(navigator.language || 'pl') ? 'pl' : 'en'); } catch { /* private window */ }
  const T = (pl, en) => (lang === 'pl' ? pl : en);

  const DAY = 864e5;
  const iso = (n) => new Date(n * DAY).toISOString().slice(0, 10); // n = day number, no time zones involved
  const now = new Date(); const today = Math.round(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY);
  const fmt = (n, o) => new Intl.DateTimeFormat(T('pl-PL', 'en-GB'), { timeZone: 'UTC', ...o }).format(n * DAY);
  const days = (n) => T(n === 1 ? '1 dzień' : `${n} dni`, n === 1 ? '1 day' : `${n} days`);
  $('d').value = iso(today - 52); $('d').max = iso(today);

  function calc() {
    const at = Date.parse(`${$('d').value}T00:00:00Z`) / DAY; const n = today - at;
    if (!(n >= 0) || n > 3650) { $('res').textContent = T('Wpisz datę z przeszłości.', 'Enter a date in the past.'); $('marks').replaceChildren(); $('fill').style.width = 0; return; }
    const due = at + 90; const left = due - today; const d = fmt(due, { day: 'numeric', month: 'long', year: 'numeric' });
    $('res').textContent = left > 0 ? T(`Krycie za ${days(left)}, do ${d}`, `Breed within ${days(left)}, by ${d}`)
      : left === 0 ? T('Termin krycia jest dziś', 'The breeding deadline is today') : T(`${days(-left)} po terminie (${d})`, `${days(-left)} overdue (${d})`);
    $('fill').style.width = `${Math.min(100, (n / 97) * 100)}%`;
    const rows = [[-7, 'Tydzień przed', 'A week before'], [-1, 'Dzień przed', 'The day before'], [0, 'W dniu terminu', 'On the day'], [1, 'Dzień po', 'The day after'], [7, 'Tydzień po', 'A week after']];
    $('marks').replaceChildren(...rows.map(([o, pl, en]) => { const li = document.createElement('li'); const s = document.createElement('strong'); const p = document.createElement('span');
      s.textContent = fmt(due + o, { day: 'numeric', month: 'short' }); p.textContent = T(pl, en); if (o === 0) li.className = 'on'; if (due + o < today) li.classList.add('past'); li.append(s, p); return li; }));
  }
  function draw() {
    document.documentElement.lang = lang; const D = lang === 'pl' ? PL : EN;
    for (const e of els) e.textContent = D[e.dataset.t]; for (const e of alts) e.alt = D[e.dataset.alt];
    $('lang').textContent = T('English', 'Polski'); $('lang').lang = T('en', 'pl');
    $('ver').textContent = latest ? `${T('Wersja', 'Version')} ${latest.versionName} · ${(latest.size / 1e6).toLocaleString(T('pl-PL', 'en-GB'), { maximumFractionDigits: 1 })} MB` : '';
    calc();
  }
  $('lang').onclick = () => { lang = T('en', 'pl'); try { localStorage.setItem('lang', lang); } catch { /* ignore */ } draw(); };
  $('d').oninput = calc;
  $('ios').hidden = !/iPhone|iPad|iPod/.test(navigator.userAgent);
  draw();

  // The same two places the app checks; the newest answer wins. The plain link in the HTML works without this.
  Promise.allSettled(['https://lqlcsfgfsosavolujnku.supabase.co/storage/v1/object/public/dairy-app/app/latest.json',
    'https://raw.githubusercontent.com/MakzCL/makz.space/claude/determined-lovelace-vg2ipo/dairy/android-app/releases/latest.json'].map((u) => fetch(u, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : Promise.reject())))).then((a) => {
    const ok = a.map((x) => x.value).filter((x) => x?.versionCode > 0 && /^https:\/\/(raw\.githubusercontent\.com\/MakzCL\/|lqlcsfgfsosavolujnku\.supabase\.co\/)/.test(x.url));
    if (!ok.length) return;
    latest = ok.reduce((x, y) => (y.versionCode > x.versionCode ? y : x));
    for (const l of document.querySelectorAll('[data-dl]')) l.href = latest.url;
    draw();
  });
})();
