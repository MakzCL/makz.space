# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

(A Tauri 2 desktop app for Windows, macOS and Linux whose UI is a React web view; the same UI runs as an in-browser demo on quasar.makz.space/demo. Custom title bar, frameless window, tray icon.)

## Users

PC enthusiasts whose rig mixes brands (for example an ASUS motherboard with ARGB fans, a Sapphire graphics card, Corsair RAM, Attack Shark mouse and keyboard, an NZXT cooler) and who want one app instead of a vendor app per brand.

## Product Purpose

QUASAR controls RGB lighting and peripheral settings across brands from one place: lighting effects that span every device, per-device settings (DPI, polling, key bindings), macros bound to shortcuts, and profiles that switch automatically when a game starts. Success: the user sets things up once, the lights do what they expect, and they rarely need to open the app again.

## Positioning

Cross-brand by design: drives hardware through a bundled OpenRGB service plus native Razer, Logitech and Attack Shark drivers, in a lightweight Rust core rather than a heavy vendor suite.

## Operating Context

Lives in the system tray and starts with the PC. Visits are short: open it to change a profile, colour, brightness or macro, then close it. Occasional longer sessions happen when a new device is added (Device page) or a scene is built (Studio). Other vendor RGB apps must be closed because only one program can drive the LEDs at a time.

## Capabilities and Constraints

- Sections: Rig (devices and live output), Device (per-device lighting, performance, keys), Studio (layered effects on a desk canvas with device placement), Effects library, Macros, Profiles (auto-switch by app), Links/Integrations (OpenRGB, audio, screen, game state), Settings (startup, updates, diagnostics).
- The live lighting frame (128×80 canvas) streams to the UI at up to 60 fps.
- Must stay lightweight: no heavy UI frameworks, fast startup, low CPU while running in the background.
- Hardware without a supported protocol (e.g. some Attack Shark keyboards, NZXT Kraken 2023 standard) cannot be lit; the UI must say so honestly.

## Brand Commitments

- Name: QUASAR (existing logo mark and wordmark in public/mark.svg and public/wordmark.svg).
- The user's live lighting stays visible in the interface; it is part of the identity.
- Must not look like typical RGB/gamer software: no neon glow edges, no angular "gamer" chrome.

## Evidence on Hand

- Real effect library, device art (src/components/art.ts) and live preview canvas.
- Demo engine with synthetic devices for the website demo (labelled Demo).
- No testimonials, user counts or benchmarks exist; none may be invented.

## Product Principles

1. Quick in, quick out: the common changes (profile, colour, brightness) take one or two actions.
2. Show the real thing: live lighting and real device state, never decorative stand-ins.
3. Honest about hardware: say clearly what is detected, what failed, and why.
4. Light on the machine: the app idles in the background without costing frames.
