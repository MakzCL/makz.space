---
name: QUASAR
description: Cross-brand RGB and peripheral control, laid out like a printed circuit board.
colors:
  mask: "#0c0d0c"
  mask-2: "#121413"
  mask-3: "#171918"
  mask-4: "#1e2120"
  silk: "#ece8dc"
  silk-2: "#b3afa3"
  silk-3: "#8c897f"
  line: "rgba(236, 232, 220, 0.09)"
  line-2: "rgba(236, 232, 220, 0.16)"
  line-3: "rgba(236, 232, 220, 0.28)"
  gold: "#d4b06a"
  gold-2: "#e6c88a"
  gold-ink: "#1b1508"
  gold-soft: "rgba(212, 176, 106, 0.12)"
  gold-line: "rgba(212, 176, 106, 0.45)"
  pad-dark: "#5b4a2c"
  art-body: "#262a28"
  copper: "rgba(190, 120, 64, 0.32)"
  ok: "#7bd88f"
  warn: "#ff9a4d"
  bad: "#f2555a"
typography:
  display:
    fontFamily: "Barlow Semi Condensed, Inter Variable, sans-serif"
    fontSize: "30px"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "0.01em"
  headline:
    fontFamily: "Barlow Semi Condensed, Inter Variable, sans-serif"
    fontSize: "19px"
    fontWeight: 600
    letterSpacing: "0.04em"
  title:
    fontFamily: "Barlow Semi Condensed, Inter Variable, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    letterSpacing: "0.1em"
  body:
    fontFamily: "Inter Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "\"cv11\", \"ss03\""
  label:
    fontFamily: "Barlow Semi Condensed, Inter Variable, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.08em"
  mono:
    fontFamily: "JetBrains Mono Variable, ui-monospace, monospace"
    fontSize: "11.5px"
    fontWeight: 500
  numeral:
    fontFamily: "Barlow Semi Condensed, Inter Variable, sans-serif"
    fontSize: "34px"
    fontWeight: 600
    lineHeight: 1
rounded:
  pad: "2px"
  xs: "3px"
  r: "4px"
  r-lg: "6px"
spacing:
  xs: "6px"
  sm: "10px"
  md: "14px"
  lg: "16px"
  xl: "20px"
  page-x: "36px"
  page-top: "28px"
components:
  button:
    backgroundColor: "{colors.mask-3}"
    textColor: "{colors.silk}"
    rounded: "{rounded.r}"
    padding: "0 14px"
    height: "34px"
  button-hover:
    backgroundColor: "{colors.mask-4}"
  button-primary:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.gold-ink}"
    rounded: "{rounded.r}"
    padding: "0 14px"
    height: "34px"
  button-primary-hover:
    backgroundColor: "{colors.gold-2}"
  button-ghost:
    textColor: "{colors.silk-2}"
    rounded: "{rounded.r}"
    padding: "0 14px"
    height: "34px"
  button-sm:
    rounded: "{rounded.r}"
    padding: "0 10px"
    height: "28px"
  input:
    backgroundColor: "{colors.mask}"
    textColor: "{colors.silk}"
    rounded: "{rounded.r}"
    padding: "0 11px"
    height: "34px"
  card:
    backgroundColor: "{colors.mask-3}"
    rounded: "{rounded.r-lg}"
    padding: "20px"
  nav-item:
    textColor: "{colors.silk-2}"
    rounded: "{rounded.r}"
    padding: "0 10px"
    height: "32px"
  nav-item-active:
    backgroundColor: "{colors.mask-4}"
    textColor: "{colors.silk}"
  chip-profile:
    backgroundColor: "{colors.mask}"
    textColor: "{colors.silk-2}"
    rounded: "{rounded.r}"
    padding: "0 11px 0 9px"
    height: "30px"
  chip-profile-active:
    backgroundColor: "{colors.gold-soft}"
    textColor: "{colors.silk}"
  badge:
    textColor: "{colors.silk-2}"
    typography: "{typography.label}"
    rounded: "{rounded.xs}"
    padding: "0 7px"
    height: "20px"
  designator:
    textColor: "{colors.silk-2}"
    typography: "{typography.label}"
---

# Design System: QUASAR

## Overview

**Creative North Star: "The Silkscreen Board"**

