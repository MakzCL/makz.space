---
version: 1
slug: "src"
primary_target: "src"
related_targets: []
---

# QUASAR desktop app (all screens)

Scope: the whole app UI (Rig, Device, Studio, Effects, Macros, Profiles, Links, Settings) and its shell. Visitor mode: Operate.

Audience and job: mixed-brand PC enthusiasts making quick tray visits to change a profile, colour, brightness or macro; occasional longer sessions on a device or a Studio scene. Constraints: lightweight (no heavy UI kits), live lighting stays visible, no neon or angular gamer chrome, honest hardware state.

Chosen direction: Silkscreen (user's choice from the direction round, presented as Impeccable's pick).

## Direction contract

THESIS: QUASAR is the board your hardware sits on: every screen reads like a well-laid-out PCB, quiet matte mask with crisp white silkscreen labels, and the only saturated colour is your own light on the LED pads. It refuses the category default of neon-glow panels on near-black with an accent gradient.

OWN-WORLD: Matte black solder-mask ground with a lifted mask tone for the shell rail; warm off-white silkscreen for labels and outlines; brass/ENIG gold reserved for selection, focus and the primary action; copper traces as faint hairline dividers; state colours only where they mean something (orange needs attention, red failed). Labels set in a condensed industrial sans in caps with part designators (U1, J_ARGB1, D1-D120); body in a workhorse sans; measurements in mono. Square-ish 4px corners, 1px outlines, no glow, no gradients on chrome.

STORY: Open from the tray, see every device as a labelled footprint with its real LEDs lit, change profile or brightness in one action, jump into a device when something needs setting, close.

FIRST VIEWPORT: Left rail (lifted mask) with the QUASAR mark and text-labelled nav; slim top strip with location, live fps and window controls. Rig: a header row with the page title, Apply and Rescan; under it a wide live-output panel (the lighting canvas) beside a column holding profile switcher and a brightness control; below, the board: a grid of device footprints, each with designator, name, vendor, status and a strip of lit LED pads.

FORM: Silkscreen, position 1 on the grounded list (my top-ranked; the roll assigned position 4, Review Bench; the user chose the pick). seed:734fcd10aca37f04. Signature move: LED pads, every device's real live colours drawn as solder pads along its footprint edge, used in Rig, Device and Studio. Raises kept from the round: disconnected devices stay on the board as dimmed footprints with the reason (from the ticket wallet); each colour has one reserved job (from the orienteering map); hairlines drawn at one device pixel (from the centre-rail page). Motion grammar: transitions.dev tokens, 150-250 ms, smooth-out easing, state changes only.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
