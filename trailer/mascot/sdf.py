"""Small signed distance field toolkit: primitives, smooth blends, surface nets meshing, projection."""
import numpy as np

def smin(a, b, k):
    h = np.clip(k - np.abs(a - b), 0, None) / k
    return np.minimum(a, b) - h * h * k * .25
def smax(a, b, k): return -smin(-a, -b, k)
def lerp(a, b, t): return a + (b - a) * t
def sstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def rot(rx=0, ry=0, rz=0):
    """World matrix Rz*Ry*Rx, degrees."""
    rx, ry, rz = np.radians([rx, ry, rz]); c, s = np.cos, np.sin
    X = np.array([[1,0,0],[0,c(rx),-s(rx)],[0,s(rx),c(rx)]])
    Y = np.array([[c(ry),0,s(ry)],[0,1,0],[-s(ry),0,c(ry)]])
    Z = np.array([[c(rz),-s(rz),0],[s(rz),c(rz),0],[0,0,1]])
    return Z @ Y @ X

def ell(p, c, r, R=None):
    q = p - np.asarray(c, p.dtype)
    if R is not None: q = q @ np.asarray(R, p.dtype)       # world to local
    r = np.asarray(r, p.dtype)
    k0 = np.sqrt((q / r * (q / r)).sum(-1)); k1 = np.sqrt((q / (r * r) * (q / (r * r))).sum(-1))
    return k0 * (k0 - 1) / np.maximum(k1, 1e-6)

def cap(p, a, b, r1, r2):
    a, b = np.asarray(a, p.dtype), np.asarray(b, p.dtype); ab = b - a
    t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1)
    return np.sqrt(((p - a - t[..., None] * ab) ** 2).sum(-1)) - (r1 + (r2 - r1) * t)

def chain(p, pts, rad, k=.05):
    d = None
    for i in range(len(pts) - 1):
        c = cap(p, pts[i], pts[i + 1], rad[i], rad[i + 1]); d = c if d is None else smin(d, c, k)
    return d

def grad(f, p, e=2e-3):
    g = np.empty_like(p)
    for i in range(3):
        o = np.zeros(3, p.dtype); o[i] = e; g[:, i] = (f(p + o) - f(p - o)) / (2 * e)
    return g

def mesh(f, lo, hi, h, smooth=4):
    """Surface nets + projection. Returns verts (N,3) and quads (M,4)."""
    lo, hi = np.array(lo, np.float32), np.array(hi, np.float32)
    n = np.ceil((hi - lo) / h).astype(int) + 1
    ax = [lo[i] + h * np.arange(n[i], dtype=np.float32) for i in range(3)]
    F = np.empty(n, np.float32)
    for s in range(0, n[0], 12):                              # slabs keep memory low
        g = np.stack(np.meshgrid(ax[0][s:s + 12], ax[1], ax[2], indexing='ij'), -1)
        F[s:s + 12] = f(g.reshape(-1, 3)).reshape(g.shape[:3])
    S = F < 0
    c = np.zeros(n - 1, np.int8)
    for i in (0, 1):
        for j in (0, 1):
            for k in (0, 1): c += S[i:n[0]-1+i, j:n[1]-1+j, k:n[2]-1+k]
    A = np.argwhere((c > 0) & (c < 8)); idx = np.full(n - 1, -1, np.int64); idx[tuple(A.T)] = np.arange(len(A))
    acc = np.zeros((len(A), 3)); cnt = np.zeros(len(A))
    for d in range(3):
        o = [x for x in range(3) if x != d]
        for i in (0, 1):
            for j in (0, 1):
                a = A.copy(); a[:, o[0]] += i; a[:, o[1]] += j; b = a.copy(); b[:, d] += 1
                fa, fb = F[tuple(a.T)], F[tuple(b.T)]; m = (fa < 0) != (fb < 0)
                t = np.where(m, fa / np.where(m, fa - fb, 1), 0); q = a.astype(float); q[:, d] += t
                acc[m] += q[m]; cnt[m] += 1
    V = lo + h * acc / cnt[:, None]
    quads = []
    for d in range(3):
        u, v = (d + 1) % 3, (d + 2) % 3
        sl = [slice(1, -1)] * 3; sl[d] = slice(0, -1); s2 = list(sl); s2[d] = slice(1, None)
        a, b = S[tuple(sl)], S[tuple(s2)]
        for flip, mask in ((False, a & ~b), (True, ~a & b)):
            E = np.argwhere(mask); off = np.ones(3, int); off[d] = 0; E = E + off
            def cell(du, dv):
                q = E.copy(); q[:, u] += du; q[:, v] += dv; return idx[tuple(q.T)]
            Q = np.stack([cell(-1, -1), cell(0, -1), cell(0, 0), cell(-1, 0)], 1)
            quads.append(Q[:, ::-1] if flip else Q)
    Q = np.concatenate(quads); Q = Q[(Q >= 0).all(1)]
    V = V.astype(np.float64)
    def project(V, it=2):
        for _ in range(it):
            g = grad(f, V); d = f(V); g2 = (g * g).sum(1)
            V = V - np.clip(d / np.maximum(g2, .05), -h, h)[:, None] * g
        return V
    V = project(V, 2)
    I = np.concatenate([Q[:, [0, 1]], Q[:, [1, 2]], Q[:, [2, 3]], Q[:, [3, 0]]]); I = np.concatenate([I, I[:, ::-1]])
    deg = np.bincount(I[:, 0], minlength=len(V)).astype(float)
    for _ in range(smooth):
        M = np.stack([np.bincount(I[:, 0], V[I[:, 1], i], len(V)) for i in range(3)], 1) / deg[:, None]
        V = project(V + .6 * (M - V), 1)
    return V, Q

def vnormals(V, Q):
    a = V[Q[:, 2]] - V[Q[:, 0]]; b = V[Q[:, 3]] - V[Q[:, 1]]; n = np.cross(a, b); N = np.zeros_like(V)
    for i in range(4): np.add.at(N, Q[:, i], n)
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
