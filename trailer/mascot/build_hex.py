"""Builds hex.blend (Hex the quokka) from scratch.  python3 build_hex.py [--h 0.014] [--hairs 170000]
Front is -Y, up is +Z, Hex's own left is +X. Total height about 2.2 units."""
import sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import numpy as np, bpy
from mathutils import Matrix, Vector
from sdf import *

def arg(n, d): return type(d)(sys.argv[sys.argv.index(n) + 1]) if n in sys.argv else d
H = arg('--h', .014); HAIRS = arg('--hairs', 320000); OUT = arg('--out', os.path.join(HERE, 'hex.blend'))
T0 = time.time()
def log(*a): print(f'[{time.time()-T0:5.1f}s]', *a, flush=True)
rng = np.random.default_rng(7)

def lin(h):
    c = np.array([int(h[i:i+2], 16) for i in (0, 2, 4)]) / 255
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
BROWN, DARK, DEEP, CREAM, PINK, NOSE, LINER = map(lin, ('A8743F','7F5229','5E3A1D','EBCFA0','CF9C80','2A1B14','2B1A12'))
YEL, INK = lin('F7BA00'), lin('0E0E0D')

# ------------------------------------------------------------------ proportions
def sx(c, s): return (c[0] * s, c[1], c[2])
EYE_C, EYE_R, EYE_YAW = (.270, -.372, 1.600), .172, 16.
NOSE_C = (0, -.655, 1.505)
EAR_C, EAR_R = (.365, .10, 2.045), (.172, .080, .225)
def ear_rot(s): return rot(6, 19 * s, 10 * s)
TAIL = [(0, .34, .33), (.10, .64, .15), (.38, .82, .085), (.70, .83, .085)]; TAIL_R = [.21, .145, .10, .065]
SH, EL, WR = (.27, -.10, .975), (.425, -.215, .790), (.265, -.440, .775)
FOOT_A, FOOT_B = (.235, .02, .105), (.285, -.50, .082)

def d_eye_mounds(p):
    d = None
    for s in (1, -1):
        c = np.array(sx(EYE_C, s)); f = rot(rz=EYE_YAW * s) @ np.array([0, 1, 0])
        e = ell(p, c + .075 * f, (EYE_R * 1.12,) * 3); d = e if d is None else np.minimum(d, e)
    return d
def d_ears(p):
    d = None
    for s in (1, -1):
        R = ear_rot(s); c = np.array(sx(EAR_C, s)); e = ell(p, c, EAR_R, R)
        scoop = ell(p, c + R @ np.array([-.012 * s, -.085, .012]), (.128, .082, .178), R)
        e = smax(e, -scoop, .035); d = e if d is None else np.minimum(d, e)
    return d
def d_head_core(p):
    d = ell(p, (0, -.01, 1.545), (.545, .470, .450))
    for s in (1, -1): d = smin(d, ell(p, (.285 * s, -.17, 1.385), (.315, .31, .245)), .10)      # cheeks
    d = smin(d, ell(p, (0, -.405, 1.400), (.255, .235, .172)), .13)                              # muzzle
    d = smin(d, cap(p, (0, -.27, 1.67), (0, -.545, 1.480), .105, .100), .10)                      # sloping bridge
    d = smin(d, ell(p, (0, -.385, 1.262), (.215, .215, .115)), .08)                                 # chin
    return smin(d, d_eye_mounds(p), .055)
def d_head(p): return smin(d_head_core(p), d_ears(p), .06)
def d_chest(p): return smin(smin(ell(p, (0, .01, .88), (.375, .325, .36)), ell(p, (0, .02, 1.12), (.30, .27, .2)), .1), ell(p, (0, .13, .88), (.33, .30, .34)), .1)
def d_hips(p):
    d = ell(p, (0, .05, .480), (.520, .490, .445))
    for s in (1, -1): d = smin(d, ell(p, (.36 * s, -.05, .325), (.205, .31, .265)), .10)
    return d
FOOT_R = 11.
def foot_pt(x, y, z, s): return np.array((.27 * s, -.10, 0)) + rot(rz=FOOT_R * s) @ np.array((x * s, y, z))
TOES = ((-.082, -.445, .062), (.0, -.485, .074), (.084, -.445, .060))
def d_foot(p, s):
    R = rot(rz=FOOT_R * s); d = ell(p, foot_pt(0, -.15, .098, s), (.142, .39, .095), R)
    for x, y, r in TOES: d = smin(d, ell(p, foot_pt(x, y, .076, s), (r, .105, r * 1.08), R), .032)
    return d
def d_tail(p): return chain(p, TAIL, TAIL_R, .08)
def d_uncarved(p):
    b = smin(d_chest(p), d_hips(p), .30)
    b = smin(b, d_tail(p), .14)
    for s in (1, -1): b = smin(b, d_foot(p, s), .07)
    b = smax(b, .004 - p[..., 2], .02)
    return smin(b, d_head(p), .11)

# ------------------------------------------------------------------ mouth: every shape is (width, corner z, upper centre z, lower centre z, power)
M = dict(rest=(.244, 1.440, 1.368, 1.236, 2.3), closed=(.232, 1.424, 1.352, 1.347, 2.2), open=(.242, 1.415, 1.372, 1.120, 2.4),
         oh=(.118, 1.265, 1.374, 1.130, 2.8), wide=(.278, 1.478, 1.368, 1.220, 2.0), meh=(.185, 1.338, 1.350, 1.345, 2.0))
def lips(x, m):
    w, zc, zu, zl, k = m; u = np.clip(np.abs(x) / w, 0, 1) ** k
    return zu + (zc - zu) * u, zl + (zc - zl) * u
def d_mouth2(p, m=M['rest']):
    x, z = p[..., 0], p[..., 2]; u, l = lips(x, m); e = 1e-3; u2, l2 = lips(np.abs(x) + e, m)
    a = (z - u) / np.sqrt(1 + ((u2 - u) / e) ** 2); b = (l - z) / np.sqrt(1 + ((l2 - l) / e) ** 2)
    return np.where(np.abs(x) <= m[0], np.maximum(a, b), np.hypot(np.abs(x) - m[0], z - m[1]))
def d_skin(p):
    d = d_uncarved(p)
    for s in (1, -1): d = smax(d, EYE_R * 1.03 - np.sqrt(((p - np.array(sx(EYE_C, s), p.dtype)) ** 2).sum(-1)), .012)
    near = (np.abs(p[..., 0]) < .4) & (p[..., 1] < -.2) & (p[..., 2] > 1.0) & (p[..., 2] < 1.7)
    if near.any():
        q = p[near]; dq = d[near]
        carve = smax(d_mouth2(q), -(dq + .19), .05); d[near] = smax(dq, -carve, .030)
    return d

