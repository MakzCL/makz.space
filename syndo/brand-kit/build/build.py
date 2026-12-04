"""Builds every SEND logo file from geo.py: brand kit, web, site, desktop, Android, iOS and the app's brand-art.ts.
Run: python3 brand-kit/build/build.py  (then it renders the PNGs with Playwright and writes the .ico)."""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
from geo import *

INK, WHITE, YELLOW = "#0e0e0d", "#ffffff", "#f7ba00"
INK_TOP, INK_BOTTOM = "#0e0e0d", "#1d1d1b"  # the app icon's soft dark gradient
jobs = []  # (svg text, out png, size, opaque?)

def out(rel, text):
    p = os.path.join(ROOT, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "w").write(text if text.endswith("\n") else text + "\n")

def svg(vb, body, label="SEND"):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="{label}">{body}</svg>'

def mark(fill):
    return svg("0 0 128 128", f'<path fill="{fill}" d="{mark_path()}"/>')

def app_icon(rounded=True, s_width=0.55, bg=None, fg=YELLOW, size=1024):
    """The app icon: the S on a dark (or given) square, rounded unless the platform rounds it."""
    k = size * s_width / W
    ox, oy = (size - W * k) / 2, (size - H * k) / 2
    fill = 'url(#g)' if bg is None else bg
    grad = f'<defs><linearGradient id="g" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="{INK_TOP}"/><stop offset="1" stop-color="{INK_BOTTOM}"/></linearGradient></defs>' if bg is None else ""
    rx = f' rx="{r(size*0.225)}"' if rounded else ""
    return svg(f"0 0 {size} {size}", f'{grad}<rect width="{size}" height="{size}"{rx} fill="{fill}"/><path fill="{fg}" transform="translate({r(ox)} {r(oy)}) scale({r(k)})" d="{path(S)}"/>')

def wordmark(fill, end_fill=None, pad=0):
    (s, end), w = wordmark_paths()
    return svg(f"{-pad} {-pad} {r(w+2*pad)} {r(H+2*pad)}", f'<path fill="{fill}" d="{s}"/><path fill="{end_fill or fill}" fill-rule="evenodd" d="{end}"/>')

def lockup(bg, s_fill, end_fill, icon=True, w=1600, h=480):
    """App icon (or nothing) and the wordmark side by side."""
    (s, end), ww = wordmark_paths()
    body = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ""
    ih = h * 0.6; k = ih / H
    total = (ih + ih * 0.22 if icon else 0) + ww * k
    x = (w - total) / 2; y = (h - ih) / 2
    if icon:
        body += f'<g transform="translate({r(x)} {r(y)}) scale({r(ih/1024)})">{app_icon()[app_icon().index(">")+1:-6]}</g>'
        x += ih * 1.22
    body += f'<g transform="translate({r(x)} {r(y)}) scale({r(k)})"><path fill="{s_fill}" d="{s}"/><path fill="{end_fill}" fill-rule="evenodd" d="{end}"/></g>'
    return svg(f"0 0 {w} {h}", body)

def png(svg_text, rel, size, opaque=False): jobs.append({"svg": svg_text, "out": os.path.join(ROOT, rel), "size": size, "opaque": opaque})

# ---------------------------------------------------------------- brand kit
kit = "brand-kit"
for name, fill in [("yellow", YELLOW), ("white", WHITE), ("black", INK)]:
    out(f"{kit}/icon/send-icon-{name}.svg", mark(fill))
out(f"{kit}/icon/send-app-icon.svg", app_icon())
out(f"{kit}/icon/send-app-icon-square.svg", app_icon(rounded=False))
out(f"{kit}/icon/send-app-icon-light.svg", app_icon(bg=WHITE, fg=INK))
for s in [16, 32, 48, 64, 128, 180, 192, 256, 512, 1024]: png(app_icon(), f"{kit}/icon/png/send-app-icon-{s}.png", s)
for s in [512, 1024]: png(app_icon(rounded=False), f"{kit}/icon/png/send-app-icon-square-{s}.png", s, True)
for s in [256, 512, 1024]: png(mark(YELLOW), f"{kit}/icon/png/send-icon-yellow-{s}.png", s); png(mark(WHITE), f"{kit}/icon/png/send-icon-white-{s}.png", s)
for name, a, b in [("yellow", YELLOW, YELLOW), ("white", WHITE, WHITE), ("black", INK, INK), ("two-tone", YELLOW, WHITE), ("two-tone-ink", YELLOW, INK)]:
    out(f"{kit}/wordmark/send-wordmark-{name}.svg", wordmark(a, b))
    png(wordmark(a, b, pad=8), f"{kit}/wordmark/png/send-wordmark-{name}-2000.png", 2000)
