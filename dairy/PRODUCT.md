# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

(Installable PWA; the same files are wrapped by Capacitor into an Android APK in `android-app/`. The wrapper does not make the design language native Android.)

## Users

Dairy farmers and the people who work on their farms: an owner (admin) plus workers who record events. Built for one farm per phone, and intended for other farms too, not only the author's own. They use it on their own phones in the barn, milking parlour and field: wet or gloved hands, bright sun or dim sheds, often with no signal. Polish and English speakers (Polish is a first-class language, not an afterthought).

## Product Purpose

Keep a dairy herd's records on the phone, at the moment something happens: breeding (insemination first), pregnancy checks, calving, bulls, milk from milking to payment, milk quality, herd health and medicine withdrawals. Success: a worker can record an insemination in seconds in the barn, and the owner can see at a glance what needs attention today (checks due, calvings, dry-offs, withheld milk).

## Positioning

Works fully offline on one phone, with no account or subscription needed to start. Live sync between the farm's phones is optional and built on an outbox. Breeding-first: everything begins with "find the cow by code, record what happened".

## Operating Context

- Cows identified by ear-tag codes (e.g. `0042`, `IE 123456 0007`); finding a cow by code is the main entry point.
- Farm time zone governs all day counts (days since insemination, check due, calving range).
- Milk: daily totals from one source (sessions, herd total or cow yields); collections are sales; buyer statements and payments.
- Treatments start withdrawal periods; milk is withheld while any is running.
- Farm chat, voice calls between farm phones, animal photos.
- Backups to file; CSV reports for spreadsheets.

## Capabilities and Constraints

- No build step, no dependencies: plain HTML, CSS and JS modules, IndexedDB, service worker. Must stay that way.
- Every UI string goes through `t()` with a Polish translation in `js/pl.js`; `tests/i18n-check.mjs` enforces it. Polish strings run ~30% longer.
- Must work at 360px phone width with large tap targets (gloves), in light and dark themes.
- Android package `space.makz.dairyherd` and internal "dairy-herd" names stay unchanged for update/backup compatibility.
- Records live on the device; nothing is shown before login (PIN/password).

## Brand Commitments

- Name: **Mleczna Droga** (Polish for "Milky Way"; formerly "Dairy Herd").
- Logo: provided by the owner on 2026-11-29 (`icons/logo.svg`): a bold flat cow head in very dark green (#0A1E10) on cream (#F5F0E4), whose face holds a checklist — an amber (#FBB456) check mark and two list rows. The logo is binding; the app's look follows it.

## Evidence on Hand

- Sample herd data (`js/sample.js`) for demos and screenshots, marked "Sample".
- No testimonials, customer farms, metrics or press exist; never invent them.

## Product Principles

1. The barn comes first: one hand, gloves, glare, no signal. Big targets, high contrast, saved on tap.
2. Show what needs doing today before anything else.
3. Never lose a record: offline-first, outbox, backups.
4. Plain words a farmer uses, in Polish and English.
5. Honest counts: every number says where it comes from.

## Accessibility & Inclusion

Text contrast at least 4.5:1 in light and dark; tap targets at least 48px (current 52px); respects reduced motion; usable with large system font sizes.