# front surface height field, used so mouth shapes slide over the muzzle instead of cutting through it
GX, GZ = np.linspace(-.62, .62, 125), np.linspace(.95, 1.95, 101)
def front_field():
    X, Z = np.meshgrid(GX, GZ, indexing='ij'); P = np.stack([X, np.full_like(X, -.95), Z], -1).reshape(-1, 3)
    for _ in range(60): P[:, 1] = np.minimum(P[:, 1] + .8 * d_head_core(P), -.12)
    Y = P[:, 1].reshape(X.shape)
    for _ in range(3): Y[1:-1, 1:-1] = (Y[1:-1, 1:-1] * 2 + Y[2:, 1:-1] + Y[:-2, 1:-1] + Y[1:-1, 2:] + Y[1:-1, :-2]) / 6
    return Y
YS = front_field()
def ysurf(x, z):
    a = np.clip((x - GX[0]) / (GX[1] - GX[0]), 0, len(GX) - 1.001); b = np.clip((z - GZ[0]) / (GZ[1] - GZ[0]), 0, len(GZ) - 1.001)
    i, j = a.astype(int), b.astype(int); s, t = a - i, b - j
    return (YS[i, j] * (1-s) + YS[i+1, j] * s) * (1-t) + (YS[i, j+1] * (1-s) + YS[i+1, j+1] * s) * t
def mouth_disp(V, tgt, lower_dx=0.):
    """Displacement field taking the rest mouth to the target mouth, faded out over the face."""
    r, m = M['rest'], tgt; x, z = V[:, 0], V[:, 2]; ax = np.abs(x); sg = np.sign(x)
    fall = lambda t: 1 - sstep(0, 1, t)
    u = np.clip(ax / r[0], 0, 1); out = np.clip(ax - r[0], 0, None)
    dx = sg * (m[0] - r[0]) * u * fall(out / .30)
    zu, zl = lips(ax, r); mu, ml = lips(u * m[0], m); du, dl = (mu - zu) * fall(out / .20), (ml - zl) * fall(out / .20)
    t = np.clip((z - zl) / np.maximum(zu - zl, 1e-4), 0, 1)
    dz = np.where(z > zu, du * fall((z - zu) / .16), np.where(z < zl, dl * fall((zl - z) / .30), dl + (du - dl) * t))
    dx = dx * fall(np.maximum(z - zu, 0) / .16) * fall(np.maximum(zl - z, 0) / .25)
    low = 1 - np.clip((z - zl) / np.maximum(zu - zl, .03), 0, 1)
    dx = dx + lower_dx * low * fall(np.maximum(zl - z, 0) / .26) * fall(out / .16)
    dy = np.clip(ysurf(x + dx, z + dz) - ysurf(x, z), -.12, .12)
    return np.stack([dx, dy, dz], 1)
def face_mask(V): return sstep(EYE_R + .010, EYE_R + .036, eye_d(V)) * sstep(-.02, -.16, V[:, 1]) * sstep(.10, .03, d_head_core(V)) * sstep(1.03, 1.12, V[:, 2])

# ------------------------------------------------------------------ blender helpers
bpy.ops.wm.read_factory_settings(use_empty=True)
COL = bpy.data.collections.new('Hex'); bpy.context.scene.collection.children.link(COL)
def add_obj(name, data, col=COL): o = bpy.data.objects.new(name, data); col.objects.link(o); return o
def make(name, V, F, mat, weights, smooth=True):
    """weights: dict bone -> array or 1"""
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in V], [], [tuple(int(i) for i in f) for f in F]); me.validate()
    if smooth: me.shade_smooth()
    me.materials.append(mat); o = add_obj(name, me)
    for b, w in weights.items():
        g = o.vertex_groups.new(name=b)
        if np.isscalar(w): g.add(list(range(len(V))), float(w), 'REPLACE')
        else:
            for i in np.nonzero(w > 1e-3)[0]: g.add([int(i)], float(w[i]), 'REPLACE')
    return o
def attr(o, name, a):
    a = np.asarray(a, np.float32)
    if a.ndim == 2:
        x = o.data.attributes.new(name, 'FLOAT_COLOR', 'POINT'); x.data.foreach_set('color', np.concatenate([a, np.ones((len(a), 1), np.float32)], 1).ravel())
    else: x = o.data.attributes.new(name, 'FLOAT', 'POINT'); x.data.foreach_set('value', a)
def softw(ds, k=.08):
    D = np.stack(list(ds.values())); w = np.clip(1 - (D - D.min(0)) / k, 0, 1) ** 2; w /= w.sum(0); return dict(zip(ds, w))

