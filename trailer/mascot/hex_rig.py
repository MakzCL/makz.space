"""Helpers for posing and keyframing Hex.  See RIG.md for every control and range.

    import sys; sys.path.insert(0, '.../trailer/mascot'); import hex_rig
    hexq = hex_rig.load(fur=True)            # append into the current scene
    hexq.pose('neutral'); hexq.blink(24); hexq.look_at((0, -5, 1.6), frame=30)
Frames are optional everywhere: pass frame=N to keyframe, leave it out to just set the value."""
import os, math, bpy
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__))
DEG = math.pi / 180

# face properties; anything not named falls back to the rest value stored on the rig
EXPRESSIONS = {
    'neutral': {},
    'smile': dict(smile_wide=.8, cheek_up=.6, lid_lo_L=.25, lid_lo_R=.25),
    'joy': dict(smile_wide=.7, jaw_open=.75, cheek_up=1, lid_lo_L=.55, lid_lo_R=.55, lid_up_L=.22, lid_up_R=.22),
    'chew': dict(mouth_closed=1, cheek_puff=1, leaf=1, tongue_out=0, eye_L_x=14, eye_L_y=9, eye_R_x=12, eye_R_y=-4, lid_up_L=.10, lid_up_R=.30),
    'half_blink': dict(lid_up_L=.52, lid_up_R=.80, lid_lo_L=.10, lid_lo_R=.15, mouth_closed=.55),
    'closed_eyes': dict(lid_up_L=1, lid_up_R=1, lid_lo_L=.95, lid_lo_R=.95),
    'shocked': dict(mouth_oh=1, brow_up=1, lid_up_L=-.2, lid_up_R=-.2, tongue_out=0, eye_L_x=-14, eye_R_x=14, eye_L_y=0, eye_R_y=0),
    'unsure': dict(mouth_meh=1, brow_up=.4, tongue_out=0, eye_L_x=6, eye_R_x=30, eye_L_y=2, eye_R_y=2),
    'determined': dict(mouth_closed=.9, brow_down=1, lid_up_L=.36, lid_up_R=.36, lid_tilt_L=-14, lid_tilt_R=-14, tongue_out=0, eye_L_x=-14, eye_R_x=14, eye_L_y=2, eye_R_y=2),
    'blep': dict(mouth_closed=1, tongue_out=1.2),
}
# body: bone -> euler degrees (world axes: x nods forward, y rolls, z turns to Hex's left) or ('loc', x, y, z)
POSES = {      # arms: (upper arm direction, forearm direction, twist[, stretch])
    'neutral': {'head': (2, 5, 0), 'ear.L': (0, 4, 0), 'ear.R': (0, 3, 0)},
    'wave': {'head': (0, -7, 6), 'chest': (0, -4, 0), 'arm.L': ((1, -.45, -.05), (.75, -.4, .8), 20, 1.18), 'hand.L': (0, 12, 0), 'ear.L': (0, 8, 0)},
    'shocked': {'head': (-7, 0, 0), 'chest': (-6, 0, 0), 'arm.L': ((1, -.3, .1), (.35, -.45, 1), 0), 'arm.R': ((-1, -.3, .1), (-.35, -.45, 1), 0), 'ear.L': (0, -14, 0), 'ear.R': (0, 14, 0)},
    'dance': {'hips': (0, -9, 8), 'chest': (0, 13, -14), 'head': (-4, -14, 10), 'arm.L': ((1, -.3, .35), (.35, -.35, 1), 0), 'arm.R': ((-1, -.3, -.25), (-.9, -.6, -.1), 0), 'foot.R': (-20, 0, -6), 'tail1': (0, 0, 20), 'tail2': (0, 0, 14)},
    'hero': {'hips': (0, 0, 4), 'chest': (0, -3, 2), 'head': (0, 7, 4), 'arm.L': ((1, -.45, .05), (.7, -.4, .95), 20, 1.18), 'ear.L': (0, 8, 0), 'ear.R': (0, 4, 0), 'tail1': (0, 0, -24)},
    'slipped': {'head': (4, -7, 0), 'arm.L': ((.9, -.4, -.35), (.3, -.7, .55), 0), 'arm.R': ((-.9, -.4, -.35), (-.3, -.7, .55), 0)},
}