for name, bg, a, b in [("on-dark", INK, YELLOW, WHITE), ("on-light", WHITE, YELLOW, INK), ("transparent-white", None, YELLOW, WHITE), ("transparent-ink", None, YELLOW, INK)]:
    out(f"{kit}/lockup/send-lockup-{name}.svg", lockup(bg, a, b))
    png(lockup(bg, a, b), f"{kit}/lockup/png/send-lockup-{name}-1600.png", 1600, bg is not None)
def social(w, h):
    (s, end), ww = wordmark_paths(); k = (w * 0.5) / ww
    glow = f'<defs><radialGradient id="r" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="{YELLOW}" stop-opacity=".16"/><stop offset="1" stop-color="{YELLOW}" stop-opacity="0"/></radialGradient></defs>'
    hexes = "".join(f'<path fill="none" stroke="{YELLOW}" stroke-opacity=".07" stroke-width="2" transform="translate({x} {y}) scale(1.4)" d="{path([(HALF,0),(W,SIDE_T),(W,SIDE_B),(HALF,H),(0,SIDE_B),(0,SIDE_T)])}"/>' for x, y in [(-60, -40), (w-100, h-130), (w-260, -90), (60, h-120)])
    return svg(f"0 0 {w} {h}", f'{glow}<rect width="{w}" height="{h}" fill="{INK}"/><rect width="{w}" height="{h}" fill="url(#r)"/>{hexes}<g transform="translate({r((w-ww*k)/2)} {r(h*0.42-H*k/2)}) scale({r(k)})"><path fill="{YELLOW}" d="{s}"/><path fill="{WHITE}" fill-rule="evenodd" d="{end}"/></g><text x="{w/2}" y="{h*0.42+H*k/2+h*0.12}" text-anchor="middle" font-family="Cabinet Grotesk, Inter, Segoe UI, sans-serif" font-size="{r(h*0.055)}" fill="#b8b8b1">Talk together. Belong together.</text>')
out(f"{kit}/social/send-og-1200x630.svg", social(1200, 630)); png(social(1200, 630), f"{kit}/social/send-og-1200x630.png", 1200, True)
out(f"{kit}/social/send-banner-1500x500.svg", social(1500, 500)); png(social(1500, 500), f"{kit}/social/send-banner-1500x500.png", 1500, True)
png(app_icon(rounded=False), f"{kit}/stripe/stripe-icon-512.png", 512, True)
png(wordmark(WHITE, WHITE, pad=40), f"{kit}/stripe/stripe-logo-white-1200.png", 1200)
png(lockup(None, WHITE, WHITE), f"{kit}/stripe/stripe-logo-lockup-white-1200.png", 1200)

# ---------------------------------------------------------------- web app and website
out("web/public/brand/send-icon.svg", mark(YELLOW))
out("web/public/brand/send-app-icon.svg", app_icon())
out("web/public/brand/send-wordmark.svg", wordmark(YELLOW, WHITE))
for s in [192, 256, 512]: png(app_icon(), f"web/public/brand/send-icon-{s}.png", s)
png(app_icon(), "web/public/brand/favicon-32.png", 32)
png(app_icon(rounded=False), "web/public/brand/apple-touch-icon.png", 180, True)
png(app_icon(rounded=False, s_width=0.42), "web/public/brand/send-maskable-512.png", 512, True)
out("site/assets/send-icon.svg", mark(YELLOW)); out("site/assets/send-icon-white.svg", mark(WHITE))
out("site/assets/send-wordmark.svg", wordmark(YELLOW, WHITE)); out("site/assets/send-wordmark-white.svg", wordmark(WHITE)); out("site/assets/send-wordmark-ink.svg", wordmark(YELLOW, INK))
png(social(1200, 630), "site/assets/send-og.png", 1200, True)
png(app_icon(), "site/assets/favicon-32.png", 32); png(app_icon(rounded=False), "site/assets/apple-touch-icon.png", 180, True); png(app_icon(), "site/assets/send-icon-512.png", 512)

# ---------------------------------------------------------------- desktop app
d = "desktop-tauri/src-tauri/icons"
for rel, s in [(f"{d}/icon.png", 512), (f"{d}/32x32.png", 32), (f"{d}/128x128.png", 128), (f"{d}/128x128@2x.png", 256), (f"{d}/tray.png", 32), ("desktop-tauri/dist/icon.png", 256)]:
    png(app_icon(), rel, s)
for s in [16, 24, 32, 48, 64, 128, 256]: png(app_icon(), f"{d}/.ico-{s}.png", s)

# ---------------------------------------------------------------- iOS (the system rounds it; no transparency allowed)
png(app_icon(rounded=False), "ios/SEND/Assets.xcassets/AppIcon.appiconset/AppIcon.png", 1024, True)

# ---------------------------------------------------------------- Android (vectors)
res = "android/app/src/main/res"
mp = mark_path()
def vec(dp, fill, scale):
    return (f'<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="{dp}dp" android:height="{dp}dp" android:viewportWidth="128" android:viewportHeight="128">\n'
            f'    <group android:pivotX="64" android:pivotY="64" android:scaleX="{scale}" android:scaleY="{scale}">\n'
            f'        <path android:fillColor="{fill}" android:pathData="{mp}"/>\n    </group>\n</vector>')