def mat(name, color=None, rough=.5, attrcol=None, sheen=0, coat=0, bump=0, emit=0, spec=.5, sss=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; I = b.inputs
    if color is not None: I['Base Color'].default_value = (*color, 1); m.diffuse_color = (*color, 1)
    I['Roughness'].default_value = rough; I['Specular IOR Level'].default_value = spec
    if attrcol:
        a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = attrcol; nt.links.new(a.outputs['Color'], I['Base Color'])
    if sheen: I['Sheen Weight'].default_value = sheen; I['Sheen Roughness'].default_value = .45; I['Sheen Tint'].default_value = (1, .93, .82, 1)
    if coat: I['Coat Weight'].default_value = coat; I['Coat Roughness'].default_value = .04
    if emit: I['Emission Color'].default_value = (*color, 1); I['Emission Strength'].default_value = emit
    if sss: I['Subsurface Weight'].default_value = sss; I['Subsurface Radius'].default_value = (1, .35, .2); I['Subsurface Scale'].default_value = .03
    if bump:
        t = nt.nodes.new('ShaderNodeTexCoord'); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 90; n.inputs['Detail'].default_value = 2
        q = nt.nodes.new('ShaderNodeBump'); q.inputs['Strength'].default_value = bump; q.inputs['Distance'].default_value = .01
        nt.links.new(t.outputs['Generated'], n.inputs['Vector']); nt.links.new(n.outputs['Fac'], q.inputs['Height']); nt.links.new(q.outputs['Normal'], I['Normal'])
    return m
MAT = dict(skin=mat('Hex_Skin', attrcol='Col', rough=.75, sheen=.35, bump=.25, spec=.25), fur=mat('Hex_Fur', attrcol='hcol', rough=.55, spec=.28, sheen=.25),
    yellow=mat('Hex_Yellow', YEL, .28, coat=.5), ink=mat('Hex_Ink', INK, .42), cushion=mat('Hex_Cushion', lin('1B1B19'), .75, sheen=.15),
    mark=mat('Hex_Mark', INK, .7, spec=.15), nose=mat('Hex_Nose', NOSE, .30, coat=.45, bump=.10), tooth=mat('Hex_Tooth', lin('FFF6E2'), .22, coat=.5), tongue=mat('Hex_Tongue', lin('EE7F86'), .32, coat=.3, sss=.15),
    claw=mat('Hex_Claw', lin('3A2619'), .35, coat=.3), glint=mat('Hex_Glint', np.ones(3), emit=1.6), leaf=mat('Hex_Leaf', attrcol='Col', rough=.4, coat=.25),
    lid=mat('Hex_Lid', attrcol='Col', rough=.7, sheen=.35, bump=.2, spec=.25))

# eye: iris, pupil and limbal ring from object space direction, so the eye is one clean sphere
def eye_mat():
    m = bpy.data.materials.new('Hex_Eye'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; L = nt.links.new
    a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'ang'
    r = nt.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp; e.interpolation = 'LINEAR'
    stops = [(0, '0B0604'), (.350, '0B0604'), (.372, '4A2510'), (.50, '9A5A22'), (.560, '5A2E12'), (.585, '140A06'), (.615, '140A06'), (.635, 'F6EFE2'), (1, 'EFE4D2')]
    while len(e.elements) < len(stops): e.elements.new(.5)
    for el, (p, c) in zip(e.elements, stops): el.position = p; el.color = (*lin(c), 1)
    L(a.outputs['Fac'], r.inputs['Fac']); L(r.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .30; b.inputs['Specular IOR Level'].default_value = .3; b.inputs['Coat Weight'].default_value = .45; b.inputs['Coat Roughness'].default_value = .03
    # a little self light in the iris, lower half, for the warm animated film look
    b.inputs['Emission Strength'].default_value = .10; L(r.outputs['Color'], b.inputs['Emission Color'])
    return m
MAT['eye'] = eye_mat()

# ------------------------------------------------------------------ fur
def fur_nodes():
    g = bpy.data.node_groups.new('HexFurFollow', 'GeometryNodeTree'); L = g.links.new; N = g.nodes.new
    g.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry'); g.interface.new_socket('Surface', in_out='INPUT', socket_type='NodeSocketObject')
    g.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
    gi, go = N('NodeGroupInput'), N('NodeGroupOutput'); oi = N('GeometryNodeObjectInfo'); oi.transform_space = 'RELATIVE'; L(gi.outputs['Surface'], oi.inputs['Object'])
    pos = N('GeometryNodeInputPosition')
    def named(n, t='FLOAT'): a = N('GeometryNodeInputNamedAttribute'); a.data_type = t; a.inputs['Name'].default_value = n; return a.outputs['Attribute']
    def samp(n):
        s = N('GeometryNodeSampleIndex'); s.data_type = 'FLOAT_VECTOR'; s.domain = 'POINT'; L(oi.outputs['Geometry'], s.inputs['Geometry']); L(pos.outputs[0], s.inputs['Value']); L(named(n, 'INT'), s.inputs['Index']); return s.outputs['Value']
    def vm(op, a, b=None, scale=None):
        v = N('ShaderNodeVectorMath'); v.operation = op; L(a, v.inputs[0])
        if b is not None: L(b, v.inputs[1])
        if scale is not None: L(scale, v.inputs['Scale'])
        return v.outputs['Vector']
    P0, P1, P2 = samp('i0'), samp('i1'), samp('i2'); e1, e2 = vm('SUBTRACT', P1, P0), vm('SUBTRACT', P2, P0)
    n = vm('NORMALIZE', vm('CROSS_PRODUCT', e1, e2)); t = vm('NORMALIZE', e1); b = vm('CROSS_PRODUCT', n, t)
    out = P0
    for v, w in ((e1, 'w1'), (e2, 'w2'), (t, 'oa'), (b, 'ob'), (n, 'oc')): out = vm('ADD', out, vm('SCALE', v, scale=named(w)))
    sp = N('GeometryNodeSetPosition'); L(gi.outputs['Geometry'], sp.inputs['Geometry']); L(out, sp.inputs['Position']); L(sp.outputs['Geometry'], go.inputs['Geometry']); return g
FURNG = fur_nodes()
FURB = lin('CE9C62') / BROWN
def add_fur(name, obj, V, Q, n, length, comb, color, width=.0032, lift=.72, K=4):
    """length(p, nrm) -> hair length, 0 = bare. comb(p) -> direction field. color(p, nrm) -> linear rgb."""
    T = np.concatenate([Q[:, [0, 1, 2]], Q[:, [0, 2, 3]]]); A, B, C = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]
    ar = np.linalg.norm(np.cross(B - A, C - A), axis=1) / 2; cen = (A + B + C) / 3
    VN = vnormals(V, Q); pr = ar * (length(cen, VN[T[:, 0]]) > .004); tri = rng.choice(len(T), n, p=pr / pr.sum())
    u, v = rng.random(n), rng.random(n); f = u + v > 1; u[f], v[f] = 1 - u[f], 1 - v[f]
    a, b, c = A[tri], B[tri], C[tri]; root = a + u[:, None] * (b - a) + v[:, None] * (c - a)
    nr = VN[T[tri, 0]] * (1-u-v)[:, None] + VN[T[tri, 1]] * u[:, None] + VN[T[tri, 2]] * v[:, None]; nr /= np.linalg.norm(nr, axis=1, keepdims=True)
    Ln = length(root, nr) * rng.uniform(.65, 1.15, n)
    cd = comb(root); cd = cd - (cd * nr).sum(1, keepdims=True) * nr; cd /= np.maximum(np.linalg.norm(cd, axis=1, keepdims=True), 1e-6)
    d0 = nr * lift + cd * .8 + rng.normal(0, .19, (n, 3)); d0 /= np.linalg.norm(d0, axis=1, keepdims=True); bend = cd * .35 - nr * .18
    t = np.linspace(0, 1, K)[None, :, None]; off = Ln[:, None, None] * (t * d0[:, None] + t * t * bend[:, None]) - .003 * nr[:, None]
    e1, e2 = b - a, c - a; fn = np.cross(e1, e2); fn /= np.linalg.norm(fn, axis=1, keepdims=True); tt = e1 / np.linalg.norm(e1, axis=1, keepdims=True); bb = np.cross(fn, tt)
    P = root[:, None] + off
    hc = bpy.data.hair_curves.new(name); hc.add_curves([K] * n)
    hc.attributes['position'].data.foreach_set('vector', P.astype(np.float32).ravel())
    rad = np.broadcast_to(np.array([1, .9, .62, .12])[None] * width / 2, (n, K)).astype(np.float32)
    x = hc.attributes.get('radius') or hc.attributes.new('radius', 'FLOAT', 'POINT'); x.data.foreach_set('value', rad.ravel())
    for i in range(3): hc.attributes.new(f'i{i}', 'INT', 'CURVE').data.foreach_set('value', T[tri, i].astype(np.int32))
    for k, val in (('w1', u), ('w2', v)): hc.attributes.new(k, 'FLOAT', 'CURVE').data.foreach_set('value', val.astype(np.float32))
    for k, ax in (('oa', tt), ('ob', bb), ('oc', fn)): hc.attributes.new(k, 'FLOAT', 'POINT').data.foreach_set('value', (off * ax[:, None]).sum(-1).astype(np.float32).ravel())
    c = color(root, nr); pale = sstep(.35, .62, c[:, 1:2] / c[:, :1]); c = np.clip(c * lerp(FURB, 1.08, pale), 0, .93); c = c * np.exp(rng.normal(0, .13, (n, 1)))
    cc = np.repeat(c[:, None], K, 1) * np.array([.80, .95, 1.06, 1.14])[None, :, None]
    hc.attributes.new('hcol', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.concatenate([cc, np.ones((n, K, 1))], -1).astype(np.float32).ravel())
    hc.materials.append(MAT['fur']); o = add_obj(name, hc); m = o.modifiers.new('Follow', 'NODES'); m.node_group = FURNG
    sid = [s.identifier for s in FURNG.interface.items_tree if s.name == 'Surface'][0]
    try: m[sid] = obj
    except Exception: getattr(m.properties.inputs, sid).value = obj
    return o

# ------------------------------------------------------------------ skin
log('meshing skin'); V, Q = mesh(d_skin, (-.72, -.80, -.03), (.84, 1.10, 2.34), H); N = vnormals(V, Q); log('skin verts', len(V))
def head_w(p): return softw(dict(h=d_head(p), b=np.minimum(d_chest(p), d_hips(p))), .10)['h']
def noise(p, f):   # cheap smooth variation
    return (np.sin(p[:, 0]*f+1.3*np.sin(p[:, 1]*f*.7)) + np.sin(p[:, 1]*f*1.1+1.7*np.sin(p[:, 2]*f*.8)) + np.sin(p[:, 2]*f*.9+1.1*np.sin(p[:, 0]*f*1.2))) / 3
def eye_d(p): return np.minimum(*[np.linalg.norm(p - np.array(sx(EYE_C, s)), axis=1) for s in (1, -1)])
def ear_inner(p):
    m = 0
    for s in (1, -1):
        R = ear_rot(s); q = (p - np.array(sx(EAR_C, s))) @ R
        m = np.maximum(m, sstep(1.0, .80, np.hypot((q[:, 0] + .012 * s) / .128, (q[:, 2] - .012) / .178)) * sstep(.045, .03, q[:, 1]) * sstep(1.88, 1.95, p[:, 2]))
    return m
def skin_color(p, n):
    h = head_w(p)[:, None]; mix = lambda a, b, t: a + (b - a) * np.asarray(t)[:, None]
    c = np.broadcast_to(BROWN, p.shape).copy()
    c = mix(c, DARK, .75 * sstep(1.62, 1.98, p[:, 2] + .25 * p[:, 1]))                       # darker crown
    c = mix(c, DARK, .55 * sstep(.05, .42, p[:, 1]) * sstep(1.9, 1.0, p[:, 2]))              # darker back
    c = mix(c, lin('B98348'), .6 * sstep(.35, .55, np.abs(p[:, 0]) + .15) * h[:, 0] * sstep(1.7, 1.45, p[:, 2]))  # warm cheeks
    tail = sstep(.45, .75, p[:, 1]); c = mix(c, DARK, .6 * tail)
    c = mix(c, lin('C99A62'), .55 * sstep(.13, .02, eye_d(p) - EYE_R))
    c = mix(c, DARK, .5 * sstep(.09, .03, np.abs(p[:, 0])) * sstep(-.40, -.52, p[:, 1]) * h[:, 0])
    # cream: lower muzzle, chin, throat, belly
    mz = 1.412 + .055 * np.clip(np.abs(p[:, 0]) / .26, 0, 1.4) ** 2 + .008 * noise(p, 40)
    cm = sstep(mz + .028, mz - .022, p[:, 2]) * sstep(-.18, -.34, p[:, 1]) * sstep(.40, .33, np.abs(p[:, 0]) + .012 * noise(p, 37)) * h[:, 0]
    be = np.hypot(p[:, 0] / .300, (p[:, 2] - .64) / .50) + .02 * noise(p, 30); cb = sstep(1.10, .84, be) * sstep(.0, -.12, p[:, 1]) * (1 - h[:, 0])
    c = mix(c, CREAM, np.maximum(cm, cb))
    c = mix(c, PINK, ear_inner(p))
    ft = sstep(.17, .11, p[:, 2]) * sstep(-.2, -.3, p[:, 1]); c = mix(c, DARK, .55 * ft)
    c = c * (1 + .10 * noise(p, 7)[:, None])
    c = mix(c, LINER, sstep(EYE_R + .020, EYE_R + .006, eye_d(p)))
    return c
def lip_d(p): return np.where((p[:, 1] < -.25) & (p[:, 2] > 1.05) & (p[:, 2] < 1.7), d_mouth2(p), 1.)
def skin_len(p, n):
    h = head_w(p); L = lerp(.047, .042, h) + .022 * h * np.exp(-(((np.abs(p[:, 0]) - .46) / .14) ** 2 + ((p[:, 2] - 1.36) / .16) ** 2))
    L = L * lerp(1, .55, sstep(-.42, -.60, p[:, 1]) * h) * lerp(1, .6, sstep(.12, .05, eye_d(p) - EYE_R)) * lerp(1, .42, sstep(.22, .12, p[:, 2]) * sstep(-.1, -.3, p[:, 1]))
    ear = np.maximum(sstep(.04, .0, np.minimum(*[np.where(p[:, 0]*s > 0, ell(p, sx(EAR_C, s), EAR_R, ear_rot(s)), 9) for s in (1, -1)])), 0) * sstep(1.84, 1.95, p[:, 2]); L = L * lerp(1, .62, ear)
    L = L * (1 - .55 * ear_inner(p))
    L = L * (1 - .6 * sstep(.15, .09, np.abs(p[:, 1] + .045 * sstep(1.5, 2., p[:, 2]))) * sstep(1.50, 1.62, p[:, 2]) * (1 - ear))      # flattened under the headband
    bare = (eye_d(p) < EYE_R + .012) | (lip_d(p) < .010 - .007 * sstep(.15, .22, np.abs(p[:, 0]))) | (np.abs(ell(p, NOSE_C, (.112, .058, .072))) < .004) | (ell(p, NOSE_C, (.112, .058, .072)) < 0) | (p[:, 2] < .022) | (d_uncarved(p) < -.02)
    return np.where(bare, 0, L)
col = skin_color(V, N); depth = -d_uncarved(V)
inside = sstep(.012, .030, depth) * (lip_d(V) < .04)
lipc = sstep(.016, .002, lip_d(V)) * (1 - .8 * sstep(.15, .22, np.abs(V[:, 0]))); col = lerp(col, lin('8A4A33'), (.75 * lipc)[:, None]); col = lerp(col, lin('5A1A1C'), inside[:, None]); col = lerp(col, lin('22090B'), (inside * sstep(.05, .17, depth))[:, None])
W = softw(dict(head=d_head_core(V), chest=d_chest(V), hips=d_hips(V), tail1=cap(V, *TAIL[0:2], *TAIL_R[0:2]), tail2=cap(V, *TAIL[1:3], *TAIL_R[1:3]), tail3=cap(V, *TAIL[2:4], *TAIL_R[2:4]),
    **{f'foot.{n}': d_foot(V, s) for n, s in (('L', 1), ('R', -1))}, **{f'ear.{n}': np.where(V[:, 0] * s > 0, ell(V, sx(EAR_C, s), EAR_R, ear_rot(s)), 9) for n, s in (('L', 1), ('R', -1))}), .11)
furry = (skin_len(V, N) > .004)[:, None]; pale = sstep(.35, .62, col[:, 1:2] / col[:, :1]); col = np.where(furry, np.clip(col * lerp(lin('CE9C62') / BROWN * .8, .95, pale), 0, .9), col)
skin = make('Hex_Body', V, Q, MAT['skin'], W); attr(skin, 'Col', col)
FM = face_mask(V)[:, None]; KEYS = {}
for k, n in (('closed', 'mouth_closed'), ('open', 'jaw_open'), ('oh', 'mouth_oh'), ('wide', 'smile_wide'), ('meh', 'mouth_meh')): KEYS[n] = lambda P, k=k: mouth_disp(P, M[k])
KEYS['jaw_side'] = lambda P: mouth_disp(P, M['rest'], .055)
def cheek(P):    # cheeks push up, for squints and grins
    d = sum(np.exp(-(((P - np.array((.30 * s, -.42, 1.44))) / np.array((.13, .2, .10))) ** 2).sum(1)) for s in (1, -1))[:, None]; return d * np.array([0, -.03, .035])
def puff(P): return np.exp(-(((P - np.array((.30, -.36, 1.38))) / np.array((.13, .2, .12))) ** 2).sum(1))[:, None] * np.array([.055, -.045, 0])
def brow(P, dz): return sum(np.exp(-(((P - np.array((.25 * s, -.38, 1.80))) / np.array((.15, .2, .075))) ** 2).sum(1)) for s in (1, -1))[:, None] * np.array([0, -.035, dz])
KEYS.update(cheek_up=cheek, cheek_puff=puff, brow_up=lambda P: brow(P, .05), brow_down=lambda P: brow(P, -.045))
def add_keys(o, V, mask, names=None):
    o.shape_key_add(name='Basis')
    for k, f in KEYS.items():
        if names and k not in names: continue
        s = o.shape_key_add(name=k, from_mix=False); s.slider_min = -1; s.data.foreach_set('co', (V + f(V) * mask).astype(np.float32).ravel())
add_keys(skin, V, FM); log('skin done')

def skin_comb(p):
    h = head_w(p)[:, None]; body = np.stack([p[:, 0] * .25, .25 + 0 * p[:, 0], -np.ones(len(p))], 1); hd = p - np.array(NOSE_C); hd /= np.linalg.norm(hd, axis=1, keepdims=True); hd[:, 2] -= .25 * sstep(1.5, 1.3, p[:, 2])
    c = body * (1 - h) + hd * h; t = (sstep(.4, .6, p[:, 1]) * (1 - h[:, 0]))[:, None]; u = sstep(.15, .45, p[:, 0])[:, None]; c = c * (1 - t) + (np.array([.25, 1, -.35]) * (1 - u) + np.array([1, .1, -.05]) * u) * t
    e = sstep(1.84, 1.95, p[:, 2])[:, None] * (np.abs(p[:, 0]) > .2)[:, None]; out = np.stack([np.sign(p[:, 0]) * .45, .2 + 0 * p[:, 0], 1 + 0 * p[:, 0]], 1); c = c * (1 - e) + out * e
    ft = (sstep(.2, .1, p[:, 2]) * sstep(-.1, -.25, p[:, 1]))[:, None]; return c * (1 - ft) + np.array([0, -1, -.2]) * ft
if HAIRS: add_fur('Hex_Fur_Body', skin, V, Q, HAIRS, skin_len, skin_comb, skin_color)

# ------------------------------------------------------------------ arms
FING = (-.050, .0, .050)
def arm_parts(s):
    sh, el, wr = (np.array(sx(c, s)) for c in (SH, EL, WR)); d = (wr - el) / np.linalg.norm(wr - el); side = np.cross(d, [0, 0, 1.]); side /= np.linalg.norm(side); up = np.cross(side, d); return sh, el, wr, d, side, up
def d_paw(p, s):
    sh, el, wr, d, side, up = arm_parts(s); q = ell(p, wr + d * .035, (.082, .082, .068), np.stack([side, d, up], 1))
    for a in FING: q = smin(q, cap(p, wr + d * .07 + side * a, wr + d * (.140 - 5 * a * a) + side * a * 1.25 - up * .02, .032, .028), .014)
    return q
def d_arm(p, s):
    sh, el, wr, *_ = arm_parts(s); return smin(smin(cap(p, sh, el, .118, .086), cap(p, el, wr, .086, .068), .07), d_paw(p, s), .05)
for n, s in (('L', 1), ('R', -1)):
    lo, hi = ((.0, -.72, .55), (.64, .06, 1.15)) if s > 0 else ((-.64, -.72, .55), (.0, .06, 1.15))
    f = lambda p, s=s: d_arm(p, s); A, AQ = mesh(f, lo, hi, .012); sh, el, wr, d, side, up = arm_parts(s)
    w = softw({f'arm.{n}': cap(A, sh, el, .118, .086), f'forearm.{n}': cap(A, el, wr, .086, .068), f'hand.{n}': d_paw(A, s)}, .09)
    def acol(p, nn, wr=wr, d=d): c = np.broadcast_to(BROWN, p.shape) * (1 + .10 * noise(p, 7)[:, None]); t = sstep(-.10, .06, (p - wr) @ d)[:, None]; return c + (DARK - c) * .7 * t
    o = make(f'Hex_Arm.{n}', A, AQ, MAT['skin'], w); attr(o, 'Col', acol(A, None))
    if HAIRS: add_fur(f'Hex_Fur_Arm.{n}', o, A, AQ, int(HAIRS * .075), lambda p, nn, wr=wr, d=d:   .042 * (1 - .74 * sstep(-.06, .07, (p - wr) @ d)), lambda p, el=el, wr=wr, sh=sh: np.where((p[:, 1] < el[1])[:, None], wr - el, el - sh), acol)
    CV, CF = [], []; 
    def claw(a, b, r):
        cv, cq = mesh(lambda p: cap(p, a, b, r, r * .35), np.minimum(a, b) - r * 1.6, np.maximum(a, b) + r * 1.6, r / 3.2, 2); CF.extend((cq + sum(map(len, CV))).tolist()); CV.append(cv)
    for a in FING: t = wr + d * (.142 - 5 * a * a) + side * a * 1.25 - up * .02; claw(t + d * .008, t + d * .026 - up * .012, .0135)
    make(f'Hex_Claws.{n}', np.concatenate(CV), CF, MAT['claw'], {f'hand.{n}': 1}); CV, CF = [], []
    for x, y, r in TOES: claw(foot_pt(x, y - .088, .066, s), foot_pt(x, y - .136, .042, s), .021)
    make(f'Hex_ToeClaws.{n}', np.concatenate(CV), CF, MAT['claw'], {f'foot.{n}': 1})
log('arms done')

# ------------------------------------------------------------------ nose, teeth, tongue
def d_nose(p):
    d = ell(p, NOSE_C, (.112, .058, .066)); d = smin(d, ell(p, (0, NOSE_C[1] + .012, NOSE_C[2] - .040), (.042, .045, .040)), .05)
    for s in (1, -1): d = smax(d, -ell(p, (.050 * s, NOSE_C[1] - .046, NOSE_C[2] - .018), (.022, .030, .014), rot(0, 25 * s, 0)), .016)
    return d
NV, NQ = mesh(d_nose, (-.15, -.75, 1.37), (.15, -.56, 1.60), .0075); make('Hex_Nose', NV, NQ, MAT['nose'], {'head': 1})
ty = float(ysurf(np.array([0.]), np.array([1.355]))[0])
def d_teeth(p):
    d = None
    for s in (1, -1):
        R = rot(-7, 2 * s, 5 * s); q = (p - np.array((.0350 * s, ty + .020, 1.343))) @ R; b = np.abs(q) - np.array((.0325, .017, .049)) + .017
        e = np.linalg.norm(np.maximum(b, 0), axis=1) + np.minimum(b.max(1), 0) - .017; d = e if d is None else np.minimum(d, e)
    return d
TV, TQ = mesh(d_teeth, (-.1, ty - .07, 1.26), (.1, ty + .07, 1.42), .0065); make('Hex_Teeth', TV, TQ, MAT['tooth'], {'head': 1})
TX = .058; tl = float(lips(np.array([TX]), M['rest'])[1][0]); ly = float(ysurf(np.array([TX]), np.array([tl]))[0]); log('tooth y', ty, 'lower lip y', ly, 'z', tl)
def d_tongue(p):
    d = cap(p * np.array([.62, 1, 1.]) + np.array([.38 * TX, 0, 0]), (TX, ly + .20, tl + .010), (TX, ly - .004, tl + .024), .034, .031)
    d = smin(d, ell(p, (TX, ly - .030, tl + .002), (.062, .034, .046), rot(-22)), .03)
    return smax(d, .004 - np.hypot(p[:, 0] - TX, (p[:, 2] - tl - .058)), .012)
GV, GQ = mesh(d_tongue, (TX - .12, ly - .12, tl - .09), (TX + .12, ly + .28, tl + .11), .0085)
tg = make('Hex_Tongue', GV, GQ, MAT['tongue'], {'tongue': 1}); lipP = np.array([[TX, ly, tl - .002]]); saved = dict(KEYS)
KEYS = {k: (lambda P, f=f, k=k: np.repeat(f(lipP), len(P), 0) + (np.array([.004, -.006, -.036]) if k in ('mouth_closed', 'mouth_meh') else 0)) for k, f in saved.items() if k in ('mouth_closed', 'jaw_open', 'mouth_oh', 'smile_wide', 'mouth_meh', 'jaw_side')}; add_keys(tg, GV, 1.); KEYS = saved

# ------------------------------------------------------------------ eyes, lids, glints
def lathe_x(profile, n=48, a0=0., a1=np.pi):
    """profile (r, theta) swept in phi around the eye's side to side axis."""
    ph = np.linspace(a0, a1, n); r, th = np.array(profile).T
    V = np.stack([r[:, None] * np.cos(ph), -r[:, None] * np.sin(ph) * np.cos(th)[:, None], r[:, None] * np.sin(ph) * np.sin(th)[:, None]], -1).reshape(-1, 3); m = len(r)
    F = [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(m - 1) for j in range(n - 1)]; return V, F
for n, s in (('L', 1), ('R', -1)):
    c = np.array(sx(EYE_C, s)); R = rot(rz=EYE_YAW * s); U, Vv = np.meshgrid(np.linspace(0, np.pi, 65), np.linspace(0, 2 * np.pi, 64, endpoint=False), indexing='ij')
    L = np.stack([np.sin(U) * np.cos(Vv), -np.cos(U), np.sin(U) * np.sin(Vv)], -1).reshape(-1, 3) * EYE_R; F = [(i * 64 + j, (i + 1) * 64 + j, (i + 1) * 64 + (j + 1) % 64, i * 64 + (j + 1) % 64) for i in range(64) for j in range(64)]
    e = make(f'Hex_Eye.{n}', L @ R.T + c, F, MAT['eye'], {f'eye.{n}': 1}); attr(e, 'ang', np.repeat(np.linspace(0, 180, 65), 64) / 90)
    ri, ro = EYE_R * 1.025, EYE_R * 1.105; rm, h = (ri + ro) / 2, (ro - ri) / 2
    for nm, sg in (('up', 1), ('lo', -1)):
        th = np.radians(np.linspace(118, 0, 26)); pr = [(ri, t) for t in th] + [(rm - h * np.cos(a), -h / rm * np.sin(a)) for a in np.linspace(0, np.pi, 9)[1:-1]] + [(ro, t) for t in th[::-1]]
        P, F = lathe_x([(r, t * sg) for r, t in pr]); lc = np.repeat([lerp(LINER, lerp(BROWN, DARK, .55), float(sstep(.02, .10, t)) if r > rm - 1e-6 else 0.) for r, t in pr], 48, 0)
        o = make(f'Hex_Lid_{nm}.{n}', P @ R.T + c, F, MAT['lid'], {f'lid_{nm}.{n}': 1}); attr(o, 'Col', lc)
        if HAIRS:
            LV = P @ R.T + c; LQ = np.array(F); top = np.repeat([1. if (r > ro - 1e-6 and abs(t) > .11) else 0. for r, t in pr], 48); pick = LQ[(top[LQ] > 0).all(1)]; front = pick[(LV[pick].mean(1) @ (R @ np.array([0, -1., 0])) > (c @ (R @ np.array([0, -1., 0]))) - .02)]
            add_fur(f'Hex_Fur_Lid_{nm}.{n}', o, LV, front, int(HAIRS * .028), lambda p, nn: np.full(len(p), .013), lambda p, k=sg: np.tile([0., .1, k * 1.], (len(p), 1)), lambda p, nn: np.tile(lerp(BROWN, DARK, .25), (len(p), 1)), width=.0032, lift=.5)
    GVs, GF = [], []
    for (ax, el, rad) in ((-20, 24, .030), (16, -20, .013)):          # same screen side on both eyes
        dr = rot(-el, 0, ax) @ np.array([0, -1., 0]); q = np.linalg.qr(np.stack([dr, [1, 0, 0], [0, 0, 1]], 1))[0]; k = 24; a = np.linspace(0, 2 * np.pi, k, endpoint=False); b0 = sum(map(len, GVs))
        ring = np.concatenate([(dr * EYE_R * 1.012 + rad * f * (np.cos(a)[:, None] * q[:, 1] + np.sin(a)[:, None] * q[:, 2])) for f in (1, .5)]); ring = ring / np.linalg.norm(ring, axis=1, keepdims=True) * EYE_R * 1.012
        GVs.append(np.concatenate([ring, [dr * EYE_R * 1.012]])); GF += [(b0 + i, b0 + (i + 1) % k, b0 + k + (i + 1) % k, b0 + k + i) for i in range(k)] + [(b0 + k + i, b0 + k + (i + 1) % k, b0 + 2 * k) for i in range(k)]
    g = make(f'Hex_Glint.{n}', np.concatenate(GVs) + c, GF, MAT['glint'], {f'glint.{n}': 1}); g.visible_shadow = False; g.visible_diffuse = False
log('face parts done')

# ------------------------------------------------------------------ headset
CUP = np.array((.592, .0, 1.500)); BAND_H, BAND_W = .535, .635
def sweep(cs, path, frames, closed=True):
    k = len(cs); V = np.concatenate([p + cs[:, :1] * a + cs[:, 1:] * b for p, (a, b) in zip(path, frames)]); m = len(path)
    F = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(m - 1) for j in range(k)]; return V, F + [tuple(range(k))[::-1], tuple((m - 1) * k + j for j in range(k))]
def rrect(w, h, r, n=6):
    a = np.linspace(0, np.pi / 2, n); o = []
    for q, (cx, cy) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))): o += [(cx * (w / 2 - r) + r * np.cos(t + q * np.pi / 2), cy * (h / 2 - r) + r * np.sin(t + q * np.pi / 2)) for t in a]
    return np.array(o)