QUASAR is the board your hardware sits on. Every screen reads like a well-laid-out PCB: a quiet matte solder mask, crisp warm-white silkscreen for labels and outlines, brass pads for whatever is selected, and faint copper traces dividing the regions. The only saturated colour anywhere is the user's own light, drawn as LED pads along each device footprint and in the live output canvas.

Density is that of a working tool visited for a minute at a time: a 232px rail, a 44px top strip, compact 34px controls, and a board of device footprints in an auto-filling grid. Labels behave like part designators (KB1, FAN2, D1–D104), set in a condensed industrial sans in caps; body copy is a workhorse sans; numbers and telemetry are mono. Corners are square-ish, outlines are one pixel, chrome is flat. It refuses the category default of neon-glow panels on near-black with an accent gradient.

Motion is state change only, on the transitions.dev scale: 150 to 250ms with a smooth-out curve, a short settle on page switch, nothing ambient on chrome. Effect tiles in the library hold one still lit frame and play only while hovered or focused.

**Key Characteristics:**
- Matte mask ground in four tonal steps; the rail sits one step lifted.
- Warm off-white silkscreen text in three strengths; hairlines are silkscreen at low alpha.
- Brass/ENIG gold has one job: selection, focus and the primary action.
- Copper hairlines divide structural regions (section heads, panel heads, footprint feet, tab rails).
- Every device is a flat footprint with a designator and a strip of live LED pads.
- 4px corners, 1px outlines, no glow, no gradients on chrome.

## Colors

A near-monochrome board, warm rather than blue-black, with one metallic accent and three state colours that each mean exactly one thing.

### Primary
- **ENIG Gold** (gold): selected nav icon, active profile chip and stage tile borders/fills (as gold-line over gold-soft), the primary button fill, focus outlines, slider fill, tab underline, brightness dial arc, toasts' marker, links.
- **Bright Gold** (gold-2): hover of the primary button only.
- **Gold Ink** (gold-ink): text and icons set on a gold fill.
- **Gold Wash** (gold-soft) and **Gold Edge** (gold-line): the selected-state fill and outline pair; also the focus halo on inputs.

### Secondary
- **Copper Trace** (copper): structural hairlines only, never text, never fill. Section-head top rules, panel-head and live-output footers, footprint pad rows, the tab rail.

### Tertiary (state)
- **Live Green** (ok): connected/live badges.
- **Attention Orange** (warn): notices and badges that need attention; delay steps in macros.
- **Fault Red** (bad): failed devices, invalid fields, recording, destructive hover, low battery.

### Neutral
- **Solder Mask** (mask): page and top-strip ground, input wells, segmented-control tracks.
- **Lifted Mask** (mask-2): the left rail, footprint pad rows, faulted footprints.
- **Board Panel** (mask-3): cards, buttons, palette, rail profile chip.
- **Raised Mask** (mask-4): active nav slab, selected palette row, toasts, slider track, hover on buttons.
- **Silkscreen** (silk): primary text and headings.
- **Silkscreen Faded** (silk-2): secondary text, designators, card titles, idle nav.
- **Silkscreen Ghost** (silk-3): meta, group labels, placeholders, crumbs separators.
- **Hairline** (line, line-2, line-3): rest, default-control and hover strengths of every 1px outline.
- **Unlit Pad** (pad-dark): an LED pad with no light on it.
- **Art Body** (art-body): every device body in the device art, one flat tone a step above the board panel so a body reads at card size. Canvas art only, never chrome.

### Named Rules
**The One Job Rule.** Each colour has one reserved job: gold is selection, focus and the primary action; green is live; orange needs attention; red failed. A colour is never used decoratively outside its job.

**The User's Light Rule.** The only saturated colour that is not a state is the user's own lighting: the live canvas, LED pads, profile swatches and device art. Chrome never borrows it.

## Typography

**Display Font:** Barlow Semi Condensed (with Inter Variable)
**Body Font:** Inter Variable (with ui-sans-serif, system-ui)
**Label/Mono Font:** JetBrains Mono Variable (with ui-monospace)

**Character:** A condensed industrial caps face does the silkscreen printing (titles, labels, designators, big readouts); Inter does the reading; mono carries every measurement.

