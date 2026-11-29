---
name: Mleczna Droga
description: A dairy herd record book for the barn, set as a tear-off wall calendar.
colors:
  cream-stock: "#f5f0e4"
  leaf-paper: "#fffdf7"
  field-paper: "#faf6ec"
  pressed-paper: "#ece5d3"
  spine-ink: "#0a1e10"
  ink-secondary: "#47564b"
  ink-tertiary: "#636d61"
  hairline: "#e0d7c2"
  hairline-strong: "#c8bc9f"
  spine-raised: "#173a25"
  spine-lit: "#24503a"
  on-spine-muted: "#b8c6b6"
  pasture-green: "#1b5433"
  pasture-tint: "#e2e8d3"
  today-amber: "#fbb456"
  warn-tint: "#fbe6c3"
  calendar-red: "#c0261c"
  red-tint: "#f8ddd7"
  red-ink: "#9e1d15"
  danger-text: "#b3221a"
  warn-ink: "#7a4a00"
  good-tint: "#dfe9d2"
typography:
  figure:
    fontFamily: "'Barlow Condensed', 'Arial Narrow', 'Inter', system-ui, sans-serif"
    fontSize: "3.4rem"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "0.01em"
    fontFeature: "'tnum'"
  headline:
    fontFamily: "'Barlow Condensed', 'Arial Narrow', 'Inter', system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "0.02em"
  title:
    fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 800
    lineHeight: 1.25
    fontFeature: "'cv11', 'ss03'"
  body:
    fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.45
    fontFeature: "'cv11', 'ss03'"
  label:
    fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "0.84rem"
    fontWeight: 700
    lineHeight: 1.25
    fontFeature: "'cv11', 'ss03'"
  label-caps:
    fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "0.84rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.08em"
rounded:
  leaf: "6px 6px 3px 3px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  pill: "999px"
spacing:
  hair: "4px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "26px"
  tap: "52px"
components:
  button-primary:
    backgroundColor: "{colors.spine-raised}"
    textColor: "{colors.cream-stock}"
    typography: "{typography.title}"
    rounded: "{rounded.md}"
    padding: "10px 18px"
    height: "52px"
  button-primary-active:
    backgroundColor: "{colors.spine-ink}"
  button-secondary:
    backgroundColor: "{colors.leaf-paper}"
    textColor: "{colors.spine-ink}"
    rounded: "{rounded.md}"
    padding: "10px 18px"
    height: "52px"
  button-danger:
    backgroundColor: "{colors.red-tint}"
    textColor: "{colors.danger-text}"
    rounded: "{rounded.md}"
    padding: "10px 18px"
    height: "52px"
  button-small:
    rounded: "{rounded.sm}"
    padding: "6px 14px"
    height: "44px"
  chip:
    backgroundColor: "{colors.leaf-paper}"
    textColor: "{colors.spine-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "6px 14px"
    height: "44px"
  chip-selected:
    backgroundColor: "{colors.spine-ink}"
    textColor: "{colors.cream-stock}"
  input:
    backgroundColor: "{colors.field-paper}"
    textColor: "{colors.spine-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "11px 14px"
    height: "52px"
  card:
    backgroundColor: "{colors.leaf-paper}"
    rounded: "{rounded.lg}"
    padding: "16px"
  leaf:
    backgroundColor: "{colors.leaf-paper}"
    textColor: "{colors.spine-ink}"
    rounded: "{rounded.leaf}"
    width: "52px"
    height: "56px"
  leaf-today:
    backgroundColor: "{colors.today-amber}"
    textColor: "{colors.spine-ink}"
  leaf-late:
    backgroundColor: "{colors.calendar-red}"
    textColor: "{colors.red-ink}"
  date-pick:
    backgroundColor: "{colors.field-paper}"
    textColor: "{colors.spine-ink}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  bottom-nav:
    backgroundColor: "{colors.spine-ink}"
    textColor: "{colors.on-spine-muted}"
    height: "70px"
  badge-confirmed:
    backgroundColor: "{colors.spine-raised}"
    textColor: "{colors.cream-stock}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "3px 10px"
