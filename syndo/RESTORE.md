# SEND restore points

## 2026-12-22: flat default look, desktop 0.9.2

| Layer | Restore point (before this release) |
|---|---|
| Backend (Worker `send-beta-api`) | version `4731c042-fb41-4eba-935f-494d3257f205` (`SOURCE_COMMIT` `ce5557e`, download link 0.9.1) |
| Web app (Pages `syndo-app`) | deployment `7c5e0dfb-3a95-4657-9474-4f5bb144696d` (`ce5557e`) |
| Desktop feed | `syndo-desktop/latest-0.9.1.yml` (`SEND-Setup-0.9.1.exe` stays in the bucket) |
| Android | `SEND-1217.apk` (0.9.217) |
| Source | branch `backup/pre-flat-theme-20261222` |

New default theme (solid panels, no outlines, wallpaper, glow or texture; the glass look moved to `send-hive` as SEND Glass), flat web loading screen with the spinning S, no stripe or sheen textures, What's new entry. Interface only: the Worker changes only its download link and `SOURCE_COMMIT` stays at `ce5557e`, so the backend does not restart.

Released: backend `3344e3d4-7f78-4d66-8b7a-90e9923a521c` (download link 0.9.2, `SOURCE_COMMIT` `ce5557e`), web app `723156d1-cc77-42a9-ab84-bffadca501ad` (`abde817`, the git build retried by hand), desktop 0.9.2 from CI build 51166988355 (feed switched by run 51180803635, `latest-0.9.1.yml` backed up). Android 0.9.218 (versionCode 1218, CI run 51166988543) followed on 2026-12-23: its first attempt failed on HTTP 429 from the Maven repository, the rerun passed.

### Roll back
1. Backend: Workers, `send-beta-api`, deploy `4731c042` at 100%.
2. Web app: Pages, `syndo-app`, rollback to `7c5e0dfb`.
3. Desktop: point the feed back at `latest-0.9.1.yml`.
4. Android: point `android/version.json` back at `SEND-1217.apk` (phones that already updated keep 0.9.218).

## 2026-12-22: louder voices, faster start-up, new start-up animation, desktop 0.9.1

| Layer | Restore point (before this release) |
|---|---|
| Backend (Worker `send-beta-api`) | version `d21ed703-5704-4b4f-a52c-154709201a09` (`SOURCE_COMMIT` `83b6e16`, download link 0.9.0) |
| Web app (Pages `syndo-app`) | deployment `4c204773-bb48-4c58-aa79-90ae58bc2bbf` (`9d8348b`) |
| Desktop feed | `syndo-desktop/latest-0.9.0.yml` (`SEND-Setup-0.9.0.exe` stays in the bucket) |
| Source | branch `backup/pre-loud-boot-20261222` |

Voice leveler on the microphone (voice presets), start-up data built with parallel queries, quicker retries while the server wakes, and the desktop start-up window without the system border and with the S spinning and folding into a hexagon. This release changes backend code, so `SOURCE_COMMIT` moves and the backend restarts once.

Released: backend `4731c042-fb41-4eba-935f-494d3257f205` (`SOURCE_COMMIT` `ce5557e`, download link 0.9.1), web app `7c5e0dfb-3a95-4657-9474-4f5bb144696d` (`ce5557e`, the git build retried by hand; the CI backup deploy failed on a token permission), desktop 0.9.1 from CI build 51142005527 (feed switched by run 51150658382, `latest-0.9.0.yml` backed up).

### Roll back
1. Backend: Workers, `send-beta-api`, deploy `d21ed703` at 100% (it carries `SOURCE_COMMIT` `83b6e16`, so the backend restarts on the old code).
2. Web app: Pages, `syndo-app`, rollback to `4c204773`.
3. Desktop: point the feed back at `latest-0.9.0.yml`.

## 2026-12-16: no more call kicks every 10 minutes, desktop 0.9.0

| Layer | Restore point (before this release) |
|---|---|
| Backend (Worker `send-beta-api`) | version `c5a07245-31e3-495c-a368-3d92958debb0` (`SOURCE_COMMIT` `83b6e16`, download link 0.8.9), as released on 12-05 |
| Web app (Pages `syndo-app`) | deployment `4b58042d` (`83b6e16`), as released on 12-05 |
| Desktop feed | `syndo-desktop/latest-0.8.9.yml` (`SEND-Setup-0.8.9.exe` stays in the bucket) |
| Source | branch `backup/pre-kick-fix-20261216` |

The keep-awake health ping ran inside Vite's module loader, so a 503 from the Worker counted as a failed file load and the page reloaded, dropping people from voice about every 10 minutes. Fixed in three places: the ping catches its own error, the app only reloads for a really missing file and never during a call, and the Worker waits for a running backend instead of answering 503 "starting". Direct calls also keep signals that arrive before the call is ready (faster connects). Released: backend `d21ed703-5704-4b4f-a52c-154709201a09` (Worker code only, `SOURCE_COMMIT` kept at `83b6e16` because the backend did not change, so the backend did not restart and no calls dropped; download link 0.9.0), web app `4c204773-bb48-4c58-aa79-90ae58bc2bbf` (`9d8348b`), desktop 0.9.0 from CI build 49841137457 (feed switched by run 49844522162, `latest-0.8.9.yml` backed up).

### Roll back
1. Backend: Workers, `send-beta-api`, deploy `c5a07245` at 100%.
2. Web app: Pages, `syndo-app`, rollback to `4b58042d`.
3. Desktop: point the feed back at `latest-0.8.9.yml`.

## 2026-12-05: calls mend themselves after a connection blip, faster backend restarts, stream preview tile

| Layer | Restore point (before this release) |
|---|---|
| Backend (Worker `send-beta-api`) | version `c4490ae6-4a37-4fb9-a698-ca789afa93f6` (`SOURCE_COMMIT` `d64f460`) |
| Web app (Pages `syndo-app`) | deployment `9ddd7d3b-d8d5-4aa5-b1d3-4fb3709c08c6` (`d64f460`) |
| Source | branch `backup/pre-call-heal-20261205` |

Released from `83b6e16`: backend `c5a07245-31e3-495c-a368-3d92958debb0` (Worker code: runtime cache cap 80 MB, `_runtime/` uploads up to 90 MB; the 28.6 MB cache now saves, so restarts skip npm install), web app `4b58042d`. Direct calls retry broken links every few seconds and right after the gateway reconnects; a failed sign-in check on the gateway now closes the socket so the app retries; voice leaves are logged with the reason.

### Roll back
1. Backend: Workers, `send-beta-api`, deploy `c4490ae6` at 100%.
2. Web app: Pages, `syndo-app`, rollback to `9ddd7d3b`.

## 2026-12-04: desktop 0.8.9 (installer refreshes icons) and the Hive wallpaper as an image

| Layer | Restore point (before this release) |
|---|---|
| Desktop feed | `syndo-desktop/latest-0.8.8.yml` (`SEND-Setup-0.8.8.exe` stays in the bucket) |
| Backend (Worker `send-beta-api`) | version `cfd3096d-7330-4b37-9dc3-7b96adbd7a6e` (`SOURCE_COMMIT` `5b4fa30`, download link 0.8.8) |
| Web app (Pages `syndo-app`) | deployment `23d6510a-1d0a-470c-89e9-177696b12f81` (`5b4fa30`) |
| Website (Pages `send-site`) | deployment `e10df2eb-507e-42f4-98cb-176d9062b12c` (`5b4fa30`) |
| Source | branch `backup/pre-desktop-089-20261204` |

Released from `d64f460`: `SEND-Setup-0.8.9.exe` (17,576,895 bytes, CI run 47260420476, published by run 47261950076 on `release/send-desktop-0.8.9`). Installer now updates SEND taskbar pins, sends SHChangeNotify and runs `ie4uinit -show`. Web app `9ddd7d3b` loads `builtin:hive` as `/wallpapers/hive.webp` (the SVG with a pattern and mask was the likely cause of Chrome crashing). Website `56b174d0` (unchanged content). Backend `c4490ae6-4a37-4fb9-a698-ca789afa93f6` (`SOURCE_COMMIT` `d64f46083a9f17217db1c5d1a3f8a1e681b63524`, download link 0.8.9).

### Roll back
1. Feed: copy `latest-0.8.8.yml` over `latest.yml` in the `syndo-desktop` bucket.
2. Backend and download link: Workers, `send-beta-api`, deploy `cfd3096d` at 100%.
3. Web app: Pages, `syndo-app`, rollback to `23d6510a`.

## 2026-12-04: website rebrand (send.makz.space) and no link preview under invite cards

| Layer | Restore point (before this release) |
|---|---|
| Website (Pages `send-site`) | deployment `c0b4edb5` (`8bab3d2`) |
| Web app (Pages `syndo-app`) | deployment `23b4fe2c-2c31-4524-ad23-579403b5f38a` (`73a0803`) |
| Backend (Worker `send-beta-api`) | version `8c93aeb6-af6e-4b4e-b4f1-9ad12dfb9910` (`SOURCE_COMMIT` `73a0803`) |
| Source | branch `backup/pre-site-rebrand-20261204` |

Deployed `5b4fa30`: website `e10df2eb` (black and yellow, new screenshots, brand page, OG image), web app `23d6510a` (hides old invite-link previews), backend `cfd3096d-7330-4b37-9dc3-7b96adbd7a6e` (`SOURCE_COMMIT` `5b4fa305904d073e50ea10fa7f335033a6f7888e`: no previews for SEND invite links). Also adds `brand-kit/build/` (the logo generator), which a gitignore rule had left out of the rebrand commit.

### Roll back
1. Website: Pages, `send-site`, rollback to `c0b4edb5`.
2. Web app: Pages, `syndo-app`, rollback to `23b4fe2c`.
3. Backend: Workers, `send-beta-api`, deploy `8c93aeb6` at 100%.

## 2026-12-04: rebrand (yellow hexagon S, SEND wordmark, black and yellow default look) and desktop 0.8.8

| Layer | Restore point (before this release) |
|---|---|
| Desktop feed | `syndo-desktop/latest-0.8.7.yml` (`SEND-Setup-0.8.7.exe` stays in the bucket) |
| Backend (Worker `send-beta-api`) | version `c7cddc68-3a72-4e4b-ba6c-5f43fd5e3ffd` (`SOURCE_COMMIT` `e626b87`, download link 0.8.7) |
| Web (Pages `syndo-app`) | deployment `a9b4f23f-bf7f-472c-a71b-93d6a6d3d0ae` (`e626b87`) |
| Android | `SEND-1212.apk` (0.9.212) |
| Source | branch `backup/pre-rebrand-20261204` |