out(f"{res}/drawable/send_icon_fg.xml", vec(108, YELLOW.upper(), 0.5))  # launcher foreground (the system crops to ~2/3)
out(f"{res}/drawable/send_icon.xml", vec(108, YELLOW.upper(), 1))
out(f"{res}/drawable/ic_stat_send.xml", vec(24, "#FFFFFFFF", 0.9))      # status bar: white silhouette
out(f"{res}/values/colors.xml", f'<resources>\n    <color name="send_icon_bg">{INK.upper()}</color>\n    <color name="send_bg">{INK.upper()}</color>\n</resources>')

# ---------------------------------------------------------------- default wallpaper ("builtin:hive")
def hive():
    """Charcoal with a faint honeycomb in brand yellow and a warm glow: the default SEND Glass background."""
    a, hw = 52, 52 * 0.866  # hexagon radius and half width (pointy top)
    hexpts = lambda cx, cy: " ".join(f"{r(cx+dx)},{r(cy+dy)}" for dx, dy in [(0,-a),(hw,-a/2),(hw,a/2),(0,a),(-hw,a/2),(-hw,-a/2)])
    pw, ph = 2*hw, 3*a
    cells = f'<polygon points="{hexpts(hw, a)}"/><polygon points="{hexpts(0, 2.5*a)}"/><polygon points="{hexpts(2*hw, 2.5*a)}"/>'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice"><defs>'
            f'<linearGradient id="b" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#151513"/><stop offset="1" stop-color="{INK}"/></linearGradient>'
            f'<radialGradient id="g1" cx=".78" cy=".22" r=".55"><stop offset="0" stop-color="{YELLOW}" stop-opacity=".20"/><stop offset="1" stop-color="{YELLOW}" stop-opacity="0"/></radialGradient>'
            f'<radialGradient id="g2" cx=".12" cy=".95" r=".5"><stop offset="0" stop-color="{YELLOW}" stop-opacity=".08"/><stop offset="1" stop-color="{YELLOW}" stop-opacity="0"/></radialGradient>'
            f'<radialGradient id="fade" cx=".7" cy=".3" r=".9"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity=".25"/></radialGradient><mask id="m"><rect width="1920" height="1080" fill="url(#fade)"/></mask>'
            f'<pattern id="h" width="{r(pw)}" height="{r(ph)}" patternUnits="userSpaceOnUse"><g fill="none" stroke="{YELLOW}" stroke-opacity=".09" stroke-width="1.6">{cells}</g></pattern></defs>'
            f'<rect width="1920" height="1080" fill="url(#b)"/><rect width="1920" height="1080" fill="url(#h)" mask="url(#m)"/>'
            f'<rect width="1920" height="1080" fill="url(#g1)"/><rect width="1920" height="1080" fill="url(#g2)"/></svg>')
out("web/public/wallpapers/hive.svg", hive())
png(hive(), "brand-kit/build/.hive-2560.png", 2560, True)  # shipped as WebP below (the app loads builtin:hive as an image)

# ---------------------------------------------------------------- the app's own logo (Mark, Wordmark, start-up screen)
(sp, ep), ww = wordmark_paths()
art = {"mark": {"path": mp, "width": 128, "height": 128, "transform": ""},
       "wordmark": {"path": sp + " " + ep, "s": sp, "end": ep, "width": float(r(ww)), "height": H, "transform": ""}}
out("web/src/brand-art.ts", "// SEND logo: the hexagon S and the SEND wordmark, generated by brand-kit/build/build.py (don't edit by hand).\nexport const BRAND_ART = " + json.dumps(art) + " as const;")

json.dump(jobs, open(os.path.join(HERE, ".jobs.json"), "w"))
subprocess.run(["node", os.path.join(HERE, "render.cjs"), os.path.join(HERE, ".jobs.json")], check=True)
os.remove(os.path.join(HERE, ".jobs.json"))

# Windows icon: every size in one .ico
from PIL import Image
sizes = [16, 24, 32, 48, 64, 128, 256]
imgs = [Image.open(os.path.join(ROOT, d, f".ico-{s}.png")).convert("RGBA") for s in sizes]
imgs[-1].save(os.path.join(ROOT, d, "icon.ico"), sizes=[(s, s) for s in sizes], append_images=imgs[:-1])
for s in sizes: os.remove(os.path.join(ROOT, d, f".ico-{s}.png"))
hp = os.path.join(HERE, ".hive-2560.png")
Image.open(hp).convert("RGB").save(os.path.join(ROOT, "web/public/wallpapers/hive.webp"), "WEBP", quality=82, method=6)
os.remove(hp)
print(f"wrote {len(jobs)} images and the .ico")
