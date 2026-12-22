"""Studio and test shots.  python3 shots.py name[,name] [--res 640] [--spp 16] [--nofur] [--out wip/x]"""
import sys, os, time, math
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import bpy, hex_rig
from mathutils import Vector
def arg(n, d): return type(d)(sys.argv[sys.argv.index(n) + 1]) if n in sys.argv else d
def lin(h): return [(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i+2], 16) / 255 for i in (0, 2, 4))]
def area(name, loc, tgt, size, power, col=(1, 1, 1)):
    l = bpy.data.lights.new(name, 'AREA'); l.size = size; l.energy = power; l.color = col; o = bpy.data.objects.new(name, l); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def link_to(light, col):
    light.light_linking.receiver_collection = col
def studio(bg='FFCB00'):
    """Seamless curved backdrop, warm key, soft fill, bright rims."""
    s = bpy.context.scene; import numpy as np
    prof = [(-9, 0), (2.2, 0)] + [(2.2 + 1.8 * math.sin(a), 1.8 - 1.8 * math.cos(a)) for a in np.linspace(0, math.pi / 2, 16)[1:]] + [(4, 14)]
    v = [(x, y, z) for x in (-16, 16) for y, z in prof]; n = len(prof); me = bpy.data.meshes.new('cyc'); me.from_pydata(v, [], [(i, n + i, n + i + 1, i + 1) for i in range(n - 1)]); me.shade_smooth()
    m = bpy.data.materials.new('cyc'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF'].inputs; b['Base Color'].default_value = (*lin(bg), 1); b['Roughness'].default_value = .9; b['Specular IOR Level'].default_value = .1; me.materials.append(m)
    o = bpy.data.objects.new('cyc', me); s.collection.objects.link(o)
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, .97, .93, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .38
    area('key', (-2.6, -3.6, 4.2), (0, 0, 1.2), 1.8, 260, (1, .95, .87)); area('fill', (3.6, -3.2, 1.8), (0, 0, 1.1), 3, 45, (1, .97, .94)); area('rimL', (2.6, 2.4, 3.2), (0, 0, 1.4), 1.2, 260, (1, .96, .9)); area('rimR', (-2.8, 2.2, 2.6), (0, 0, 1.3), 1.0, 200, (1, .9, .72)); area('wall', (0, 1.0, 6.5), (0, 4, 1.5), 4, 120, (1, .97, .93))
def camera(az=0, el=6, dist=8.5, tgt=(0, 0, 1.12), lens=85):
    s = bpy.context.scene; c = s.camera
    if not c: c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); s.collection.objects.link(c); s.camera = c
    a, e = math.radians(az), math.radians(el); c.location = Vector(tgt) + dist * Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))); c.rotation_euler = (Vector(tgt) - c.location).to_track_quat('-Z', 'Y').to_euler(); c.data.lens = lens; return c
def render(path, w, h=None, spp=16):
    s = bpy.context.scene; s.render.resolution_x, s.render.resolution_y = w, h or w; s.cycles.samples = spp; s.render.filepath = path; t = time.time(); bpy.ops.render.render(write_still=True); t = time.time() - t; print(f'RENDER {path} {w}x{h or w} {spp}spp {t:.1f}s', flush=True); return t
FULL = dict(dist=8.6, tgt=(0, 0, 1.08)); FACE = dict(dist=5.0, tgt=(0, -.1, 1.52))
SHEET = [('neutral', 'neutral', 'Derpy smile', {}), ('neutral', 'chew', 'Chewing', {'jaw_side': .7}), ('neutral', 'half_blink', 'Slow half blink', {}), ('wave', 'neutral', 'Tiny wave', {}), ('shocked', 'shocked', 'Shocked', {}), ('dance', 'joy', 'Dancing', {}), ('slipped', 'neutral', 'Headset slip', {'headset_slip': 1})]
def apply(h, i):
    p, e, _, x = SHEET[i]; h.pose(p); h.set(headset_slip=0, squash=0); h.expression(e, **x)