class Hex:
    def __init__(self, rig): self.rig, self.rest = rig, {k: rig.id_properties_ui(k).as_dict()['default'] for k in rig.keys() if isinstance(rig[k], float)}
    @property
    def objects(self): return [o for c in self.rig.users_collection for o in c.objects]
    # -- low level
    def set(self, frame=None, **props):
        """Set face properties, for example hexq.set(jaw_open=.5, eye_L_x=20, frame=12)."""
        for k, v in props.items():
            if k not in self.rest: raise KeyError(f'{k}: unknown control, see RIG.md')
            self.rig[k] = float(v)
            if frame is not None: self.rig.keyframe_insert(f'["{k}"]', frame=frame)
        self.rig.update_tag()
    def bone(self, name, rot=None, loc=None, scale=None, frame=None):
        """Euler degrees / units, in world aligned axes at rest."""
        b = self.rig.pose.bones[name]
        for path, v in (('rotation_euler', rot and [a * DEG for a in rot]), ('location', loc), ('scale', scale)):
            if v is not None:
                setattr(b, path, v)
                if frame is not None: b.keyframe_insert(path, frame=frame)
    def arm(self, side, upper, fore, twist=0, frame=None, stretch=1.):
        """Point an arm: upper and fore are directions in chest space (+X = Hex's left, -Y = front, +Z = up).
        stretch scales the whole arm, 1.0 to 1.25 reads as cartoon reach."""
        self.bone(f'arm.{side}', scale=(stretch,) * 3, frame=frame)
        B = self.rig.data.bones; sh, el, wr = (B[f'{n}.{side}'].head_local for n in ('arm', 'forearm', 'hand'))
        q1 = (el - sh).rotation_difference(Vector(upper)); q2 = (wr - el).rotation_difference(q1.inverted() @ Vector(fore))
        if twist: q2 = Matrix.Rotation(twist * DEG, 3, q1.inverted() @ Vector(fore)).to_quaternion() @ q2
        for n, q in ((f'arm.{side}', q1), (f'forearm.{side}', q2)):
            b = self.rig.pose.bones[n]; b.rotation_euler = q.to_euler('XYZ', b.rotation_euler)
            if frame is not None: b.keyframe_insert('rotation_euler', frame=frame)
    # -- high level
    def expression(self, name, frame=None, amount=1., **extra):
        """Set every face control: the named preset, mixed from rest by amount, then any overrides."""
        e = EXPRESSIONS[name]; self.set(frame=frame, **{k: r + (e.get(k, r) - r) * amount for k, r in self.rest.items() if k not in ('squash', 'headset_slip')}); self.set(frame=frame, **extra)
    def pose(self, name, frame=None, amount=1.):
        """Set all body bones to a named pose (bones not in the pose go to rest)."""
        p = POSES[name]
        for b in self.rig.pose.bones:
            if b.name in ('root', 'headset', 'headset_slip', 'tongue', 'leaf', 'squash') or b.name.split('.')[0] in ('eye', 'lid_up', 'lid_lo', 'glint'): continue
            v = p.get(b.name, (0, 0, 0))
            if b.name.startswith(('arm.', 'forearm.')) and f'arm.{b.name[-1]}' in p:      # arms are given as directions
                if b.name.startswith('arm.'):
                    u, f, tw, *st = p[b.name]; B = self.rig.data.bones; sh, el, wr = (B[f'{n}.{b.name[-1]}'].head_local for n in ('arm', 'forearm', 'hand'))
                    mix = lambda a, c: (a.normalized() * (1 - amount) + Vector(c).normalized() * amount); self.arm(b.name[-1], mix(el - sh, u), mix(wr - el, f), tw * amount, frame, 1 + ((st[0] if st else 1) - 1) * amount)
                continue
            self.bone(b.name, rot=[a * amount for a in v], loc=(0, 0, 0), scale=(1, 1, 1), frame=frame)
    def blink(self, frame, close=2, hold=1, open_=3, lag=0):
        """Full blink keyed around frame; lag delays Hex's right eye for a derpy double blink."""
        for s, d in (('L', 0), ('R', lag)):
            up, lo = f'lid_up_{s}', f'lid_lo_{s}'; u0, l0 = self.rig[up], self.rig[lo]; f = frame + d
            for fr, u, l in ((f, u0, l0), (f + close, 1, .95), (f + close + hold, 1, .95), (f + close + hold + open_, u0, l0)): self.set(frame=fr, **{up: u, lo: l})
    def look_at(self, target, frame=None, drift_L=(0, 0), drift_R=(0, 0)):
        """Aim both eyes at a world point. drift_* adds (x, y) degrees so one eye can wander off."""
        bpy.context.view_layer.update(); pb = self.rig.pose.bones; H = self.rig.matrix_world @ pb['head'].matrix @ pb['head'].bone.matrix_local.inverted()
        for s, dr in (('L', drift_L), ('R', drift_R)):
            b = pb[f'eye.{s}'].bone.matrix_local; v = (H @ b).inverted() @ Vector(target)
            self.set(frame=frame, **{f'eye_{s}_x': max(-45, min(45, math.degrees(math.atan2(v.x, -v.y)) + dr[0])), f'eye_{s}_y': max(-30, min(30, math.degrees(math.atan2(v.z, math.hypot(v.x, v.y))) + dr[1]))})
    def chew(self, start, end, period=8, amount=1.):
        """Sideways cud-like chew loop, keyed four times per period."""
        f, i = start, 0
        while f <= end: self.set(frame=f, jaw_side=amount * (0, .8, 0, -.8)[i % 4], jaw_open=amount * (.0, .10, .22, .10)[i % 4]); f += period / 4; i += 1
    def slip_headset(self, v, frame=None): self.set(frame=frame, headset_slip=v)
    def show_fur(self, on=True):
        for o in self.objects:
            if o.type == 'CURVES': o.hide_render = not on; o.hide_viewport = not on

def load(path=os.path.join(HERE, 'hex.blend'), fur=True, scene=None):
    scene = scene or bpy.context.scene
    with bpy.data.libraries.load(path, link=False) as (src, dst): dst.collections = ['Hex']
    col = dst.collections[0]; scene.collection.children.link(col); h = Hex(next(o for o in col.objects if o.type == 'ARMATURE'))
    h.show_fur(fur); setup_render(scene); return h

def setup_render(scene=None, samples=None, threads=3):
    """The look the stills were approved with: Cycles CPU, ribbon hair, Khronos neutral view so SEND Yellow stays yellow."""
    s = scene or bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = samples or 32; c.use_adaptive_sampling = True; c.adaptive_threshold = .03
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 2; c.caustics_reflective = c.caustics_refractive = False
    s.cycles_curves.shape = 'RIBBONS'; s.render.threads_mode = 'FIXED'; s.render.threads = threads; s.render.use_persistent_data = True
    s.view_settings.view_transform = 'Khronos PBR Neutral'; s.view_settings.look = 'None'; s.render.resolution_percentage = 100