def band(name, a0, a1, wfun, th, off, mt, n=72):
    Vs, Fs = [], []; A = np.linspace(a0, a1, n); k = None
    for i, a in enumerate(A):
        up = np.array((np.cos(a) * BAND_H, 0, np.sin(a) * BAND_W)); up /= np.linalg.norm(up); c = np.array((np.cos(a) * (BAND_W), CUP[1], CUP[2] + np.sin(a) * BAND_H)) + up * off
        e = max(1e-3, 1 - max(0, 1 - min(i, n - 1 - i) / 3) ** 2) ** .5 if mt is not None else 1; cs = rrect(wfun(a) * e, th * e, th * e * .46); k = len(cs); Vs.append(c + cs[:, :1] * np.array([0, 1, 0]) + cs[:, 1:] * up)
    V = np.concatenate(Vs); Fs = [(i * k + (j + 1) % k, i * k + j, (i + 1) * k + j, (i + 1) * k + (j + 1) % k) for i in range(n - 1) for j in range(k)] + [tuple(range(k)), tuple((n - 1) * k + j for j in range(k))[::-1]]
    return make(name, V, Fs, mt, {'headset_slip': 1})
band('Hex_Band', .10, np.pi - .10, lambda a: .125 + .115 * np.sin(a) ** 4, .050, .020, MAT['yellow'])
band('Hex_BandPad', .62, np.pi - .62, lambda a: .105 + .115 * np.sin(a) ** 4, .052, -.012, MAT['cushion'])
def lathe(name, prof, s, mt, n=64):
    """prof: (radius, outward) rings around the cup's sideways axis"""
    a = np.linspace(0, 2 * np.pi, n, endpoint=False); V = np.concatenate([np.stack([np.full(n, (CUP[0] + o) * s), CUP[1] + r * np.cos(a), CUP[2] + r * np.sin(a)], 1) for r, o in prof]); m = len(prof)
    F = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(m - 1) for j in range(n)] + [tuple(range(n))[::-1], tuple((m - 1) * n + j for j in range(n))]
    if s < 0: F = [f[::-1] for f in F]
    return make(name, V, F, mt, {'headset_slip': 1})