Released from `73a0803`: `SEND-Setup-0.8.8.exe` (17,532,178 bytes, CI run 47255329696, published by run 47256197979 on `release/send-desktop-0.8.8`); web Pages `23b4fe2c`; backend version `8c93aeb6-af6e-4b4e-b4f1-9ad12dfb9910` (`SOURCE_COMMIT` `73a0803f613a6090ced57981bf364966a62e46c4`, download link 0.8.8); Android 0.9.213 (versionCode 1213). Logo files are generated by `brand-kit/build/build.py`. No database change.

### Roll back
1. Feed: copy `latest-0.8.7.yml` over `latest.yml` in the `syndo-desktop` bucket.
2. Backend and download link: Workers, `send-beta-api`, deploy `c7cddc68` at 100%.
3. Web: Pages, `syndo-app`, rollback to `a9b4f23f`.
4. Android: point `android/version.json` back at `SEND-1212.apk`.

## 2026-12-04: Android background calls and ringing, calls no longer kick everyone (backend + web + Android)

| Layer | Restore point (before this release) |
|---|---|
| Backend (Worker `send-beta-api`) | version `8521fc14-91ab-42c7-b586-0027a730cf05` (`SOURCE_COMMIT` `08ac257`) |
| Web (Pages `syndo-app`) | deployment `8497e704-c019-4810-9e51-c06f09f5c056` (`409c1d7`) |
| Android | previous `android/version.json` (the APK before `SEND-1212.apk`; old APKs stay in the bucket) |
| Source | branch `backup/pre-background-calls-20261204` |

Deployed `e626b87`: backend version `c7cddc68-3a72-4e4b-ba6c-5f43fd5e3ffd` (call pushes, 45 s voice grace period), web Pages `a9b4f23f` (call state to the Android app, answer from ring, keep-alive request every 10 min, rejoin after reconnect), Android `0.9.212` (versionCode 1212, CI run 47251705318: foreground call service, incoming call screen). No database change.

### Roll back
1. Backend: Workers, `send-beta-api`, deploy `8521fc14` at 100%.
2. Web: Pages, `syndo-app`, rollback to `8497e704`.
3. Android: point `android/version.json` in the `syndo-desktop` bucket back at the previous APK (installed phones keep 0.9.212 until a newer build).

## 2026-12-01: unmute keeps your volume (web only)

- Deployed: web Pages `8497e704` from `409c1d7` (tile unmute returns to your last level, music mute sticks).
- Before: Pages `aed01aa5` (`08ac257`). Branch backup: `backup/pre-mute-fix-20261201`. Backend and desktop unchanged.
- Roll back: Pages, `syndo-app`, rollback to `aed01aa5`.

## 2026-11-28: Invite to Voice and softer sounds (backend + web)

| Layer | Restore point (before this release) |
|---|---|
| Backend (Worker `send-beta-api`) | version `730c1dc1-6646-4e49-9d65-95aa13659d36` (`SOURCE_COMMIT` `fe2a8b3`, download link 0.8.7) |
| Web (Pages `syndo-app`) | deployment `b0522b9f-1f7e-46ac-be1a-4fcfdd18fc09` (`fe2a8b3`) |
| Source | branch `backup/pre-voice-invite-20261128` |

Deployed `08ac257`: backend version `8521fc14-91ab-42c7-b586-0027a730cf05` (`SOURCE_COMMIT` `08ac25746871d1248d96348471bad2ac6fff3927`: invite previews say which channel they open), web Pages `aed01aa5` (Invite to Voice quick list and window, Join Voice cards in chat, warmer and longer sounds). No database change. Desktop app unchanged (0.8.7 loads the new web).

### Roll back
1. Backend: Workers, `send-beta-api`, deploy `730c1dc1` at 100%.
2. Web: Pages, `syndo-app`, rollback to `b0522b9f`.

## 2026-11-28: desktop 0.8.7, big calls, new look and sounds (desktop + backend + web)

| Layer | Restore point (before this release) |
|---|---|
| Desktop feed | `syndo-desktop/latest-0.8.6.yml` (feed that pointed at `SEND-Setup-0.8.6.exe`; that installer stays in the bucket) |
| Backend (Worker `send-beta-api`) | version `dab33235-62c9-4faf-8940-851aa552438b` (`SOURCE_COMMIT` `b6283466`, download link 0.8.6) |
| Web (Pages `syndo-app`) | deployment `d3bbf65f-d86d-42f1-8324-2039d2974398` (`b628346`) |
| Source | branch `backup/pre-big-calls-20261128` |