---

# Design System: Mleczna Droga

## Overview

**Creative North Star: "The Tear-Off Wall Calendar"**

The app is a kalendarz zdzierak hanging in the barn: a pad of cream calendar stock bound into a very dark green spine. The spine carries the header band, the bottom bar, the sheet binding and every primary action; the stock carries the records. Each due date is printed as a calendar leaf, today's leaf is amber, and a missed date is a red leaf with its corner torn off. The Today screen's band ends in a perforated edge, as though the sheet above it has just been torn away. Picking a date means turning to a leaf: the form shows the chosen day as a leaf with the date written out, and tapping it opens the phone's own picker.

The world is flat paper. Depth comes from hairline rules (1.5px), dashed rules between lines on one sheet, and the stacked edges of the pad under today's leaf, never from blurred shadow. The density is that of a ledger read with gloves on: three text sizes, one big figure size, 52px targets, and numbers set in a tall condensed grotesque so a cow code or a litre count reads from arm's length in glare or a dim shed.

The only illustration is the owner's logo, a bold flat cow head whose face holds an amber checklist. It appears as the brand mark, and without its checklist as the placeholder for an animal with no photo.

**Key Characteristics:**
- Cream stock (light) or deep green-black stock (dark), with a near-black green spine in both.
- Amber marks "now and here" only: today, the active tab, keyboard focus, a completed stamp, the logo's check, the toast's check icon.
- Calendar red marks "late" only, and always with a notched corner so it reads without colour.
- Barlow Condensed 800 for figures, codes and headlines; Inter for everything else.
- Solid hairline at the edge of a sheet, dashed hairline between lines on it.
- State is shown by form as well as colour: outline, filled, dashed, notched.

## Colors

A two-material palette (paper and spine) with two signal inks that each own exactly one meaning.