arc = lambda cx, cy, r, a0, a1, k=8: [(cx + r * np.cos(np.radians(a)), cy + r * np.sin(np.radians(a))) for a in np.linspace(a0, a1, k)]
S_PATH = [(50.23,0),(100.46,29),(100.46,37),(35.16,37),(28.23,49),(100.46,49),(100.46,87),(50.23,116),(0,87),(0,79),(65.3,79),(72.23,67),(0,67),(0,29)]
for n, s in (('L', 1), ('R', -1)):
    lathe(f'Hex_Cushion.{n}', arc(.118, -.045, .058, -170, 95, 18) + [(.10, .012)], s, MAT['cushion'])
    lathe(f'Hex_Cup.{n}', [(.10, -.02)] + arc(.146, .004, .030, -90, 0, 6) + arc(.128, .052, .048, 0, 80, 9) + [(.118, .098), (.112, .094)], s, MAT['yellow'])
    me = bpy.data.curves.new('s', 'CURVE'); me.dimensions = '2D'; me.fill_mode = 'BOTH'; me.extrude = .008; me.bevel_depth = .003; me.bevel_resolution = 2; sp = me.splines.new('POLY'); sp.points.add(len(S_PATH) - 1); sp.use_cyclic_u = True; k = .185 / 116
    for q, (x, y) in zip(sp.points, S_PATH): q.co = ((x - 50.23) * k, -(y - 58) * k, 0, 1)
    tmp = add_obj('tmp', me); bpy.context.view_layer.update(); m2 = bpy.data.meshes.new_from_object(tmp); P = np.array([v.co[:] for v in m2.vertices]); FF = [tuple(p.vertices) for p in m2.polygons]; bpy.data.objects.remove(tmp)
    # local x runs so the mark reads correctly from outside each ear: +X side sees +Y on its right
    W2 = np.stack([(CUP[0] + .098 + P[:, 2]) * s, CUP[1] + P[:, 0] * s, CUP[2] + P[:, 1]], 1); make(f'Hex_Mark.{n}', W2, FF, MAT['mark'], {'headset_slip': 1}, smooth=False)
