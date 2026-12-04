# SEND brand kit (MAKZ Labs)

## Logo
The S is a pointy-top hexagon cut by two slots: the upper one open to the right, the lower one open to the left, both
ending in a 60° slant. The SEND wordmark is drawn from the same pieces: the hexagon S, then "END" with the S's stroke
width, slots and slants, where E takes the hexagon's left corners and D its right corners, so "END" reads as one
stretched hexagon split into letters.

Every file here (and the icons in the web, desktop, Android and iOS apps, and the app's `web/src/brand-art.ts`) is
generated from one geometry file. To change the logo, edit `build/geo.py` and run:

```
python3 brand-kit/build/build.py
```

## Colours
| Name | Hex | Use |
|---|---|---|
| SEND Yellow | `#F7BA00` | The S, buttons, links and highlights in the default look |
| Ink | `#0E0E0D` | App icon background, default app surfaces, text on yellow |
| White | `#FFFFFF` | Text on Ink, "END" in the two-tone wordmark on dark |
| Sponsor Pink | `#FF5C8A` | Sponsor and Stripe only |

The default look ("SEND Glass") uses Ink glass panels, SEND Yellow and the Hive wallpaper (`builtin:hive`). The other
built-in themes keep their own colours, and people can change everything in SEND Studio.

## Files
- `icon/`: the S on its own (yellow, white, black) and the app icon (yellow S on an Ink rounded square; `-square` for
  platforms that round it themselves; `-light` is ink on white). `png/` has every size from 16 to 1024 px.
- `wordmark/`: SEND in yellow, white, black, two-tone (yellow S, white END, for dark backgrounds) and two-tone-ink
  (yellow S, ink END, for light backgrounds), as SVG and 2000 px PNG with a transparent background.
- `lockup/`: app icon and wordmark side by side, on dark, on light, or transparent.
- `stripe/`: for Stripe, Settings, Branding: icon `stripe-icon-512.png`, logo `stripe-logo-white-1200.png`.
- `social/`: link preview image (1200 x 630) and a banner (1500 x 500).

## Rules
- Keep clear space around the logo of at least the height of one slot's arm (a third of the S's height).
- Don't stretch, rotate or add effects to the logo. Use only the colours above.
- On busy photos, use the app icon or a lockup on a solid background.