### Primary
- **Spine Ink** (#0a1e10): the binding. Header band, bottom bar, sheet top strip, selected chips, tabs and segment options, the month strip of an ordinary leaf. Also the body ink on cream, so the logo's dark green is literally the text colour.
- **Spine Raised** (#173a25): primary buttons, confirmed badges, the user's own chat messages, the find-by-code keyboard toggle. One step lighter than the spine so a button still reads as a press target on the spine itself.
- **Spine Lit** (#24503a): the active nav item's pill and the centre add button on the bar.
- **Pasture Green** (#1b5433) with **Pasture Tint** (#e2e8d3): icon wells (menu, tiles, counts, items), links, section-title icons, the breeding-cycle ticks. A working green for wayfinding, never a fill for large areas.

### Secondary
- **Today Amber** (#fbb456): today's leaf month strip, the active nav icon, the 3px focus ring and input focus halo, the done stamp, the logo's checklist, the toast's check icon, text selection. Ink on amber is always #0a1e10. That is the whole list; no amber tint is in use.

### Tertiary
- **Calendar Red** (#c0261c): overdue leaves, the withhold-milk alert, overdue pills, unread and attention counts, error toasts. White text on it.
- **Red Ink** (#9e1d15) and **Red Tint** (#f8ddd7): overdue text on paper, form errors, treatment timeline dots. **Danger Text** (#b3221a) on Red Tint for destructive buttons. **Warn Ink** (#7a4a00) on **Warn Tint** (#fbe6c3) for the meat-withdrawal strip and the sync warning pill on paper; this ochre pair means caution, not amber's "today".

### Neutral
- **Cream Stock** (#f5f0e4): page background, the face of today's big leaf, text on the spine.
- **Leaf Paper** (#fffdf7): cards, rows, sheets, ordinary leaves.
- **Field Paper** (#faf6ec): inputs, segment options, the quick-add tiles.
- **Pressed Paper** (#ece5d3): pressed state for icon buttons, neutral thumbnails, empty-state wells.
- **Ink Secondary** (#47564b) and **Ink Tertiary** (#636d61): supporting text and chevrons.
- **Hairline** (#e0d7c2) and **Hairline Strong** (#c8bc9f): sheet edges and dashed dividers; input and button borders.
- **On-Spine Muted** (#b8c6b6): inactive nav labels and secondary text on the band.
- **Good Tint** (#dfe9d2): the all-clear strip and the local sync pill.

Dark mode (`prefers-color-scheme: dark`) inverts the stock, not the world: the page becomes #0b1510, sheets #122019, ink #f2ecdf, the spine deepens to #050d08, and the Today band stays on the spine; its torn edge is drawn instead with a 50% cream dashed rule and scallops in Pressed Paper (#1d3027). Pasture green becomes a mint #8fd3a5, red text #ff7d70 / #ff9d92. Amber and the calendar-red fill do not change.

### Named Rules
**The Amber Is Now Rule.** Full-strength amber means "today", "you are here" or "done just now". It is never a decorative accent, a heading colour or a button fill.

**The Red Is Late Rule.** Calendar red means overdue, withheld or failed. The one exception is the printed-calendar convention: Sunday's day number on today's big leaf is red. Anything filled red also carries a notched corner or an uppercase figure label, so it survives glare and colour blindness.

**The Spine Carries Action Rule.** The dark green is reserved for the binding and for things that act or are selected. Paper is for records.

## Typography

**Display Font:** Barlow Condensed 600 and 800 (with Arial Narrow, then Inter)
**Body Font:** Inter variable, with `cv11` and `ss03` (with system-ui)

**Character:** A tall, tight poster grotesque for anything you count or look up, beside a plain, sturdy text face for everything you read. Both are self-hosted in `fonts/` and the latin subsets of Inter and Barlow 800 are preloaded.

### Hierarchy
- **Figure** (Barlow Condensed 800, 3.4rem, 0.95): the day on today's big leaf, the cow code on an animal page and form banner, the call avatar initial. One per screen.
- **Headline** (Barlow Condensed 800, 1.75rem, 1.05): page titles, sheet titles, brand name, greeting, cow codes in rows and items, counts, totals, small-leaf day numbers, the search field's typed code, PIN entry. Tabular figures wherever numbers sit in a column.
- **Title** (Inter 800, 1.0625rem): section titles, card titles, item labels, field labels at 700.
- **Body** (Inter 400, 1.0625rem, 1.45): running text; prose capped at 68ch.
- **Label** (Inter 600 to 800, 0.84rem): metadata, chips, tabs, badges, nav labels, help text.
- **Label caps** (Inter 700 to 800, 0.84rem, uppercase, 0.06 to 0.08em): a leaf's month strip, table headers, the in-form section break, the "required" marker. Lowercase 700 for the weekday under today's leaf.

### Named Rules
**The Three Sizes Rule.** Text comes in three sizes (0.84rem, 1.0625rem, 1.75rem) plus the 3.4rem figure. Rank is carried by weight (400 to 800), by case, and by switching to the condensed face, never by a fourth size.

**The Counted Things Are Condensed Rule.** Codes, dates on leaves, quantities and totals are set in Barlow Condensed with tabular numerals; words are set in Inter.

## Layout

A single column, max 760px, with a 16px gutter (plus safe-area insets) at every width; the app is built for 360px phones first. Bands that belong to the spine (the Today band, the animal hero, the chat header) bleed to the screen edges by cancelling the gutter. The bottom bar is fixed, five columns with a 76px centre slot for the raised add button, and the body reserves 84px for it.

Spacing works in steps of 4: 8px gaps between rows and tiles, 12 to 16px inside cards, 26 to 30px above a section title. Two-up grids (quick tiles, the section index) become four-up from 560px. Sheets rise from the bottom at full height on phones and become auto-height (max 92vh) from 760px. Below 380px the big leaf narrows to 80px.

Every interactive target is at least 48px; the standard is 52px (`tap`), large actions 58 to 74px, find-by-code 60px.

## Elevation & Depth

Flat. Surfaces are paper lying on paper, separated by 1.5px hairlines in Hairline or Hairline Strong. Depth is drawn, not shaded: the two sheets of the pad under today's leaf are hairline-edged strips offset 4px and 8px below it, the Today band ends in a perforated scallop over a faint dashed rule (in dark mode a 50% cream dashed rule over Pressed Paper scallops), the toast is edged with a 25% cream hairline, and a sheet hangs from a 6px spine strip as if from the pad's binding. Rings made with zero-blur `box-shadow` spread are part of the vocabulary: the 3px amber focus halo, and the 5px spine ring that seats the add button into the bar.

### Named Rules
**The Paper Lies Flat Rule.** No blurred shadow on any surface, including sheets and toasts. Separation is a hairline, a dashed rule, a tear or a tone step.

**The Solid Edge, Dashed Line Rule.** The outer edge of a sheet (card, list pad, menu) is a solid hairline; lines within one sheet (rows, totals, timeline, form sections) are separated by a 1.5px dashed hairline.

## Shapes

Gently rounded paper: 8px for icon wells and small buttons, 12px for buttons, inputs and rows, 16px for cards, alerts and sheets, full pills for chips, tabs, badges and the sync pill. Leaves are the exception, cut like real calendar sheets with a rounder top than bottom (6px 6px 3px 3px; 8px 8px 3px 3px on the big leaf).

The notch is the system's signature silhouette: an overdue leaf has its bottom-right corner clipped 14px, and an overdue or danger pill its top-right corner clipped 9px. The perforation (4.5px semicircles every 14px) belongs to the Today band only. Breeding cycles are drawn as a strip of 5px day ticks with 2px gaps, like a month strip.

## Components

### Buttons
- **Shape:** gently rounded (12px); small buttons 8px.
- **Primary:** Spine Raised fill, cream text, Inter 700 1.0625rem, 52px tall, 10px 18px padding. Pressed drops to the spine and nudges 1px down at 98.5% scale.
- **Secondary:** Leaf Paper with a 1.5px Hairline Strong border, spine ink text.
- **Danger:** Red Tint fill, Danger Text, no border. **Ghost:** transparent.
- **Sizes:** small 44px, big full-width 58px, huge full-width 74px (Inter 800, 28px icon).
- **Focus:** 3px amber outline, 2px offset, on every control.

### Chips, Tabs and Segments
- **Style:** full pills (chips, tabs) or 12px blocks (segment options), Leaf or Field Paper with a Hairline Strong border, label type at 700.
- **Selected:** filled with the spine, cream text. Selection is never amber.

### Pills and Badges
State by form: pending is an ink outline, confirmed is filled Spine Raised, neutral is Pressed Paper, closed or sample is dashed, overdue and danger are Calendar Red with the notched corner.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** Leaf Paper on Cream Stock.
- **Shadow Strategy:** none (see Elevation).
- **Border:** 1.5px solid Hairline.
- **Internal Padding:** 16px; list pads 0 12 to 14px with dashed row dividers.

### Inputs / Fields
- **Style:** Field Paper, 1.5px Hairline Strong border, 12px radius, 52px tall, 11px 14px padding. Select uses a drawn chevron in Ink Tertiary.
- **Focus:** border turns spine, fill turns Leaf Paper, 3px amber halo.
- **Error:** a Red Tint block with Red Ink text above the actions. **Find by code:** 60px, the typed code in the headline face with 0.04em tracking.
- **Date echo:** beside a date-time field, a small leaf (amber if today) with the long date in Inter 800 and the time in the headline face, live as the value changes.

### Date Picker Row (signature)
The date is the control. Once a value exists, the row shows a leaf (amber if today) beside the long date in the app's language (Inter 800) and the time in the headline face, with a Pasture Green underlined "Change" at the right edge. The row sits on Field Paper with a 1.5px Hairline Strong border and 12px radius, 8px 12px padding. The native date-time input lies over it, invisible and full-size, so a tap opens the phone's own picker; focus within gives the row the spine border and the 3px amber halo. Quick chips (now, yesterday, 2 and 3 days ago) sit above it and are selected when they match.

### Navigation
The bottom bar is the spine: On-Spine Muted labels at 0.84rem, the active item turns cream at 800 with its icon in amber on a Spine Lit pill. The centre add button is a 58px Spine Lit disc raised 24px into the band. Red count dots sit on nav items and section tiles, ringed in the colour beneath them.

### Calendar Leaf (signature)
A 52px-wide sheet: a spine month strip in label caps over the day in the headline face, on Leaf Paper with a Hairline Strong border. Today: amber border and amber month strip. Late: red border, red month strip, red day, bottom-right corner notched. Leaves lead every dated row: due items, reminders, the breeding card and its lines, milk days, the animal page's date rows and attempt history, the timeline, and the form's date picker. In animal date rows the leaf narrows to 44px. Leaves are decorative; the row's text always carries the full date.

### Today Band (signature)
The spine band at the top of Today: the logo mark and wordmark, the greeting in the headline face, and a 92px big leaf on cream stock with an amber month strip, a figure-size day (Sunday in calendar red) and the weekday, with two pad sheets beneath. The leaf drops in with a 0.7s rotateX flip from its top edge. The band's bottom edge is perforated.

### Withhold Alert
A full Calendar Red block, 16px radius, with the title in uppercase headline face (0.06em) and white rows divided by faint white rules. It is the loudest element in the system and appears only while milk is withheld.

### Logo Mark
The owner's cow head, from one SVG sprite (`md-head`, `md-face`, `md-list`) recoloured through `--mark-ink`, `--mark-face` and `--mark-list`: spine ink, cream face, amber list on paper; cream ink and band face on the spine. Without the list it is the photo placeholder, tinted by animal type. App icons are rendered from `icons/icon.svg` and `icons/logo.svg` with `android-app/scripts/icons.cjs`.

### Preview Tag (utility)
On pre-release preview builds only: a small fixed tag at the bottom left, just above the bottom bar. Spine fill, cream label text at 700 in sentence case, 6px radius, a 1.5px dashed 50% cream edge. No amber. Not part of any product screen.

### Calls
The call screen is the spine, full-bleed. Call buttons are 76px discs: Spine Raised by default; cream with spine ink when on, and for accept, where a cream ring pulses outwards; Calendar Red for decline.

### Motion
One easing, `cubic-bezier(.16, 1, .3, 1)`. Pages rise 8px in 0.32s, sheets 48px in 0.36s, toasts 16px in 0.35s. Completing a due item stamps an amber check over its leaf (0.3s, from 1.6x and -12deg) and slides the row out 24px. Reduced motion removes all of it.

## Do's and Don'ts

### Do:
- **Do** set every due date as a calendar leaf beside text that spells the date out.
- **Do** keep full amber (#fbb456) for today, the active item, focus and the done stamp, with #0a1e10 ink on it.
- **Do** pair every red fill with a notched corner or an uppercase condensed label.
- **Do** set codes, counts, totals and leaf days in Barlow Condensed 800 with tabular numerals.
- **Do** separate a sheet's edge with a solid 1.5px hairline and the lines inside it with a dashed one.
- **Do** keep targets at 52px (never under 48px) and contrast at 4.5:1 in both themes.
- **Do** use the logo's cow head as the only illustration.

### Don't:
- **Don't** add a fourth text size; change weight, case or face instead.
- **Don't** use amber as a button fill, heading colour or decoration, or red for anything that is not late, withheld or failed (Sunday on the big leaf excepted).
- **Don't** use blurred drop shadows to lift cards, sheets or toasts.
- **Don't** mark selection, banners or reminders with full amber; selected chips, tabs and segments fill with the spine, and the backup reminder is paper with a hairline.
- **Don't** show a bare native date field; wrap it in the date picker row.
- **Don't** draw new illustrations or mascots beside the logo mark.
- **Don't** load fonts from the internet; both families ship in `fonts/`.