# mic boom from Hex's right cup, sweeping to the corner of the mouth
B = np.array([(-.60, -.02, 1.42), (-.615, -.20, 1.30), (-.52, -.46, 1.215), (-.335, -.635, 1.215)]); t = np.linspace(0, 1, 40)[:, None]; path = (1-t)**3 * B[0] + 3*(1-t)**2*t * B[1] + 3*(1-t)*t*t * B[2] + t**3 * B[3]
def d_boom(p): return chain(p, path[::3].tolist(), [.0165] * len(path[::3]), .004)
BV, BQ = mesh(d_boom, path.min(0) - .04, path.max(0) + .04, .0085, 2); make('Hex_Boom', BV, BQ, MAT['ink'], {'headset_slip': 1})
md = path[-1] - path[-4]; md /= np.linalg.norm(md); MV, MQ = mesh(lambda p: cap(p, path[-1] - md * .03, path[-1] + md * .045, .044, .044), path[-1] - .13, path[-1] + .13, .01); make('Hex_Mic', MV, MQ, MAT['cushion'], {'headset_slip': 1})
RV, RQ = mesh(lambda p: smax(cap(p, path[-1] - md * .10, path[-1] + md * .10, .0465, .0465), np.abs((p - path[-1]) @ md + .024) - .011, .006), path[-1] - .13, path[-1] + .13, .0065); make('Hex_MicRing', RV, RQ, MAT['yellow'], {'headset_slip': 1})