### Hierarchy
- **Display** (600, 30px, 1.05, caps): page titles (RIG, STUDIO). 26px on phones.
- **Headline** (600, 19px, caps, 0.04em): section heads, always under a copper rule.
- **Title** (600, 13px, caps, 0.1em, silk-2): card and panel heads ("PROFILE", "BRIGHTNESS").
- **Body** (400, 14px, 1.5): running text; supporting copy at 12.5 to 13px in silk-2/silk-3; page intros capped at 68ch.
- **Label** (600, 10.5 to 12px, caps, 0.08 to 0.1em): designators, nav group labels, badges, crumbs, palette group headings.
- **Mono** (500, 10.5 to 12px): fps/latency telemetry, kbd hints, battery, DPI stage values, code.
- **Numeral** (600, 34px dial readout, 54px DPI readout, tabular figures): single large readouts in the label face.

### Named Rules
**The Designator Rule.** Parts are named like a board names them: a kind prefix and an index (KB1, DIMM2, FAN1) and an LED range (D1–D120), set in the label face in caps. Designators sit beside the thing they name, never above a heading as a lead-in.

**The Measurements Are Mono Rule.** Any live number that is a measurement (fps, ms, battery, DPI stage) is mono; a single hero readout uses the label face with tabular figures.

## Layout

A fixed application shell: a 232px left rail spanning full height, a 44px top strip, and a scrolling main column. Pages pad 28px top, 36px sides, 56px bottom, max 1440px wide. Rig places a fluid live-output panel beside a 340px side column (profile switcher, brightness dial), then the board: an auto-fill grid of footprints at a 232px minimum with 14px gaps. Studio is three columns (280px / fluid / 320px).

Rhythm is tight and mostly 6 / 10 / 14 / 16 / 20px; section heads open with 28px above and a 16px pad under a copper rule.

Responsive: at 1200px the Rig and Device heroes stack and the side column becomes two-up. At 980px the rail collapses to a 64px icon rail (labels, designators and telemetry hide; search loses its text). At 700px the rail becomes a 56px bottom bar, page padding drops to 16px, and multi-column grids go single-column.

## Elevation & Depth

Flat and tonal. Depth comes from the four mask steps and 1px silkscreen outlines, not from light. Cards carry a near-invisible inset top highlight plus a tight dark under-shadow that only separates them from the mask; floating layers (command palette, toasts) carry one larger drop shadow. There is no glow anywhere on chrome.

### Shadow Vocabulary
- **Board seat** (`box-shadow: 0 1px 0 rgba(255,255,255,0.025) inset, 0 10px 24px -14px rgba(0,0,0,0.7)`): every card at rest.
- **Lift** (`box-shadow: 0 16px 32px -16px rgba(0,0,0,0.8)`): a device footprint on hover, with a 2px rise.
- **Pop** (`box-shadow: 0 24px 60px -18px rgba(0,0,0,0.75), 0 2px 6px rgba(0,0,0,0.4)`): command palette and toasts only.
- **Selection ring** (`box-shadow: 0 0 0 2px` gold-soft, 3px on input focus): a solid spread halo, never blurred.

### Named Rules
**The No-Glow Rule.** Shadows are dark and sit below things. Coloured, blurred light around chrome is forbidden; selection is shown with gold-line outlines and a gold-soft wash or a solid spread ring.

## Shapes

Square-ish and outlined. Controls, chips, nav items and inputs use 4px; cards, notices, toasts and the palette use 6px; badges, keys, toggles and swatches use 3px; pads, slider knobs, LED dots and desk tags use 2px or square. Every surface edge is a 1px hairline at line / line-2 / line-3. Status markers (live dot, toast marker, profile swatch, LED pad) are small squares, never circles. Device art is drawn flat: one art-body tone with a silkscreen outline at 62%.

## Components

### Buttons
Quiet board parts; gold is reserved for the one primary action in view.
- **Shape:** gently squared (4px), 34px tall, 1px outline.
- **Default:** board panel fill, line-2 outline, silkscreen text, Inter 600 13px.
- **Primary:** gold fill and outline, gold-ink text; hover lifts to bright gold.
- **Hover / Active / Focus:** outline steps to line-3 and fill to raised mask; press drops 1px; focus is a 2px gold outline at 2px offset.
- **Ghost:** no fill or outline, silk-2 text, faint silk wash on hover.
- **Danger:** neutral at rest, red outline and text on hover. **Small:** 28px tall, 10px padding.