Released from commit `fe2a8b3` (CI run 46168628721): `SEND-Setup-0.8.7.exe`, 17,475,877 bytes, published by workflow run 46169703806 on branch `release/send-desktop-0.8.7` (public copy checked against the build's sha512). Feed switched to 0.8.7.
Backend: version `d4b1ab15` set `SOURCE_COMMIT` `fe2a8b311ffa250edc3d657726a89efa20d0158e` (large calls move to the call server), then `730c1dc1-6646-4e49-9d65-95aa13659d36` switched the download link to 0.8.7. Web: Pages `b0522b9f` from `fe2a8b3`.

### Roll back
1. Feed: copy `latest-0.8.6.yml` over `latest.yml` in the `syndo-desktop` bucket.
2. Backend and download link: Workers, `send-beta-api`, deploy `dab33235` at 100%.
3. Web: Pages, `syndo-app`, rollback to `d3bbf65f`.

## 2026-11-16: desktop 0.8.6 (stream sound without SEND's own, streams only to watchers, H.264)

| Layer | Restore point (before this release) |
|---|---|
| Desktop feed | `syndo-desktop/latest-0.8.5.yml` (feed that pointed at `SEND-Setup-0.8.5.exe`; that installer stays in the bucket) |
| Source | branch `backup/pre-desktop-086-20261115` (`b33fa38`) |

Released from commit `29e9897` (CI run 43770476234): `SEND-Setup-0.8.6.exe`, 17,462,184 bytes, sha512 `Ljm37L/XXifoYEA3qAOYQ5hVbAlOjuX4Zbw408TEkI79smJqgcfXNiQ4XEjdH81uohqJ1WLpwise5uWwN8J8fw==` (public copy verified). Feed switched to 0.8.6.
Published by GitHub Actions (run 43777984333, workflow `syndo-desktop-release.yml` on branch `release/send-desktop-0.8.6`) with the repository's Cloudflare token, because the Cloudflare connector was signed out. That token can write R2 but not Pages or Workers, so:
- the site's download link (Worker `send-beta-api`) still serves 0.8.5; new installs update to 0.8.6 on first start;
- the web app is not deployed yet: Pages `syndo-app` still serves `6dd7526`; the Git build of `29e9897` is queued.

### Roll back
1. Feed: copy `latest-0.8.5.yml` over `latest.yml` in the `syndo-desktop` bucket.

## 2026-11-15: desktop 0.8.5 (soundboard panel background)

| Layer | Restore point (before this release) |
|---|---|
| Desktop feed | `syndo-desktop/latest-0.8.4.yml` (feed that pointed at `SEND-Setup-0.8.4.exe`; that installer stays in the bucket) |
| Backend (Worker `send-beta-api`) | version `86f9d8e9-1302-4870-9399-e3ca5d5aa257` (download link to 0.8.4) |
| Web (Pages `syndo-app`) | deployment `7d671abe-cc22-41e3-b4da-be42be96e910` (`a3b3942`) |

Released from commit `6dd7526` (CI run 43742233780): `SEND-Setup-0.8.5.exe`, 17,452,720 bytes, sha512 `9Oxcp9czwucEJO967v7rtvDLK3uwARbNSCcJ/4/G+p4baV3/BzfzRb3Dox/OiJ5wlUXVqMD8/ce4mOCNoS73CA==` (public copy verified). Feed switched to 0.8.5; download link worker version `c5fe04a1-d058-4808-8831-ac1256b07579` (same server code, `SOURCE_COMMIT` `a60d611`). Upload token deleted. Web Pages deployment `aee82b83-ed7c-4769-b044-c2b5b54310d4` (`6dd7526`).

### Roll back
1. Feed: copy `latest-0.8.4.yml` over `latest.yml` in the `syndo-desktop` bucket.
2. Download link: Workers, `send-beta-api`, deploy `86f9d8e9` at 100%.
3. Web: Pages, `syndo-app`, roll back to `7d671abe`.

## 2026-11-15: desktop 0.8.4, boost perks, What's new shows only the latest update

| Layer | Restore point (before this release) |
|---|---|
| Desktop feed | `syndo-desktop/latest-0.8.3.yml` (backup of the feed that pointed at `SEND-Setup-0.8.3.exe`; that installer stays in the bucket) |
| Backend (Worker `send-beta-api`) | version `74059103-538c-4fe6-96ff-50d21c069fd8` (`SOURCE_COMMIT` `a60d611`, download link to 0.8.3) |
| Web (Pages `syndo-app`) | deployment `6f4ff9b0-078e-4066-97d0-da9273453b97` (`a60d611`) |
| Database | migration `016_boost_perks.sql` only adds `guilds.perks` (jsonb, default `{}`); older backends ignore it |

Released from commit `a3b3942` (CI run 43736213801): `SEND-Setup-0.8.4.exe`, 17,452,335 bytes, sha512 `Qvf5utZj8RypOpvqkq9/5qVSb8sGeYhAxfU1ZzqoKfJYqgC+db+L5tFedkOqvRz26+M0Kel6z7iOqRFLraoWww==` (public copy verified). Feed switched to 0.8.4; download link worker version `86f9d8e9-1302-4870-9399-e3ca5d5aa257` (same server code, `SOURCE_COMMIT` `a60d611`). Upload token deleted. Web Pages deployment `7d671abe-cc22-41e3-b4da-be42be96e910` (`a3b3942`). Android 0.9.202 published by CI.

### Roll back
1. Feed: copy `latest-0.8.3.yml` over `latest.yml` in the `syndo-desktop` bucket.
2. Download link and backend: Workers, `send-beta-api`, deploy `74059103` at 100%. For the backend before boost perks, deploy the version before it (`SOURCE_COMMIT` `9c17aa3`).
3. Web: Pages, `syndo-app`, roll back to `6f4ff9b0`.

## 2026-11-15: desktop 0.8.3 (dragged call tile stays on top)

| Layer | Restore point (before this release) |
|---|---|
| Desktop feed | `syndo-desktop/latest-0.8.2.yml` (backup of the feed that pointed at `SEND-Setup-0.8.2.exe`; that installer stays in the bucket) |
| Backend (Worker `send-beta-api`) | version `6f1cac62-c57e-41d9-b48c-b92b9f80f396` (download link to 0.8.2) |
| Source | branch `backup/pre-desktop-083-20261115` |

Released from commit `321f444` (CI run 43720519438): `SEND-Setup-0.8.3.exe`, 17,371,864 bytes, sha512 `LRHRHb0godfqJ6NRkREc0we3W6I6w6RIMjA7njxnTnWIyH9TwqLoaZHX+dAqbIHPJVliQQxyarHy6WyZNgiIcA==` (public copy verified). Feed switched to 0.8.3; download link worker version `15b58c20-d31f-41a5-8189-9471c2fde199`. Upload token deleted. Also carries the phone call screen rebuild already live on the web.

### Roll back
1. Feed: copy `latest-0.8.2.yml` over `latest.yml` in the `syndo-desktop` bucket.
2. Download link: Workers, `send-beta-api`, deploy `6f1cac62` at 100%.

## 2026-11-15: phone call screen rebuild, dragged tile stays on top (web only)

Before: web Pages `e9df661d-467e-4ed4-b246-59f40e18d1fc` (`a45fbc5`). Source backup branch `backup/pre-phone-call-20261115`.
Change: the rebuilt phone call screen (merge of `88ced54`: music start from the More menu, tile row while music plays, compact phone player) and the tile being dragged now stays above the others. Web Pages deployment `f9390234-bb2f-4f5e-824b-f19982422175` (`5a2e2ec`). The Android preview build is published by CI from the same push. Server, database and desktop unchanged.
Roll back: Pages, `syndo-app`, roll back to `e9df661d`.

## 2026-11-15: desktop 0.8.2 and web (screen share sound on Windows, smoother tile dragging)

| Layer | Restore point (before this release) |
|---|---|
| Desktop feed | `syndo-desktop/latest-0.8.1.yml` (backup of the feed that pointed at `SEND-Setup-0.8.1.exe`; that installer stays in the bucket) |
| Backend (Worker `send-beta-api`) | version `61e1a46e-d23a-455d-bef5-6b84dad7ccea` (download link to 0.8.1) |
| Web (Pages `syndo-app`) | deployment `0c663648-d4e0-4ae1-9441-4eebdf42cbb8` (`9c17aa3`) |
| Source | branch `backup/pre-desktop-082-20261115` |

Released from commit `a45fbc5` (CI run 43717444492): `SEND-Setup-0.8.2.exe`, 17,371,191 bytes, sha512 `pOHn34F0k25cCSkkkHepLEhl02FjOGkI17Pv+28AdHCtPuKUaNQwZqYxO5vTatbyYzzrE5oqAGsvufv8OmpQUw==` (public copy verified). Feed switched to 0.8.2; download link worker version `6f1cac62-c57e-41d9-b48c-b92b9f80f396` (same server code, SOURCE_COMMIT `9c17aa3`). Upload token deleted. Web Pages deployment `e9df661d-467e-4ed4-b246-59f40e18d1fc` (`a45fbc5`). No database change.
Change: whole-screen shares on Windows also leave out the sound of the WebView2 process tree that plays SEND's audio; call tiles swap only once the pointer is well inside another tile's place and ease into place.

### Roll back
1. Feed: copy `latest-0.8.1.yml` over `latest.yml` in the `syndo-desktop` bucket.
2. Download link: Workers, `send-beta-api`, deploy `61e1a46e` at 100%.
3. Web: Pages, `syndo-app`, roll back to `0c663648`.

## 2026-11-15: desktop 0.8.1 (the new SEND Music player)

| Layer | Restore point (before this release) |
|---|---|
| Desktop feed | `syndo-desktop/latest-0.8.0.yml` (backup of the feed that pointed at `SEND-Setup-0.8.0.exe`; that installer stays in the bucket) |
| Backend (Worker `send-beta-api`) | version `3faabb5d-f7b5-4914-8284-56c0fe303f47` (download link to 0.8.0) |
| Source | branch `backup/pre-desktop-081-20261115` |

Released from commit `1f230fb` (CI run 43669034888): `SEND-Setup-0.8.1.exe`, 17,366,612 bytes, sha512 `iraYSp1WHj08SYWxb6dhk5fwRvVTVFmY708J+tsckJ8FkYEIkstBFaMG1pX8S/Ep9i9nHcrWVTAkQoh3kbJLcA==` (public copy verified). Feed switched to 0.8.1; download link worker version `61e1a46e-d23a-455d-bef5-6b84dad7ccea`. Upload token deleted. Contains the player v2 already live on the web; not the phone call rebuild (unpublished).

### Roll back
1. Feed: copy `latest-0.8.0.yml` over `latest.yml` in the `syndo-desktop` bucket.
2. Download link: Workers, `send-beta-api`, deploy `3faabb5d` at 100%.

## 2026-11-15: SEND Music player v2 (theme colours, seekable bar, scrolling lyrics)

Before: worker `b62dd955-f3cc-4f97-bf09-0e531e4f5042` (SOURCE_COMMIT `fcb013c`), web Pages `83459ff4-0322-4d55-88b0-fdba0c9fe435` (`2079e51`). Source backup branch `backup/pre-player-v2-20261115`.
Change: player takes its colours from the theme, smaller round play and pause, glass buttons; the progress bar can be clicked or dragged to jump (new `POST /api/music/<room>/seek`, same rule as skip); lyrics scroll with the song. No database change.
Roll back: Workers, `send-beta-api`, deploy `b62dd955` at 100%; Pages `syndo-app`, roll back to `83459ff4`.

## 2026-11-15: desktop 0.8.0, the standalone app (interface built in, no website)

| Layer | Restore point (before this release) |
|---|---|
| Desktop feed | `syndo-desktop/latest-0.7.1.yml` (backup of the feed that pointed at `SEND-Setup-0.7.1.exe`; that installer stays in the bucket) |
| Backend (Worker `send-beta-api`) | version `3c62f801-8e4a-4003-aeec-71953235d152` (download link to 0.7.1) |
| Source | branch `backup/pre-desktop-080-20261115`; database unchanged |

People updating from 0.7.x sign in once more (the app keeps its own session now). Passkeys stay on the website.

Released from commit `2079e51` (CI run 43665333437): `SEND-Setup-0.8.0.exe`, 17,365,365 bytes, sha512 `lhW+ByDJgsYU0jtbDt3RwgNGKbtrGmCL4olfBbyWc6Q5v3srH6yaxe2sbGDcyd0M3wEHS6lLpeuTS9PgD5cp9Q==` (public copy verified). Feed switched to 0.8.0; download link worker version `b62dd955-f3cc-4f97-bf09-0e531e4f5042`. Web Pages deployment `83459ff4-0322-4d55-88b0-fdba0c9fe435` (was `a973e80e`). Upload token deleted.

### Roll back
1. Feed: copy `latest-0.7.1.yml` over `latest.yml` in the `syndo-desktop` bucket.
2. Download link: Workers, `send-beta-api`, deploy `3c62f801` at 100%.

## 2026-11-15: live connection accepts the desktop app's address (server only)

Before: worker `cda391e4-495a-4a48-986a-6d026d651362` (SOURCE_COMMIT `2c3e79b`). Source backup branch `backup/pre-desktop-origins-20261115`.
Change: `/gateway` also accepts the origins `https://sendapp.localhost`, `http://sendapp.localhost` and `sendapp://localhost` (the standalone desktop app, 0.8.0+, which signs in with a token). Nothing else changes; pushed with [skip ci] so no app builds were published.
Roll back: Workers, `send-beta-api`, deploy `cda391e4` at 100%.

## 2026-11-15: SEND Music player with synced lyrics (LRCLIB)

Before: backend worker `7e6a8e3c-d351-49f9-9700-7159ff0674c9` (SOURCE_COMMIT `4258b0b`), web Pages `d9b75d34-c3ec-4b0f-8716-f10cea9d47bc` (`9f2e5d0`). Source backup branch `backup/pre-player-20261115`.
Change: new call-screen player (lyrics, progress, round buttons, YouTube player on its left). Worker code passes `MUSIC_LYRICS`; binding `MUSIC_LYRICS=lrclib` added (plain text). No database change.
Lyrics: fetched from lrclib.net while a song plays, cached in memory only, never stored. Community-made, not licensed (owner's choice). Turn off by deleting the `MUSIC_LYRICS` binding.
Roll back: Workers, `send-beta-api`, deploy `7e6a8e3c` at 100%; Pages `syndo-app`, roll back to `d9b75d34`.

## 2026-11-15: YouTube key, call-screen music buttons with the / commands, screen share echo

Secret added: `YOUTUBE_API_KEY` on `send-beta-api` (YouTube search, Spotify matching, full YouTube playlists). Delete it to go back to Audius-only matching.
Backend: SOURCE_COMMIT `4258b0b` (worker version `7e6a8e3c-d351-49f9-9700-7159ff0674c9`, was `ea0d79f2`, SOURCE_COMMIT `0ce2965`). Fixes the call-screen buttons, which the `/` commands change (`bc31524`) had silently broken; that change was never live on its own.
Web: Pages deployment `d9b75d34-c3ec-4b0f-8716-f10cea9d47bc` at `9f2e5d0` (was `f59e7854`, then `af842190` at `4258b0b`). In a browser a shared screen or window no longer carries sound (only tabs do), because browsers could claim to leave SEND's sound out without doing it; the desktop app's own capture is unchanged.
Checked live: controls offered, a YouTube link plays, a Spotify song is matched on YouTube, a Spotify playlist queues 31 songs.
Roll back: Workers, `send-beta-api`, deploy `ea0d79f2`; Pages `syndo-app`, roll back to `f59e7854`.

## 2026-11-14: SEND Music links (YouTube, Spotify, Deezer, playlists) and changelog banners

Backend: SOURCE_COMMIT to this commit. Worker code also changes (passes `YOUTUBE_API_KEY` and `MUSIC_JAMENDO_CLIENT_ID` through when set). No database change.
Optional secret: `YOUTUBE_API_KEY` (see MUSIC.md). Without it YouTube links and playlists still play; Spotify songs are matched on Audius only.
Released 2026-11-14 at `0ce2965` (also carries the music controls `00aeb3c` and the dialog layering fix):
- Backend: worker version `ea0d79f2-50bd-474a-ae52-f7742211f939` (was `567512f6-0707-474a-904d-c0dae6edc235`, SOURCE_COMMIT `e1eecc8`). Worker code change: `YOUTUBE_API_KEY` and `MUSIC_JAMENDO_CLIENT_ID` added to the optional secrets list.
- Web: Pages deployment `f59e7854-a64e-4821-8127-9719f21a9df4` (was `48207609-250e-4ec2-8658-08b9586c76ea`, commit `1bba5fb`). Source backup branch `backup/pre-music-links-20261114`.
- Checked live with a throwaway account (deleted): controls offered, a YouTube link plays in YouTube's player, a Spotify song is read with title and artist, stop works; the avatar crop editor opens above the Studio and saves.
Roll back: Workers, `send-beta-api`, Deployments, deploy `567512f6` at 100%. Pages, `syndo-app`, Deployments, `48207609`, Rollback.

## 2026-11-14: SEND Music controls on the call screen (released with the links update below)

Web: deploys automatically from the branch (Pages). The music buttons stay hidden until the backend reports `controls: true`, so the web going live first is safe.
Backend: needs SOURCE_COMMIT set to this commit to enable `/api/music/<room>/control`. No database change.
Android CI: the workflow file was invalid since `5047976` (a colon in a notice line); fixed in `6211b88`.
Roll back web: Pages `syndo-app`, roll back to the deployment before this commit. Backend: leave SOURCE_COMMIT as it is.

## 2026-11-13: Sponsorships live on Stripe (commit `9ffb081`)

Backend SOURCE_COMMIT `9ffb08182b17b76851396737c2ef0238dcd44fb1`, worker code sha `3274d27d`. Checkouts turn Stripe Managed Payments off (standard fees).
Stripe (live, account MAKZ Labs `acct_1UbObTGvsTVuhaqL`): webhook `we_1UbOtwGvsTVuhaqLkaPW1zCX` to `/api/stripe/webhook` (checkout.session.completed, customer.subscription.updated/deleted), customer portal `bpc_1UbOtxGvsTVuhaqLNVMRYEFP`. Cloudflare secrets `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` hold the live values. A test sandbox (`acct_1Ub2umK58BiZOi4v`) also has a webhook, unused now.
To pause sponsorships: delete `STRIPE_SECRET_KEY` in Cloudflare (the button then says it opens soon); existing subscriptions keep billing in Stripe until cancelled there.

## 2026-11-13: Android push on, sponsorships (commit `63a5298`)

Backend SOURCE_COMMIT `63a52985165bad7630363574ed9fc95ec189661d`, worker code sha `fb64c163` (previous `85b22163`). The worker now also restarts the backend when its optional secrets change (it stores a hash, never the values).
Secrets: `SEND_FCM_SERVICE_ACCOUNT` added by the owner (Firebase project `space-makz-send`).
Database: `013_sponsors.sql` applied by hand (new `sponsorships` table with grants).
Android: `android/SEND.apk` is the push-enabled 0.7.1 build (sha256 `19c510ab`).
Roll back: set SOURCE_COMMIT to `77b382776acc034f6a9ec7e2f288d2e0ade7a67a` (the sponsorships table can stay).

## 2026-11-13: Push notifications (commit `70d5611`)

Backend SOURCE_COMMIT `70d56118070e7e2e24e8c30ab1122575a68a7ab2`, worker code sha `85b22163` (previous `a28e9b37`): the only code change is five more optional secret names (SEND_FCM_SERVICE_ACCOUNT, SEND_APNS_*).
Secrets added: `SEND_VAPID_PUBLIC`, `SEND_VAPID_PRIVATE`, `SEND_VAPID_SUBJECT` (browser push keys, generated inside Cloudflare). Deleting them turns browser push off again.
Database: `012_device_push.sql` applied by hand (new `device_push_tokens` table; grants for it and for `reports`, which the backend role was missing).
Android: `android/SEND.apk` is the 0.7.1 build with push code (sha256 `1ecd53af`), push stays off in the app until the Firebase variables exist.
Roll back: set SOURCE_COMMIT to `e88f57414de5e34c159712f1f3b0fc1b54bc9f6a`; the table can stay.

## 2026-11-13: Faster images, mobile apps, super reactions (commits `5624164`, `252d954`, `e88f574`)

Backend SOURCE_COMMIT `e88f57414de5e34c159712f1f3b0fc1b54bc9f6a` (worker code sha `a28e9b37`, previously `562416486296d15ae5f37505b273064770388833`). The worker serves `/api/media/` from R2 with the edge cache.
Database: `011_super_reactions.sql` adds `reactions.burst` (default false) and widens the primary key to include it. Existing reactions are untouched. To roll back the backend, delete burst rows first (`delete from syndo.reactions where burst`), then the old code works unchanged; the column can stay.
Android: `android/SEND.apk` in R2 bucket `syndo-desktop` is now 0.7.1 (`space.makz.send`, sha256 `108cb31e`). The previous 0.3.0 APK is kept as `android/SEND-0.3.0-backup.apk`; the Play bundle is `android/SEND-0.7.1-play.aab` (debug signed until a release key exists).
iOS: unsigned IPA from the "SEND iOS beta" workflow artifact `send-ios-unsigned`.

## 2026-11-13: Launch readiness (commit `931009d`)

Web `0f8fb89c`, website `2b0bc6a6`, backend SOURCE_COMMIT `931009d` (worker code sha `1157f78e`, deployment `d85a8f3d`).
Database: migration `010_reports.sql` applied to production (new `reports` table only, nothing else changed).
Email: Cloudflare Email Routing rule "SEND support" forwards send@makz.space to the same inbox as business@makz.space.
Roll back: redeploy the previous Pages deployments (`4fe9cd28`, `b2bf2333`) and set SOURCE_COMMIT back to `0e5ede2cb4fe479b4f3e82f9a06f25146cde6ae5`. The reports table can stay.

## 2026-11-13: SEND Motion, phone redesign and desktop 0.7.1 (commit `0e5ede2`)

| Part | Before | Live now |
|---|---|---|
| Web (Pages `syndo-app`) | `285e7789` (commit `1c4d174`) | `4fe9cd28` (commit `0e5ede2`) |
| Website (Pages `send-site`) | previous deployment | `b2bf2333` (commit `0e5ede2`) |
| Backend worker `send-beta-api` | code sha `587fe25d`, SOURCE_COMMIT `b059d19` | code sha `1157f78e` (download link 0.7.1), SOURCE_COMMIT `0e5ede2`, deployment `fe20dcd4` |
| Desktop feed (R2 `syndo-desktop`) | `latest.yml` 0.7.0 (backup `latest-0.7.0.yml`) | `latest.yml` 0.7.1, `SEND-Setup-0.7.1.exe` 1,807,839 bytes, sha512 `Ebsa5/mW...`, CI run 43411987626 |

Note: one interim worker deployment (`6f08e2f1`) briefly had a mistyped SOURCE_COMMIT; it was replaced within a
minute by `1050e29f` with the correct hash.

Roll back:
1. Web: Pages `syndo-app` Deployments `285e7789`, Rollback.
2. Desktop: copy `latest-0.7.0.yml` back over `latest.yml`.
3. Backend: redeploy worker code sha `587fe25d` with SOURCE_COMMIT `b059d197274c241e66c246d1d351d2ce946c7be6`.

## 2026-11-12 — desktop 0.7.0 (SEND's own screen sharing, game capture, popout calls)

| Layer | Restore point (before this release) |
|---|---|
| Desktop feed | `syndo-desktop/latest-0.6.4.yml` (feed at 0.6.4; its installer stays in the bucket) |
| Download link (Worker `send-beta-api`) | version `61c8ec1b-52ba-4d24-92be-9ec82fd1436d` (link → 0.6.4) |

Released from commit `b059d19` (CI run 43316649201, artifact digest `sha256:517f24e0…`): `SEND-Setup-0.7.0.exe`,
1,808,402 bytes, sha512 `sjgFeGKf+Q2Hqtcmc3BJe45wF3vimGwS3Jb5+FQGepWhWNg0yVs9CIR1OWs0ZNo9+WesOWhTBABTN7dxDfskLQ==`, verified
on the public copy. One-hour token limited to `syndo-desktop`, revoked right after. Download link: Worker deployment
`58e2c5ca` (installer name only; `SOURCE_COMMIT` unchanged at `b059d19`).

### Roll back
1. Feed: copy `latest-0.6.4.yml` over `latest.yml` in the `syndo-desktop` bucket.
2. Download link: Workers → `send-beta-api` → Deployments → deploy version `61c8ec1b` at 100%.

## 2026-11-12 — website send.makz.space (new)

New Cloudflare Pages project `send-site` (static, no build) from `syndo/site/`, production branch
`claude/charming-meitner-a8exoe`, building only when `syndo/site/**` changes. Custom domain `send.makz.space`
with a proxied CNAME `send` → `send-site.pages.dev` (DNS record `15bcd0b3…`). First deployment `611127ef`.
To take it down: remove the custom domain from `send-site` and delete that DNS record. Nothing else uses them.

## 2026-11-12 — emotes in the message box, jump to present (web only)

Web: deployment `d9e5fc09-e4bd-46ff-9e34-84bb5a78fc95` (commit `b6d2792`, build `1pw24gy`). Before it: `1ffcd2b3`
(commit `e564c62`). Roll back: Pages → `syndo-app` → Deployments → `1ffcd2b3` → *Rollback to this deployment*.
Backend and desktop feed unchanged.

## 2026-11-12 — backend to `e564c62` (voice notes stored as audio)

| Layer | Restore point (before this release) |
|---|---|
| Backend (Worker `send-beta-api`) | version `19016c5c-8e2f-4433-b480-8c39ca62ff23` (`SOURCE_COMMIT` `cf5ca73`) |
| Web (Pages `syndo-app`) | deployment `02fa8049` (before the compact share dialog); live: `1ffcd2b3` (commit `e564c62`, build `173qawm`) |

Backend: deployment `84d905e8`, same Worker code and secrets, only `SOURCE_COMMIT` → `e564c62dc4ca104aa4c307184af9c1365e98627b`
(server restarted in ~30 s). No database migrations.
Roll back: Workers → `send-beta-api` → Deployments → deploy version `19016c5c` at 100% (server restarts on `cf5ca73`).

## 2026-11-12 — Go Live dialog (web only)

| Layer | Restore point (before this release) |
|---|---|
| Web (Pages `syndo-app`) | deployment `464f7ba6-9e88-4edd-988c-9f535a1f24cb` (commit `e828048`) |
| Backend, desktop feed | unchanged |

Web: deployment `02fa8049-f231-4472-8949-6899d069b5af` (commit `28ad2d0`, build id `xi17ah`).
Roll back: Pages → `syndo-app` → Deployments → `464f7ba6` → *Rollback to this deployment*.

## 2026-11-12 — motion, voice messages, centred + (web only)

| Layer | Restore point (before this release) |
|---|---|
| Web (Pages `syndo-app`) | deployment `3b0ff942` |
| Backend, desktop feed | unchanged (the server voice-note type fix is in the code but not deployed) |

Web: deployment `464f7ba6-9e88-4edd-988c-9f535a1f24cb` (commit `e828048`, build id `4r9210`).
Roll back: Pages → `syndo-app` → Deployments → `3b0ff942` → *Rollback to this deployment*.

## 2026-11-11 — desktop 0.6.4 (updater no longer freezes)

0.6.2 and 0.6.3 froze on the "Updating SEND" window: the update commands were synchronous, so the window was built
on the main thread, which deadlocks on Windows. 0.6.4 runs them off the main thread. The web app sends 0.6.2/0.6.3
users to the installer instead of their own updater.

| Layer | Restore point (before this release) |
|---|---|
| Desktop feed | `syndo-desktop/latest-0.6.3.yml` (feed at 0.6.3) and `latest-0.6.2.yml`; installers stay in the bucket |
| Download link (Worker `send-beta-api`) | version `c0d0f344-6365-4480-bfe5-575d716edcae` (link → 0.6.2) |
| Web (Pages `syndo-app`) | deployment `75efed08-62ed-49bc-8f49-833e9fa0cdc5` (commit `b46af53`) |

Released from commit `a529209` (CI run 43114670072, artifact digest `sha256:5b002106…`): `SEND-Setup-0.6.4.exe`,
1,728,171 bytes, sha512 verified on the public copy. One-hour bucket-limited token, revoked. Download link: Worker
deployment `19016c5c` (installer name only; `SOURCE_COMMIT` still `cf5ca73`). Web: deployment `3b0ff942`.

### Roll back
1. Feed: copy `latest-0.6.2.yml` over `latest.yml` in the `syndo-desktop` bucket (0.6.3 has the frozen updater too).
2. Download link: Workers → `send-beta-api` → Deployments → deploy version `c0d0f344` at 100%.
3. Web: Pages → `syndo-app` → Deployments → `75efed08` → *Rollback to this deployment*.

## 2026-11-11 — calls fit the window, update prompt, instant messages, desktop 0.6.3

| Layer | Restore point (before this release) |
|---|---|
| Web (Pages `syndo-app`) | deployment `f12b067e-5150-46cb-8965-290c6f990c85` (commit `cf5ca73`) |
| Desktop feed | `syndo-desktop/latest-0.6.2.yml` (backup of the feed that pointed at `SEND-Setup-0.6.2.exe`; that installer stays in the bucket) |
| Backend | unchanged (`SOURCE_COMMIT` `cf5ca73`) |

Web: deployment `75efed08-62ed-49bc-8f49-833e9fa0cdc5` (commit `b46af53`, build id `1vz6rdn`). From this build on,
every later web deploy shows open apps an update button/bar.

Desktop 0.6.3 from CI run 43111248299 (artifact digest `sha256:48b44a4b…`): `SEND-Setup-0.6.3.exe`, 1,729,339 bytes,
sha512 `iViQizMSEywYOuuTa7OMu25Xq5PDpCigHIBQNu6atLlM8p3mYBK+mD3KaTswfCCK3mH2Ff85Xr9XJe5/AaDjMA==` (public copy verified).
Uploaded with a one-hour token limited to `syndo-desktop`, revoked right after. Download link: Worker
`send-beta-api` redeployed (deployment `93da95e2`, only the installer name changed; `SOURCE_COMMIT` kept at `cf5ca73`,
so the server container didn't restart). Before it: version `c0d0f344-6365-4480-bfe5-575d716edcae`.

### Roll back
1. Feed: copy `latest-0.6.2.yml` over `latest.yml` in the `syndo-desktop` bucket.
2. Download link: Workers → `send-beta-api` → Deployments → deploy version `c0d0f344` at 100%.
3. Web: Pages → `syndo-app` → Deployments → `f12b067e` → *Rollback to this deployment*.

## 2026-11-11 — GIPHY GIF search; backend catches up with the rename

| Layer | Restore point (before this release) |
|---|---|
| Backend (Worker `send-beta-api`) | version `8130bff5-5f0c-4550-97e3-f02947a1e481` (deployment `7aa0f264`), `SOURCE_COMMIT` `baee2d8` |
| Web (Pages `syndo-app`) | deployment `ad315ff1-89a7-40c6-9845-e00dbe14cba8` (commit `e58139d`) |
| Source | commit `54c8c5b`; database unchanged |

Backend: full script upload (with the container declaration, existing secrets kept), `SOURCE_COMMIT`
→ `cf5ca73`, new `SEND_GIF_PROVIDER=giphy` and secret `SEND_GIF_KEY`. This also brings the server half of the
Syndo → SEND rename (SEND_ settings with SYNDO_ fallback, `send_session` cookie, `send_names`). Healthy ~30 s
after upload. Web: deployment `f12b067e-5150-46cb-8965-290c6f990c85` (commit `cf5ca73`).

### Roll back
1. Backend: Workers → `send-beta-api` → Deployments → deploy version `8130bff5` at 100%.
   (`send_session` cookies issued meanwhile are not read by that version; those people sign in again.)
2. Web: Pages → `syndo-app` → Deployments → `ad315ff1` → *Rollback to this deployment*.

## 2026-11-11 — Discord-style call tiles

| Layer | Restore point (before this release) |
|---|---|
| Web (Pages `syndo-app`) | deployment `82421f5b-62d5-4ed7-a7c9-94815eb458b5` (commit `3bed9fc`) |
| Backend | unchanged |

Released as deployment `ad315ff1-89a7-40c6-9845-e00dbe14cba8` (commit `e58139d`, started with *Retry deployment*).

### Roll back
1. Web: Pages → `syndo-app` → Deployments → `82421f5b` → *Rollback to this deployment*.

## 2026-11-11 — rename, camera + screen together, no echo in screen shares, voice status, noise suppression

| Layer | Restore point (before this release) |
|---|---|
| Web (Pages `syndo-app`) | deployment `b96e6d11-ebef-46ba-a7af-03eb7177efe2` (commit `3e93951`) |
| Backend (Worker `send-beta-api`) | unchanged — the rename's server side (SEND_ names, `send_session`, `send_names`) arrives with the next backend deploy; the web app works with the current backend |
| Source | commit `3e93951`; database unchanged |

Released as deployment `82421f5b-62d5-4ed7-a7c9-94815eb458b5` (commit `3bed9fc`). Git-triggered builds for
`syndo-app` stay "queued" since this morning; each release so far was started with *Retry deployment*.

### Roll back
1. Web: Pages → `syndo-app` → Deployments → `b96e6d11` → *Rollback to this deployment*.

## 2026-11-11 — AI noise suppression (RNNoise)

| Layer | Restore point (before this release) |
|---|---|
| Backend (Worker `send-beta-api`) | unchanged |
| Web (Pages `syndo-app`) | deployment `b96e6d11-ebef-46ba-a7af-03eb7177efe2` |
| Source | branch `backup/pre-noise-20261111`; database unchanged |

Noise suppression is now a choice: AI (RNNoise via `@sapphi-red/web-noise-suppressor`, MIT, runs in an AudioWorklet on the device), Standard (the browser's) or None. AI is the default; people who had turned suppression off keep None. Settings → Voice & video, the mic arrow menu in a call, and a quick button next to Disconnect. All three call paths (Cloudflare SFU, mesh, LiveKit) send the cleaned microphone; any failure falls back to the raw microphone. Code and model (~150 KB) load only when used. Web only. `voice/denoise.ts` is where a licensed Krisp SDK would slot in.

## 2026-11-11 — desktop 0.6.2 (update and connect windows match the Glass look)

| Layer | Restore point (before this release) |
|---|---|
| Desktop feed | `syndo-desktop/latest-0.6.1.yml` (backup of the feed that pointed at `SEND-Setup-0.6.1.exe`; that installer stays in the bucket) |
| Backend (Worker `send-beta-api`) | version `1757ed9b-1362-48d5-aa36-a0fb6b9eb9c1` (download link → 0.6.1) |
| Source | branch `backup/pre-desktop-062-20261111`; database unchanged |

Released from commit `27567b2` (CI run 43075692364). `SEND-Setup-0.6.2.exe`, 1,727,238 bytes, sha512 `zIYGSmlTrI5+o8DrlW7sDm6NRLi+vCZuzMOaQlnew0kL8juMuCzpuUpHOVds3aEoDvWrPXzOutg89Cyebsf1XQ==` (public copy verified). The "Updating SEND" window and the connect window use the Glass colours and the new logo animation; no behaviour changes.

### Roll back
1. Feed: copy `latest-0.6.1.yml` over `latest.yml` in the `syndo-desktop` bucket.
2. Download link: Workers → `send-beta-api` → Deployments → deploy `1757ed9b` at 100%.

## 2026-11-11 — themed start-up screen

| Layer | Restore point (before this release) |
|---|---|
| Backend (Worker `send-beta-api`) | unchanged (`SOURCE_COMMIT` `baee2d8`) |
| Web (Pages `syndo-app`) | deployment `291eac2e-b28e-4153-a1e7-6217ee3eaa45` |
| Source | branch `backup/pre-splash-20261111`; database unchanged |

The start-up screen uses the last session's theme (colours, glass, wallpaper) or the default Glass look on a first visit, with a new logo animation. Fixes the start-up snapshot being overwritten by the defaults before preferences loaded. Web only. Released at `3e93951` (Pages deployment `b96e6d11-ebef-46ba-a7af-03eb7177efe2`).

## 2026-11-11 — phone drawer, reply attachment hint

| Layer | Restore point (before this release) |
|---|---|
| Backend (Worker `send-beta-api`) | version `5b680e1c-71f4-41b6-b0f7-784b2c4fb499`, `SOURCE_COMMIT` `697f3ff` |
| Web (Pages `syndo-app`) | deployment `2440ea03-8e9b-452a-9a4f-d74fafd362b0` |
| Source | branch `backup/pre-drawer-20261111`; database unchanged |

Phone drawer: search bar, invite and events buttons under the server name, rounded icons and panel. Reply previews of attachment-only messages say "Click to see attachment" (the backend now sends the original's attachment count with `reply_to`).

Released at `baee2d8` (Worker `SOURCE_COMMIT` → `baee2d8`, Pages deployment `291eac2e-b28e-4153-a1e7-6217ee3eaa45`). This release also carries the other session's work pushed in between: reply preview with avatar and connector, shorter hover toolbar, voice-message player (`c648bd4`, `405ba1c`). Checked live: reply to an attachment-only message returns `attachments: 1`; big uploads, signed reads and ranges still pass.

### Roll back
1. Backend: Workers → `send-beta-api` → Deployments → deploy `5b680e1c` at 100%.
2. Web: Pages → `syndo-app` → Deployments → `2440ea03` → Rollback to this deployment.

## 2026-11-11 — polish pass (Discord-like phone layout, text details, changelog entry)

| Layer | Restore point (before this release) |
|---|---|
| Web (Pages `syndo-app`) | deployment `2975a97d-a008-4f41-a35e-05590f89a3dc` (commit `47f2382`) |
| Backend | unchanged (Worker version `5b680e1c-71f4-41b6-b0f7-784b2c4fb499`) |
| Source | branch `backup/pre-polish-20261111`; database unchanged |

Released: Pages deployment `2440ea03-8e9b-452a-9a4f-d74fafd362b0` (commit `e3f1c21`).

Web only. Phones: back arrow with mention badge, online count under the channel name (tap for members), search + menu only, edge-to-edge chat, one-pill message box, round jump-to-present button. Everywhere: heading sizes, numbered lists, inline "(edited)", shorter date lines, shorter mutual-server list, a second "What's new" entry.

### Roll back
Pages → `syndo-app` → Deployments → `2975a97d` → Rollback to this deployment.

## 2026-11-10 — desktop 0.6.1 (window buttons, push-to-talk and in-app updates work again)

| Layer | Restore point (before this release) |
|---|---|
| Desktop feed | `syndo-desktop/latest-0.6.0.yml` (backup of the feed that pointed at `SEND-Setup-0.6.0.exe`; that installer stays in the bucket) |
| Backend (Worker `send-beta-api`) | version `39bbf579-4b3b-4486-8598-e933772c4919` (download link → 0.6.0) |
| Source | branch `backup/pre-desktop-061-20261110` (at `47f2382`); database unchanged |

0.6.1 is the Tauri build from CI run 42902628130 (commit `47f2382`, 1.7 MB): the shell's commands are granted to the hosted app. Apps on 0.5.0/0.6.0 can't use their update button (it was refused too), so those users install 0.6.1 once from the download link.

Released: feed `latest.yml` → `SEND-Setup-0.6.1.exe` (sha512 checked on the public copy before the feed switched); Worker version `5b680e1c-71f4-41b6-b0f7-784b2c4fb499` sends `/api/downloads/windows` to 0.6.1 (same code and backend otherwise). Uploaded with a one-hour R2 token limited to this bucket, deleted right after.

### Roll back
1. Feed: copy `latest-0.6.0.yml` over `latest.yml` (`text/yaml`, `cache-control: no-cache`). Apps already on 0.6.1 stay on it.
2. Download link: Workers → `send-beta-api` → Deployments → deploy `39bbf579` at 100%.

## 2026-11-10 — menu placement fixes; desktop 0.6.1 built (window buttons)

| Layer | Restore point (before this release) |
|---|---|
| Web (Pages `syndo-app`) | the emotes deployment (commit `697f3ff`); before that `6157394f-5eb8-4578-987e-3580b92e4ad5` |
| Backend | unchanged (Worker version `39bbf579-4b3b-4486-8598-e933772c4919`, `SOURCE_COMMIT` `697f3ff`) |
| Source | branch `backup/pre-menu-fixes-20261110` |

Web: the server menu and the activity menu are placed on screen next to their button (portal + fixed position) instead of inside a parent that clipped or offset them. Desktop 0.6.1 (not published until asked): the shell's own commands are declared in `build.rs` and granted to the hosted app in `capabilities/send-remote.json` (and to runtime-chosen servers in `allow_origin`). Tauri refuses unlisted commands from remote pages, so in 0.5.0–0.6.0 the window buttons, push-to-talk, in-app updates and desktop settings were all refused.

### Roll back
Web: Pages → `syndo-app` → Deployments → roll back to the emotes deployment.

## 2026-11-10 — 7TV and BTTV emotes

| Layer | Restore point (before this release) |
|---|---|
| Backend (Worker `send-beta-api`) | version `30168c15-2803-4e0f-9cd2-34a03c51d726`, `SOURCE_COMMIT` `d1c3bcb` |
| Web (Pages `syndo-app`) | deployment `6157394f-5eb8-4578-987e-3580b92e4ad5` |
| Database | migrations up to `007`; this release adds `008_third_party_emotes.sql` (one column with a default — the old backend ignores it) |
| Source | branch `backup/pre-emotes-20261110` |

Global 7TV and BTTV sets everywhere; a server can turn them off or link a channel's set (7TV profile or set link, or a Twitch user ID) under Server settings → 7TV and BTTV. Typed as `:name:` or picked from the message box's emoji menu; messages store `<7tv:name:id>` / `<bttv:name:id>`. Images are fetched once by the backend, cached in R2 under `emotes/`, and served from `/api/emotes/img/…`.

### Roll back
1. Backend: Workers → `send-beta-api` → Deployments → deploy `30168c15` at 100%.
2. Web: Pages → `syndo-app` → Deployments → `6157394f` → Rollback to this deployment.
3. Database: nothing needed (the column is unused by the old code).

## 2026-11-10 — desktop 0.6.0 (game detection: "Playing …" on your profile)

| Layer | Restore point (before this release) |
|---|---|
| Desktop feed | `syndo-desktop/latest-0.5.0.yml` (backup of the feed that pointed at `SEND-Setup-0.5.0.exe`; that installer stays in the bucket) |
| Backend (Worker `send-beta-api`) | version `c2d5b728-2d6a-46aa-a0b7-2f6038d1ac6d` (download link → 0.5.0) |
| Source | branch `backup/pre-desktop-060-20261110` (at `6d472bb`); database unchanged |

0.6.0 is the Tauri build from CI run 42898982168 (commit `6d472bb`, 1.7 MB). It adds game detection (known games from the process list, shown as "Playing …", opt-out in settings).

Released: feed `latest.yml` → `SEND-Setup-0.6.0.exe` (sha512 checked on the public copy before the feed switched); Worker version `30168c15-2803-4e0f-9cd2-34a03c51d726` sends `/api/downloads/windows` to 0.6.0 (same code and backend otherwise). Uploaded with a one-hour R2 token limited to this bucket, deleted right after.

### Roll back
1. Feed: copy `latest-0.5.0.yml` over `latest.yml` (`text/yaml`, `cache-control: no-cache`). Apps already on 0.6.0 stay on it.
2. Download link: Workers → `send-beta-api` → Deployments → deploy `c2d5b728` at 100%.

## 2026-11-10 — big files read straight from R2; abandoned uploads cleaned up

| Layer | Restore point (before this release) |
|---|---|
| Backend (Worker `send-beta-api`) | version `99d6d618-06ad-4069-9b86-565cfaa1b63d`, `SOURCE_COMMIT` `9276db8` |
| Web | unchanged |
| Storage | R2 `syndo-beta-uploads` lifecycle had only the default 7-day multipart abort rule |
| Source | branch `backup/pre-direct-reads-20261110`; database unchanged |

Files of 8 MB or more: after the permission check the backend redirects to `/api/files/read` (signed for one key and its response headers, 1 hour); the Worker serves it from R2 with ranges. Big uploads now create their attachment row when the ticket is issued (empty filename = unfinished, can't be attached), so the nightly cleanup of unattached files also removes abandoned big uploads. New R2 lifecycle rule: unfinished multipart uploads under `att/` are aborted after 1 day.

Released: Worker version `c2d5b728-2d6a-46aa-a0b7-2f6038d1ac6d` (`SOURCE_COMMIT` `d1c3bcb`) and the lifecycle rule. Checked on production with a throwaway account (deleted afterwards): 40 MB upload in two pieces, download redirected to the signed R2 link, a range request returned 206, a tampered link 404, a small file still served directly, and an unfinished upload couldn't be attached. A sweep of `att/` in R2 found only files that belong to existing attachments.

### Roll back
1. Backend: Workers → `send-beta-api` → Deployments → deploy `99d6d618` at 100%.
2. Lifecycle (optional): R2 → `syndo-beta-uploads` → Settings → Object lifecycle rules → delete "Abort unfinished attachment uploads after 1 day".

## 2026-11-10 — big uploads go straight to storage in pieces (up to 500 MB)

| Layer | Restore point (before this release) |
|---|---|
| Backend (Worker `send-beta-api`) | version `fc79e6d2-5146-4c81-b30a-747f23899755`, `SOURCE_COMMIT` `d967a3b` |
| Web (Pages `syndo-app`) | deployment `ebf2a5e9-fb4b-4cb3-be36-eb0361f4d405` |
| Source | branch `backup/pre-large-uploads-20261110`; database unchanged |

Files over 20 MB: the backend signs a ticket (storage key + exact size + 6 h expiry, HMAC with the existing storage token); the browser sends 32 MB pieces to `/api/uploads/large/*`, which the Worker writes into R2 as a multipart upload; the backend then checks the stored size and the file type and attaches it. Small files use the old single upload.

Released: Worker version `99d6d618-06ad-4069-9b86-565cfaa1b63d` (`SOURCE_COMMIT` `9276db8`), Pages deployment `6157394f-5eb8-4578-987e-3580b92e4ad5`. Checked on production with a throwaway account (deleted afterwards): a 40 MB file went up in two pieces, attached, and downloaded back intact.

### Roll back
1. Backend: Workers → `send-beta-api` → Deployments → deploy `fc79e6d2` at 100%.
2. Web: Pages → `syndo-app` → Deployments → `ebf2a5e9` → Rollback to this deployment.

## 2026-11-10 — call screen: grouped controls, device menus, "…" menu, chat beside the call

| Layer | Restore point (before this release) |
|---|---|
| Web (Pages `syndo-app`) | deployment `4d241b0b-98dd-4746-996e-d7921926b533` |
| Backend | unchanged (Worker version `fc79e6d2`, `SOURCE_COMMIT` `d967a3b`) |
| Source | branch `backup/pre-call-ui-20261110`; database unchanged |

### Roll back
Pages → `syndo-app` → Deployments → `4d241b0b` → Rollback to this deployment.

## 2026-11-10 — major update (threads, forums, stages, events, AutoMod, bots, boosts, passkeys, push, 11 languages)

| Layer | Restore point (before this release) |
|---|---|
| Backend (Worker `send-beta-api`) | version `57def25c-567a-4d33-aa65-3275f2a93d11`, `SOURCE_COMMIT` `77745ff` |
| Web (Pages `syndo-app`) | deployment `11a8467b-a7e6-4892-8ba0-293960b631e0` |
| Source | branch `backup/pre-major-update-20261110` (at `b430649`) |
| Database | migrations up to `006_channel_emoji.sql`; this release adds `007_major_update.sql` (only new tables and columns with defaults — the old backend runs fine on the new schema) |

Accounts `makz` and `makztest` were marked `staff` (free boost grants and codes).

Released: database migration `007_major_update.sql` (25 new tables, grants checked); Worker version `fc79e6d2-5146-4c81-b30a-747f23899755` with `SOURCE_COMMIT` `d967a3b` (it also passes optional secrets — push keys, `SEND_SECRET`, Stripe, GIFs, connections — to the backend once they exist); Pages deployment `4d241b0b-98dd-4746-996e-d7921926b533`. Push keys and `SEND_SECRET` aren't set yet: push is hidden until they are, and link-preview image URLs change when the backend restarts.

### Roll back
1. Backend: Workers → `send-beta-api` → Deployments → deploy `57def25c` at 100% (its `SOURCE_COMMIT` brings the container back to `77745ff`).
2. Web: Pages → `syndo-app` → Deployments → `11a8467b` → Rollback to this deployment.
3. Source: reset `claude/charming-meitner-a8exoe` to `backup/pre-major-update-20261110`.
4. Database: no action needed — leave 007 in place. To remove it anyway, drop the 25 tables it creates and the added columns (see the migration file), then delete its row from `schema_migrations`.

## 2026-11-06 — desktop 0.5.0 (lightweight Tauri shell replaces Electron)

| Layer | Restore point (before this release) |
|---|---|
| Desktop feed | `syndo-desktop/latest-0.4.4.yml` (backup of the feed that pointed at the Electron `SEND-Setup-0.4.4.exe`; that installer stays in the bucket) |
| Backend (Worker `send-beta-api`) | version `88f5c036-89e2-4c32-b701-21ebe85c7282`, `SOURCE_COMMIT` `77745ff` |
| Web (Pages `syndo-app`) | deployment `11a8467b-a7e6-4892-8ba0-293960b631e0` (unchanged by this release) |
| Source | branch `backup/pre-desktop-050-20261106` (at `a4c6acb`); database unchanged |

0.5.0 is the Tauri build from `syndo/desktop-tauri` (CI run 42292101169, 1.7 MB). Electron 0.4.x apps update to it from the same feed; its installer removes the Electron copy (user data kept) and starts SEND again. Users sign in once more.

Released: feed `latest.yml` → `SEND-Setup-0.5.0.exe` (sha512 checked on the public copy); Worker version `57def25c-567a-4d33-aa65-3275f2a93d11` sends `/api/downloads/windows` to 0.5.0 (same code otherwise). Uploaded with a one-hour R2 token limited to this bucket, deleted right after.

### Roll back
1. Feed: copy `latest-0.4.4.yml` over `latest.yml` (`text/yaml`, `cache-control: no-cache`). Apps already on 0.5.0 stay on it; to move them back, they reinstall from `SEND-Setup-0.4.4.exe` (a future Electron build would need a version above 0.5.0 to be offered).
2. Download link: Workers → `send-beta-api` → Deployments → deploy `88f5c036` at 100%.

## 2026-11-06 — desktop 0.4.4 (call names, screen-share audio, direct calls)

| Layer | Restore point (before this release) |
|---|---|
| Desktop feed | `syndo-desktop/latest-0.4.3.yml` (backup of the feed that pointed at `SEND-Setup-0.4.3.exe`; the 0.4.3 installer stays in the bucket) |
| Backend (Worker `send-beta-api`) | version `675d3e7c-6698-4f71-b408-b90725a2087d`, `SOURCE_COMMIT` `77745ff` |
| Web (Pages `syndo-app`) | deployment `11a8467b-a7e6-4892-8ba0-293960b631e0` (unchanged by this release) |
| Source | branch `backup/pre-desktop-044-20261106` (at `77745ff`); database unchanged |

Released: feed `latest.yml` → `SEND-Setup-0.4.4.exe` (CI run 42176696005, commit `7f7d630`, sha512 checked on the public copy); Worker version `88f5c036-89e2-4c32-b701-21ebe85c7282` sends `/api/downloads/windows` to 0.4.4 (same code otherwise). Uploaded with a one-hour R2 token limited to this bucket, deleted right after.

### Roll back
1. Feed: copy `latest-0.4.3.yml` over `latest.yml` (`text/yaml`, `cache-control: no-cache`). Apps already on 0.4.4 stay on it.
2. Download link: Workers → `send-beta-api` → Deployments → deploy `675d3e7c` at 100%.

## 2026-11-06 — names/pictures in calls, screen-share audio

| Layer | Restore point (before) |
|---|---|
| Source | branch `backup/pre-call-names-20261106` |
| Backend (Worker `send-beta-api`) | version `d9d4573d-8d6d-42aa-bb5a-eb1ff412c9cc`, `SOURCE_COMMIT` `f00c5a8` |
| Web (Pages `syndo-app`) | deployment `64c591fc-dbc6-4437-99ce-9744568a245e` |
| Database | unchanged |

Roll back: backend → deploy `d9d4573d` at 100% (the backend object resets itself onto it); web → rollback to `64c591fc`.

## 2026-11-06 — direct (peer-to-peer) calls, like SK Factory

| Layer | Restore point (before) |
|---|---|
| Source | branch `backup/pre-direct-calls-20261106` |
| Backend (Worker `send-beta-api`) | version `e16f5e16-d581-4de0-a473-1e9d79b50c22`, `SOURCE_COMMIT` `5b5fad5` |
| Web (Pages `syndo-app`) | deployment `ee3160bb-a035-4c40-8263-5ee30587b3ce` |
| Database | unchanged |

Calls now connect people directly (WebRTC mesh, signalled over the gateway `call_signal` op, Cloudflare TURN relay when needed). The Cloudflare SFU path is still there: setting `SEND_VOICE_MODE=sfu` on the backend switches back without a web change.
Roll back: backend → deploy `e16f5e16` at 100% (then call any `/api/…` route); web → rollback to `ee3160bb`.
Backend object renamed `syndo-beta-weur-v3` → `syndo-beta-weur-v4`: a Durable Object with a live container kept running the old code after deploys (so new commits never took effect). The Worker now also restarts the container whenever the pinned commit differs. Rolling back to `e16f5e16` uses the v3 object again.
Then renamed again to `syndo-beta-weur-v5` with a self-reset: the Worker sends the current commit (`x-send-commit`) and an object running an older deploy calls `ctx.abort()`, restarting on the new code/settings/secrets (apps reconnect in seconds). From now on a normal deploy is enough.
TURN: a dedicated Cloudflare TURN key `send-beta-calls` (uid `46fb7785…`) was created and saved as the `TURN_KEY_ID` / `TURN_KEY_TOKEN` Worker secrets (the previous ones didn't work).

## 2026-11-06 — call audio fix, DM call view, phone call cards, themed message box (web only)

Website only (no backend or database change). Source backup: branch `backup/pre-call-audio-20261106`.
Roll back: Pages → `syndo-app` → Deployments → `40dfdde7-88a7-47d0-844d-11fa413a9c4f` → *Rollback to this deployment*.

## 2026-11-06 — attach sheet, in-app camera, message box like Discord (web only)

Website only (no backend or database change). Source backup: branch `backup/pre-attach-sheet-20261106`.
Roll back: Pages → `syndo-app` → Deployments → `72d4ff17-0d57-4dee-b093-73d3ec4421d1` → *Rollback to this deployment*.

## 2026-11-05 — "System" settings, white scrollbars, phone banners, iPhone install (web only)

Website only (no backend or database change). Source backup: branch `backup/pre-system-ios-20261105`.
Roll back: Pages → `syndo-app` → Deployments → `d2fb1a90-bd25-44cf-81ea-6eaba6fdf052` → *Rollback to this deployment*.

## 2026-11-05 — channel emoji icons

| Layer | Restore point (before) |
|---|---|
| Source | branch `backup/pre-channel-emoji-20261105` |
| Backend (Worker `send-beta-api`) | version `e04307b4-0c5c-41bb-a340-d344874caf80`, `SOURCE_COMMIT` `dcbfdef` |
| Web (Pages `syndo-app`) | deployment `6f7293a7-be14-40f8-8271-95705dde99c6` |
| Database | migration `006_channel_emoji.sql` (additive: column `channels.icon_emoji`). To remove: `alter table send.channels drop column icon_emoji; delete from send.schema_migrations where name = '006_channel_emoji.sql';` |

Roll back: backend → deploy `e04307b4` at 100% (then call any `/api/…` route); web → rollback to `6f7293a7`.

## 2026-11-05 — category banner sizing (web only)

Web-only (CSS): category banners match the channel-row width, 28 px tall, "+" over the banner. Backend and database unchanged.
Roll back: Pages → `syndo-app` → Deployments → `47490bc7-8001-4bdb-bb96-bc9df518bc69` → *Rollback to this deployment*.

## 2026-11-05 — stickers, NEW messages line, category banner sizes

| Layer | Restore point (before) |
|---|---|
| Source | branch `backup/pre-stickers-20261105` → `ed64fa5` |
| Backend (Worker `send-beta-api`) | version `c7b3bca7-9828-4210-8e5a-59a6f8b81c76`, `SOURCE_COMMIT` `ed64fa5` |
| Web (Pages `syndo-app`) | deployment `e93b6b19-c203-46fb-a3c3-e5502117c63c` |
| Database (Supabase `syndo-beta`) | migration `005_stickers.sql` applied (additive: table `guild_stickers`, column `messages.sticker_id`). Older code ignores both. To remove: `alter table syndo.messages drop column sticker_id; drop table send.guild_stickers; delete from send.schema_migrations where name = '005_stickers.sql';` |

### Roll back
1. Backend: Workers → `send-beta-api` → Deployments → `c7b3bca7` at 100%, then call any `/api/…` route.
2. Web: Pages → `syndo-app` → Deployments → `e93b6b19` → *Rollback to this deployment*.

## 2026-11-05 — expressions live (emoji, soundboard, category banners) + plain DMs

| Layer | Restore point (before) |
|---|---|
| Source | branch `backup/pre-expressions-plain-dms-20261105` |
| Backend (Worker `send-beta-api`) | version `52515a3a-4d09-4040-8da1-22f202aff1b8`, `SOURCE_COMMIT` `e4c68d7` |
| Web (Pages `syndo-app`) | deployment `157f2b15-eb4a-483b-b58d-c6bfcd31e48c` |
| Database (Supabase `syndo-beta`) | migration `004_expressions.sql` applied (additive: tables `guild_emojis`, `guild_sounds`, column `channels.banner_key`). Older code ignores them, so a backend rollback needs no database change. To remove them: `drop table send.guild_emojis, send.guild_sounds; alter table send.channels drop column banner_key; delete from send.schema_migrations where name = '004_expressions.sql';` |

DMs: the server no longer requires end-to-end encryption (`SEND_REQUIRE_DM_E2EE` = "0"); clients send DMs as normal messages. Older encrypted messages decrypt where a device still has its key, otherwise show "Older encrypted message". Re-enable the old mode by setting it back to "1" (and rolling back the web app).

### Roll back
1. Backend: Workers → `send-beta-api` → Deployments → `52515a3a` at 100%, then call any `/api/…` route.
2. Web: Pages → `syndo-app` → Deployments → `157f2b15` → *Rollback to this deployment*.

## 2026-11-05 — desktop 0.4.3 (minimum window 940×560)

| Layer | Restore point (before this release) |
|---|---|
| Desktop feed | `syndo-desktop/latest-0.4.2.yml` (backup of the feed that pointed at `SEND-Setup-0.4.2.exe`; the 0.4.2 installer is still in the bucket) |
| Backend (Worker `send-beta-api`) | version `b672b19c-6a0d-4c35-9d70-eafdc2fd3f07`, `SOURCE_COMMIT` `e4c68d7` (unchanged by this release) |
| Web (Pages `syndo-app`) | deployment `157f2b15-eb4a-483b-b58d-c6bfcd31e48c` (unchanged by this release) |
| Source | branch `claude/charming-meitner-a8exoe` at `645e42c`; database unchanged |

Released: feed `latest.yml` → `SEND-Setup-0.4.3.exe` (CI run 42105536340, sha512 checked on the public copy); Worker version `52515a3a-4d09-4040-8da1-22f202aff1b8` sends `/api/downloads/windows` to 0.4.3 (same code otherwise, no container restart). Uploaded with a one-hour R2 token limited to this bucket, deleted right after.

### Roll back
1. Feed: copy `latest-0.4.2.yml` over `latest.yml` (`text/yaml`, `cache-control: no-cache`). Apps already on 0.4.3 stay on it.
2. Download link: Workers → `send-beta-api` → Deployments → deploy `b672b19c` at 100%.

## 2026-11-05 — desktop 0.4.2 (SEND updater window, one-click installer)

Feed `latest.yml` → `SEND-Setup-0.4.2.exe` (CI run 42069023171, commit `a800c30`, sha512 checked on the public copy). Previous feed saved as `latest-0.4.1.yml`. Worker version `f731760b-d71b-4f79-aecf-4a02a204c016` links `/api/downloads/windows` to 0.4.2.
Roll back the feed: copy `latest-0.4.1.yml` over `latest.yml` (`text/yaml`, `no-cache`).

## 2026-11-05 — desktop 0.4.1 (manual updates, green title-bar button)

| What | Where |
|---|---|
| Feed | `syndo-desktop/latest.yml` → `SEND-Setup-0.4.1.exe` (+ `.blockmap`), from CI run 42060472562, commit `fd1002b`; sha512 checked against the public copy |
| Previous feed | `syndo-desktop/latest-0.4.0.yml` (backup copy) — `SEND-Setup-0.4.0.exe` is still in the bucket |
| Download link | Worker version `19ac59e6-630d-49dd-ad52-b24d3a974c5c` sends `/api/downloads/windows` to 0.4.1 |

Roll back the feed: copy `latest-0.4.0.yml` over `latest.yml` (content-type `text/yaml`, `cache-control: no-cache`). Apps that already installed 0.4.1 stay on it.
Uploaded with a one-hour R2 token limited to this bucket, deleted right after.

## 2026-11-05 — before instant voice join/leave

| Layer | Restore point |
|---|---|
| Source | branch `backup/pre-voice-instant-20261105` → commit `d8355f4` (last commit before the voice change) |
| Backend (Worker `send-beta-api`) | version `9d3cea92-a17f-42ea-ae3c-5df2abf71f68`, `SOURCE_COMMIT` `71ab841b5413d0e1a0bf8d867addf123d53577fe` |
| Web (Pages `syndo-app`) | deployment `de04c4d4-04ad-4be2-a85c-9fccd7d816cd` (direct upload, commit `975a7ad`) |
| Database | no schema change in this update; nothing to restore (the 2026-11-04 copy `syndo_backup_20261104` still exists) |

Deployed 2026-11-05: backend version `728a39d9-1bf8-4007-9e4b-8ae49a08a249` (same Worker code, `SOURCE_COMMIT` `d42a8cc`), web deployment `f84a7e76-3d15-4def-abdc-8fe3aadf5e87` (Git build of `a21f1bf`). Server tests passed in CI against real PostgreSQL (run 42045959617).
The web update also ships the two commits that were pushed but not yet live: `a62cefd` (participant/stream actions) and `d8355f4` (quiet DM encryption).

Note: Git-triggered Pages builds can sit at "queued" indefinitely. Retrying the newest one (Deployments → … → *Retry deployment*, or `POST …/deployments/<id>/retry`) starts it.

### How to roll back

1. **Backend**: Workers → `send-beta-api` → Deployments → deploy version `9d3cea92` at 100%, then call any `/api/…` route once (the container restarts on the old source within ~60 s).
2. **Web**: Pages → `syndo-app` → Deployments → `de04c4d4` → *Rollback to this deployment*.

### 2026-11-05 (later) — faster backend cold start

1. Backend version `528ea7b3-a2ad-494f-851f-79c0639dc081`: the container extracts only `syndo/server` + `syndo/shared` and installs only their production packages. Restart ~25 s (was ~60–70 s).
2. Backend version `d98de0c9-d037-4ad3-8b59-6f02ea01847c` (and later, same code): **runtime cache**. After a fresh install the container saves the unpacked server + `node_modules` (~12 MB) to the private uploads bucket as `_runtime/<SOURCE_COMMIT>.tgz`; later cold starts for that commit download and unpack it instead of GitHub + npm. Any cache problem falls back to the normal install. Measured: cached cold start **8.2 s**, fresh install 25–29 s. Live Worker pins `SOURCE_COMMIT` `d5dbd85`. Old `_runtime/*.tgz` objects can be deleted at any time (they are only a speed-up).

Roll back: deploy version `728a39d9-1bf8-4007-9e4b-8ae49a08a249` at 100% (voice update, original startup), then call any `/api/…` route.

## 2026-11-04 — before Discord-parity work

| Layer | Restore point |
|---|---|
| Source | branch `backup/send-restore-20261104` → commit `19cf9a9` |
| Backend (Worker `send-beta-api`) | version `3d7456ee-0503-4f22-a715-7f6b92022245`, `SOURCE_COMMIT` `44e11d9cad56c1e132d9d5f61c006c32881e6c7e` |
| Web (Pages `syndo-app`) | deployment `af23079d-010a-47e7-8511-e40d4ebdc5c2` (commit `44e11d9`) |
| Database (Supabase `syndo-beta`) | schema `syndo_backup_20261104` — a full copy of every `syndo` table (30 tables; 24 users, 35 messages) |
| Uploads (R2 `syndo-beta-uploads`) | not copied; no code path deletes objects, so existing files are untouched |

### How to roll back

1. **Web**: Cloudflare dashboard → Pages → `syndo-app` → Deployments → `af23079d` → *Rollback to this deployment*.
2. **Backend**: Workers → `send-beta-api` → Deployments → deploy version `3d7456ee` at 100%.
   The container restarts on the next request (10–60 s of "starting").
3. **Database** (only if data was damaged): restore a table, e.g.
   `begin; truncate syndo.messages; insert into syndo.messages select * from syndo_backup_20261104.messages; commit;`
   Do this table by table, and only for tables a later migration changed. New migrations are additive,
   so a backend rollback normally needs no database restore.

## 2026-11-23: phone call grid (web)

- Deployed: web Pages 24c453d6 from commit 0285f35 (phone call grid, names on video tiles). It also takes the 0.8.6 web changes live (watch-only streaming, H.264, sound line).
- Before: Pages aee82b83 at 6dd7526. Branch backup: backup/pre-call-grid-20261121.
- Roll back: Cloudflare Pages, syndo-app, deployment aee82b83, "Rollback to this deployment".

## 2026-11-26: stream lag fix (web)

- Deployed: web Pages 17a9ec4a from commit 0e0e1e4 (screen share in its own sync group in direct calls, screen degradation preference).
- Before: Pages 24c453d6 at 0285f35. Branch backup: backup/pre-stream-lag-20261126.
- Roll back: Cloudflare Pages, syndo-app, deployment 24c453d6, "Rollback to this deployment".

## 2026-11-26: monthly spending cap for calls (backend + web)

- Backend (Worker `send-beta-api`): version `dab33235-62c9-4faf-8940-851aa552438b`, `SOURCE_COMMIT` `b6283466f749ce924e7e5627876e39816800157c`. New bindings: `SEND_CF_ACCOUNT_ID`, `SEND_MEDIA_BUDGET_USD=5`, secret `SEND_CF_ANALYTICS_TOKEN` (account API token `da257cf1...`, "SEND media budget (analytics read)", Account Analytics Read only). The bundled `OPTIONAL_ENV` list gained those three names.
- Web: Pages `d3bbf65f` from `b628346` (rejoins a call when the server moves it off the call server).
- Before: Worker version `e8172900-779a-476a-909b-022c56e6d00a` (`SOURCE_COMMIT` `a60d611`), Pages `17a9ec4a`. Branch backup: `backup/pre-media-budget-20261126`.
- Roll back: Workers, send-beta-api, Deployments, deploy version `e8172900`; Pages, syndo-app, rollback to `17a9ec4a`. Delete the analytics token if the cap is dropped for good.
- Check: `GET /api/health/latency` shows `media_budget.level` (ok / soft / hard). Change the budget with the `SEND_MEDIA_BUDGET_USD` variable.