# ------------------------------------------------------------------ leaf prop (sticks out of the mouth corner)
LA = np.array((.10, -.60, 1.352)); u, v = np.meshgrid(np.linspace(0, 1, 25), np.linspace(-1, 1, 11), indexing='ij'); wd = .115 * np.sin(np.pi * np.clip(u, 0, 1) ** .8) ** .8 * (1 - .25 * u)
X = u * .42; Lf = np.stack([X, wd * v, .05 * np.sin(u * 3) + .035 * np.abs(v) * np.sin(np.pi * u) - .06 * u * u], -1).reshape(-1, 3); LR = rot(0, 16, -38) @ rot(68, 0, 0); LFc = [(i * 11 + j, (i + 1) * 11 + j, (i + 1) * 11 + j + 1, i * 11 + j + 1) for i in range(24) for j in range(10)]
lf = make('Hex_Leaf', Lf @ LR.T + LA, LFc, MAT['leaf'], {'leaf': 1}); vein = np.minimum(np.abs(v), .55 * np.abs(((u * 6 + np.abs(v) * .9) % 1) - .5) * 2 + .12).ravel(); attr(lf, 'Col', lerp(lin('B9DB62'), lin('4F9A2E'), sstep(.06, .20, vein)[:, None])); lf.modifiers.new('Solid', 'SOLIDIFY').thickness = .008
log('parts done')