### Chips
- **Profile chip:** mask fill, line-2 outline, 8px square swatch in the profile's own colour. Active: gold-line outline over gold-soft.
- **Badge:** 20px, 3px corners, label face in caps, outline tinted by state (live gets a 5px green square).

### Cards / Containers
- **Corner Style:** 6px.
- **Background:** board panel (mask-3); faulted footprints drop to lifted mask.
- **Shadow Strategy:** board seat at rest; lift on interactive footprints.
- **Border:** 1px line; copper rule at panel heads and feet.
- **Internal Padding:** 20px for content cards; 12 to 14px for footprints and panels.

### Inputs / Fields
- **Style:** mask well, line-2 outline, 4px, 34px tall, 11px side padding.
- **Focus:** gold outline plus a 3px gold-soft spread ring.
- **Error / Disabled:** red outline on `aria-invalid`; disabled controls fade to 45%.
- **Toggle:** square 38 by 22px with a square thumb; on is gold-soft track, gold-line edge, gold thumb.
- **Slider:** 4px raised-mask track, gold fill, a 12 by 18px silkscreen knob that stretches on hover.

### Navigation
- **Rail:** lifted mask, mark and wordmark, caps group labels (LIGHTING, INPUT, SETUP, BOARD). Items are 32px, Inter 500 13px in silk-2; hover brightens with a faint wash; active gets a raised-mask slab with a line-2 inset outline and a gold icon. The BOARD group lists each device with its live colour dot and designator; faulted devices are struck through in red.
- **Top strip:** caps crumb at left, a search button opening the command palette, mono telemetry (fps, ms), window controls.
- **Tabs:** caps label face over a copper rail; the active tab carries a 2px gold underline.
- **Command palette:** 600px, 6px, pop shadow; selected row is a raised slab with an inset outline and a gold icon.

### LED Pads (signature)
Every device's real live colours drawn as square solder pads in a row: brass-dark (pad-dark) when unlit, the LED's own RGB when lit. Every pad, lit or not, carries a 1px brass edge (gold at 50%) so a dim LED still reads as a square pad, plus a 1px top highlight (white at 35% when lit, gold-line when unlit). Long devices are sampled down to a maximum (16 on the board) and pads are dropped, never shrunk, to fit. Used on the Rig board, the Device hero and Studio.

### Device Footprint (signature)
A card on the board: designator top-left, flat device art (art-body tone, silkscreen outline at 62%, the device's own LEDs lit in place: keycaps filled flat with their LED colour at 50%, LEDs under a diffuser on mice, headsets and stands drawn as flat pads; no halos, no blur), name in Inter 600 14px, vendor and kind in silk-3, then a lifted-mask foot under a copper rule holding the LED pads and the LED range designator. A disconnected device stays on the board as a dimmed footprint: art at 40% in grayscale, name faded, and the reason in a red fault line.

### Effect Tiles
Library tiles render the real effect, not an illustration. At rest each holds one still lit frame; the effect plays only while its card is hovered or focused, and stops back to the still frame on leave or blur, so a grid of tiles never animates as a whole.

### Brightness Dial
A 148px SVG arc on raised-mask track with a gold value arc, tick marks, and a 12px rounded-square silkscreen knob; the value sits in the label face at 34px with a caps unit label. Focus turns the knob outline gold.

## Do's and Don'ts

### Do:
- **Do** keep gold to selection, focus and the primary action; use gold-line over gold-soft for every selected state.
- **Do** name devices and LED ranges with designators (KB1, FAN2, D1–D104) in the caps label face.
- **Do** draw device bodies flat in the art-body tone with a silkscreen outline and let the only colour be their live LEDs.
- **Do** divide structural regions with a 1px copper hairline; divide everything else with silkscreen hairlines (line, line-2, line-3).
- **Do** keep faulted hardware on the board, dimmed, with its reason in red.
- **Do** animate only state changes, 150 to 250ms with the smooth-out curve (`cubic-bezier(0.22, 1, 0.36, 1)`), and honour reduced motion.

### Don't:
- **Don't** add glow, neon edges or coloured blurred shadows to chrome.
- **Don't** put gradients on chrome; gradients belong only to the user's light (live canvas, diffusers, effects).
- **Don't** use a state colour (green, orange, red) for anything other than its state.
- **Don't** round past 6px or use circular status dots; markers are squares.
- **Don't** set small caps labels above headings as lead-ins; caps labels are designators or panel titles.