FONT = '/usr/share/fonts/opentype/inter/Inter-Bold.otf'
def sheet(files, labels, cols, out, bar=64, size=30):
    from PIL import Image, ImageDraw, ImageFont
    im = [Image.open(f).convert('RGB') for f in files]; w, h = im[0].size; rows = -(-len(im) // cols); o = Image.new('RGB', (cols * w, rows * (h + bar)), '#0E0E0D'); d = ImageDraw.Draw(o); f = ImageFont.truetype(FONT, size)
    for i, (a, t) in enumerate(zip(im, labels)): x, y = i % cols * w, i // cols * (h + bar); o.paste(a, (x, y)); d.text((x + w / 2, y + h + bar / 2), t, fill='#FFFFFF', font=f, anchor='mm')
    o.save(out)
def ink_set(h):
    """Ink backdrop needs a pool of light on the wall and stronger rims."""
    for n, e in (('rimL', 420), ('rimR', 420), ('key', 290), ('wall', 260)): bpy.data.objects[n].data.energy = e
def final(what, h, res=1., spp=64):
    F, T = os.path.join(HERE, 'final'), os.path.join(HERE, 'wip'); r = lambda n: int(n * res)
    if what in ('hero', 'hero_ink'): h.pose('hero'); h.expression('smile', amount=.6); c = camera(-12, 5, 6.35, (.08, 0, 1.13)); h.look_at(c.location, drift_L=(4, 3), drift_R=(-3, -1)); render(f'{F}/{what}.png', r(1600), spp=spp)
    if what in ('icon', 'icon_ink'): h.pose('neutral'); h.expression('smile', amount=.5); c = camera(0, 2, 3.75, (.0, -.1, 1.655)); h.look_at(c.location, drift_L=(5, 3), drift_R=(-4, -2)); render(f'{F}/{what}.png', r(512), spp=spp)
    if what == 'turnaround':
        h.pose('neutral'); h.expression('neutral'); camera(0, 5, 6.7, (0, 0, 1.12)); fs = []
        for n, z in (('Front', 0), ('Three quarter', -35), ('Side', -90), ('Back', 180)): h.bone('root', rot=(0, 0, z)); fs.append(f'{T}/turn_{n[0]}.png'); render(fs[-1], r(900), spp=spp)
        h.bone('root', rot=(0, 0, 0)); sheet(fs, ['Front', 'Three quarter', 'Side', 'Back'], 4, f'{F}/turnaround.png')
    if what == 'expressions':
        fs = []; camera(-10, 4, 6.7, (0, 0, 1.12))
        for i, x in enumerate(SHEET + [('neutral', 'determined', 'Determined', {})]):
            if i < len(SHEET): apply(h, i)
            else: h.pose(x[0]); h.set(headset_slip=0); h.expression(x[1])
            fs.append(f'{T}/expr_{i}.png'); render(fs[-1], r(720), spp=spp)
        sheet(fs, [x[2] for x in SHEET] + ['Determined'], 4, f'{F}/expressions.png')
if __name__ == '__main__':
    names = sys.argv[1].split(','); res, spp, out = arg('--res', 640), arg('--spp', 16), arg('--out', os.path.join(HERE, 'wip'))
    bpy.ops.wm.read_factory_settings(use_empty=True); ink = names[0].endswith('_ink'); studio(arg('--bg', '2B2B28' if ink else 'FFCB00')); h = hex_rig.load(fur='--nofur' not in sys.argv); hex_rig.setup_render()
    for l in ('rimL', 'rimR'): link_to(bpy.data.objects[l], h.rig.users_collection[0])
    if ink: ink_set(h)
    for n in names:
        if '--final' in sys.argv: final(n, h, arg('--scale', 1.), arg('--spp', 64)); continue
        apply(h, 0); h.bone('root', rot=(0, 0, 0)); f = f'{out}/{n}.png'; e = n if n in hex_rig.EXPRESSIONS else None
        if n in ('front', 'tq', 'side', 'back'): camera(0, **FULL); h.bone('root', rot=(0, 0, dict(front=0, tq=-35, side=-90, back=180)[n]))
        elif e: h.expression(e); camera(-10, 4, **FACE)
        elif n == 'face': camera(-14, 3, **FACE)
        else: apply(h, int(n[1:])); camera(-10, 4, **(FACE if '--close' in sys.argv else FULL))
        render(f, res, spp=spp)