# ------------------------------------------------------------------ rig
ad = bpy.data.armatures.new('HexRig'); rig = add_obj('HexRig', ad); bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT')
def bone(n, at, parent=None, yaw=0):
    b = ad.edit_bones.new(n); b.head = at; b.tail = Vector(at) + Matrix.Rotation(np.radians(yaw), 3, 'Z') @ Vector((0, .12, 0)); b.roll = 0
    if parent: b.parent = ad.edit_bones[parent]
bone('root', (0, 0, 0)); bone('squash', (0, 0, 0), 'root'); bone('hips', (0, .06, .42), 'squash'); bone('chest', (0, .03, .80), 'hips'); bone('head', (0, .0, 1.17), 'chest')
bone('tail1', TAIL[0], 'hips'); bone('tail2', TAIL[1], 'tail1'); bone('tail3', TAIL[2], 'tail2'); bone('headset', tuple(CUP * (0, 1, 1)), 'head'); bone('headset_slip', tuple(CUP * (0, 1, 1)), 'headset'); bone('tongue', (TX, ly + .1, tl), 'head'); bone('leaf', tuple(LA), 'head')
for n, s in (('L', 1), ('R', -1)):
    bone(f'arm.{n}', sx(SH, s), 'chest'); bone(f'forearm.{n}', sx(EL, s), f'arm.{n}'); bone(f'hand.{n}', sx(WR, s), f'forearm.{n}'); bone(f'foot.{n}', sx(FOOT_A, s), 'squash'); bone(f'ear.{n}', sx((.31, .08, 1.88), s), 'head')
    for b in ('eye', 'lid_up', 'lid_lo'): bone(f'{b}.{n}', sx(EYE_C, s), 'head', EYE_YAW * s)
    bone(f'glint.{n}', sx(EYE_C, s), 'head')
bpy.ops.object.mode_set(mode='OBJECT')
for b in rig.pose.bones: b.rotation_mode = 'XYZ'
for o in COL.objects:
    if o.type == 'MESH':
        o.parent = rig; m = o.modifiers.new('Rig', 'ARMATURE'); m.object = rig
        if len(o.modifiers) > 1: o.modifiers.move(len(o.modifiers) - 1, 0)
    elif o.type == 'CURVES': o.parent = rig
PROPS = dict(jaw_open=(0, 0, 1), mouth_closed=(0, 0, 1), mouth_oh=(0, 0, 1), smile_wide=(0, -.5, 1), mouth_meh=(0, 0, 1), jaw_side=(0, -1, 1), cheek_up=(0, 0, 1), cheek_puff=(0, 0, 1), brow_up=(0, 0, 1), brow_down=(0, 0, 1),
    tongue_out=(1, 0, 1.4), lid_up_L=(.0, -.2, 1), lid_up_R=(.10, -.2, 1), lid_lo_L=(0, 0, 1), lid_lo_R=(0, 0, 1), lid_tilt_L=(10, -30, 30), lid_tilt_R=(10, -30, 30),
    eye_L_x=(-6, -45, 45), eye_L_y=(4, -30, 30), eye_R_x=(10, -45, 45), eye_R_y=(-2, -30, 30), headset_slip=(0, 0, 1), squash=(0, -.5, .6), leaf=(0, 0, 1), glint=(1, 0, 1))
for k, (d, a, b) in PROPS.items(): rig[k] = float(d); rig.id_properties_ui(k).update(min=float(a), max=float(b), soft_min=float(a), soft_max=float(b), default=float(d))
def drive(owner, path, idx, expr, *vars_):
    fc = owner.driver_add(path, idx) if idx is not None else owner.driver_add(path); d = fc.driver; d.type = 'SCRIPTED'
    for i, v in enumerate(vars_): x = d.variables.new(); x.name = 'abc'[i]; x.targets[0].id = rig; x.targets[0].data_path = f'["{v}"]'
    d.expression = expr
for o in (skin, tg):
    for k in o.data.shape_keys.key_blocks[1:]: drive(o.data.shape_keys, f'key_blocks["{k.name}"].value', None, 'a', k.name)
PB = rig.pose.bones; D = '*0.0174533'
for n, s in (('L', 1), ('R', -1)):
    drive(PB[f'eye.{n}'], 'rotation_euler', 2, 'a' + D, f'eye_{n}_x'); drive(PB[f'eye.{n}'], 'rotation_euler', 0, '-a' + D, f'eye_{n}_y')
    drive(PB[f'lid_up.{n}'], 'rotation_euler', 0, '(-56+72*a)' + D, f'lid_up_{n}'); drive(PB[f'lid_lo.{n}'], 'rotation_euler', 0, '(66-50*a)' + D, f'lid_lo_{n}')
    drive(PB[f'lid_up.{n}'], 'rotation_euler', 1, ('a' if s > 0 else '-a') + D, f'lid_tilt_{n}')
    for i in range(3): drive(PB[f'glint.{n}'], 'scale', i, 'max(a,0.001)', 'glint')
for i in range(3): drive(PB['leaf'], 'scale', i, 'max(a,0.001)', 'leaf')
drive(PB['tongue'], 'location', 1, '(1-a)*0.13', 'tongue_out')
drive(PB['headset_slip'], 'rotation_euler', 0, '(6+69*a)' + D, 'headset_slip'); drive(PB['headset_slip'], 'location', 1, '-0.035*a', 'headset_slip'); drive(PB['headset_slip'], 'location', 2, '0.01+0.03*a', 'headset_slip')
for i, e in ((0, '1/sqrt(1+a)'), (1, '1/sqrt(1+a)'), (2, '1+a')): drive(PB['squash'], 'scale', i, e, 'squash')
PB['headset'].rotation_euler = (0, np.radians(6), np.radians(2))
bpy.context.scene.render.engine = 'CYCLES'; bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=OUT, compress=True); log('saved', OUT, round(os.path.getsize(OUT) / 1e6, 1), 'MB')
