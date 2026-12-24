"""Bộ dựng khối cho văn phòng: mỗi khối tự mang màu, chất liệu, pháp tuyến và hướng vân gỗ."""
import math, random, contextlib
import numpy as np
MATTE, SATIN, GLOSS, METAL, WOOD, CLOTH, LAMP, LEAF = range(8)
rnd = random.Random(4)
def rgb(h): h = h.lstrip('#'); h = ''.join(x * 2 for x in h) if len(h) == 3 else h; return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
def shade(h, k): return tuple(min(1, max(0, c * k)) for c in (rgb(h) if isinstance(h, str) else h))
def vary(h, a=.05): return shade(h, 1 + rnd.uniform(-a, a))
class Part:
    def __init__(s, name, pivot): s.name, s.pivot = name, pivot; s.v, s.f, s.n, s.uv, s.c, s.m = [], [], [], [], [], []
parts = {}; quads = []; lights = []; cur = ['static']; M = [np.eye(4)]; parts['static'] = Part('static', (0, 0, 0))
def mat(t=(0, 0, 0), rz=0, rx=0, ry=0, s=1):
    c, k = math.cos, math.sin; Z = np.array([[c(rz), -k(rz), 0], [k(rz), c(rz), 0], [0, 0, 1]]); X = np.array([[1, 0, 0], [0, c(rx), -k(rx)], [0, k(rx), c(rx)]]); Y = np.array([[c(ry), 0, k(ry)], [0, 1, 0], [-k(ry), 0, c(ry)]])
    m = np.eye(4); m[:3, :3] = Z @ Y @ X * s; m[:3, 3] = t; return m
@contextlib.contextmanager
def at(x=0, y=0, z=0, rz=0, rx=0, ry=0, s=1): M.append(M[-1] @ mat((x, y, z), rz, rx, ry, s)); yield; M.pop()
def world(p): return (M[-1] @ np.array([*p, 1.]))[:3]
@contextlib.contextmanager
def part(name, pivot=(0, 0, 0)):
    parts[name] = Part(name, tuple(float(x) for x in world(pivot))); cur.append(name); yield; cur.pop()
def add(V, F, col, m=MATTE, angle=50, convex=False, uv=None):
    V = np.asarray(V, float); col = rgb(col) if isinstance(col, str) else col
    if convex:
        c = V.mean(0); G = []
        for f in F: p = V[list(f)]; n = np.cross(p[1] - p[0], p[2] - p[0]); n = n if np.linalg.norm(n) > 1e-12 else np.cross(p[2] - p[0], p[-1] - p[0]); G.append(f if n @ (p.mean(0) - c) >= 0 else f[::-1])
        F = G
    L = V; W = (M[-1][:3, :3] @ V.T).T + M[-1][:3, 3]; P = parts[cur[-1]]; off = len(P.v); fn = []; keep = []
    for f in F:
        p = W[list(f)]; n = sum(np.cross(p[i] - p[0], p[i + 1] - p[0]) for i in range(1, len(f) - 1)); a = np.linalg.norm(n)
        if a > 1e-12: keep.append(tuple(f)); fn.append((n / a, a))
    F = keep; key = {}; vid = [key.setdefault((round(x * 5000), round(y * 5000), round(z * 5000)), len(key)) for x, y, z in W]; at_v = {}
    for i, f in enumerate(F):
        for j in f: at_v.setdefault(vid[j], []).append(i)
    ca = math.cos(math.radians(angle)); P.v += W.tolist(); lo, hi = L.min(0), L.max(0); size = hi - lo; order = np.argsort(-size); ou, ov = rnd.random() * 7, rnd.random() * 7
    for i, f in enumerate(F):
        n0 = fn[i][0]; P.f.append([off + j for j in f]); N = []
        for j in f:
            s = sum((fn[k][0] * fn[k][1] for k in at_v[vid[j]] if fn[k][0] @ n0 > ca), np.zeros(3)); N.append((s / max(1e-12, np.linalg.norm(s))).tolist())
        P.n.append(N); P.c.append(col); P.m.append(m)
        if uv is not None: P.uv.append([list(uv(L[j])) for j in f])
        else:
            q = L[list(f)]; ln = np.abs(np.cross(q[1] - q[0], q[2] - q[0])); ax = [a for a in order if a != int(np.argmax(ln))][:2]; P.uv.append([[L[j][ax[0]] + ou, L[j][ax[1]] + ov] for j in f])
def box(c, s, col, m=MATTE, b=.008, **k):
    h = np.array(s) / 2; b = min(b, h.min() * .9); V = []; ix = {}
    for sx in (-1, 1):
        for sy in (-1, 1):
            for sz in (-1, 1):
                for a in range(3): p = np.array([sx, sy, sz]) * (h - b); p[a] = (sx, sy, sz)[a] * h[a]; ix[sx, sy, sz, a] = len(V); V.append(p + c)
    F = []
    for a in range(3):
        o = [x for x in range(3) if x != a]
        for s0 in (-1, 1):
            q = []
            for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1)): k3 = [0] * 3; k3[a] = s0; k3[o[0]] = u; k3[o[1]] = v; q.append(ix[(*k3, a)])
            F.append(q)
        for u in (-1, 1):
            for v in (-1, 1):
                k1 = [0] * 3; k1[o[0]] = u; k1[o[1]] = v; k2 = list(k1); k1[a] = -1; k2[a] = 1; F.append([ix[(*k1, o[0])], ix[(*k2, o[0])], ix[(*k2, o[1])], ix[(*k1, o[1])]])
    for sx in (-1, 1):
        for sy in (-1, 1):
            for sz in (-1, 1): F.append([ix[sx, sy, sz, a] for a in range(3)])
    add(V, F, col, m, convex=True, **k)
def soft(c, s, col, r=.05, m=CLOTH, puff=0):
    h = np.array(s) / 2; r = min(r, h.min() * .98); V = []; F = []; ix = {}; g = [sorted({-h[a], -h[a] + r * .3, -h[a] + r * .7, -h[a] + r, 0., h[a] - r, h[a] - r * .7, h[a] - r * .3, h[a]}) for a in range(3)]
    def vid(p):
        q = tuple(round(x, 6) for x in p)
        if q not in ix:
            i = np.clip(p, -(h - r), h - r); d = np.array(p) - i; o = i + r * d / max(1e-9, np.linalg.norm(d)); w = np.prod([1 - (p[a] / h[a]) ** 2 if abs(abs(p[a]) - h[a]) > 1e-6 else 1 for a in range(3)]) * (sum(abs(abs(p[a]) - h[a]) < 1e-6 for a in range(3)) == 1); o = o + puff * w * d / max(1e-9, np.linalg.norm(d)); ix[q] = len(V); V.append(o + c)
        return ix[q]
    for a in range(3):
        o = [x for x in range(3) if x != a]
        for sg in (-1, 1):
            for i in range(len(g[o[0]]) - 1):
                for j in range(len(g[o[1]]) - 1):
                    q = []
                    for di, dj in ((0, 0), (1, 0), (1, 1), (0, 1)): p = [0] * 3; p[a] = sg * h[a]; p[o[0]] = g[o[0]][i + di]; p[o[1]] = g[o[1]][j + dj]; q.append(vid(p))
                    F.append(q)
    add(V, F, col, m, 80, True)
def lathe(c, prof, col, m=MATTE, seg=28, sx=1, sy=1, angle=50, caps=True):
    V, F = [], []; n = len(prof)
    for r, z in prof: V += [(c[0] + sx * r * math.cos(t * 2 * math.pi / seg), c[1] + sy * r * math.sin(t * 2 * math.pi / seg), c[2] + z) for t in range(seg)]
    for i in range(n - 1): F += [[i * seg + t, i * seg + (t + 1) % seg, (i + 1) * seg + (t + 1) % seg, (i + 1) * seg + t] for t in range(seg)]
    if caps:
        if prof[0][0] > 1e-4: F.append(list(range(seg))[::-1])
        if prof[-1][0] > 1e-4: F.append([(n - 1) * seg + t for t in range(seg)])
    add(V, F, col, m, angle)
def cyl(c, r, h, col, m=MATTE, seg=24, r2=None, b=.006):
    r2 = r if r2 is None else r2; b = min(b, h * .4, r * .5, max(r2, .002) * .5); lathe(c, [(r - b, 0), (r, b), (r2, h - b), (r2 - b, h)], col, m, seg)
def ball(c, r, col, m=MATTE, seg=20, cut=None, bump=None):
    r = (r,) * 3 if np.isscalar(r) else r; k = seg // 2; V, F = [], []
    for i in range(k + 1):
        for t in range(seg): p = np.array([math.sin(math.pi * i / k) * math.cos(t * 2 * math.pi / seg), math.sin(math.pi * i / k) * math.sin(t * 2 * math.pi / seg), math.cos(math.pi * i / k)]); w = 1 + (bump(p) if bump else 0); V.append(np.array(c) + p * np.array(r) * w)
    for i in range(k):
        for t in range(seg):
            q = [i * seg + t, (i + 1) * seg + t, (i + 1) * seg + (t + 1) % seg, i * seg + (t + 1) % seg]
            if cut is None or cut(((np.array(V[q[0]]) + V[q[2]]) / 2 - c) / r): F.append(q)
    add(V, F, col, m, 80)
def tube(pts, r, col, m=MATTE, seg=10, closed=False, caps=True):
    P = np.asarray(pts, float); n = len(P); R = np.full(n, r) if np.isscalar(r) else np.asarray(r); T = np.gradient(P, axis=0) if not closed else np.roll(P, -1, 0) - np.roll(P, 1, 0); T /= np.maximum(1e-9, np.linalg.norm(T, axis=1, keepdims=True)); u = np.cross(T[0], [0, 0, 1] if abs(T[0][2]) < .9 else [1, 0, 0]); V, F = [], []
    for i in range(n):
        u = u - T[i] * (u @ T[i]); u /= np.linalg.norm(u); w = np.cross(T[i], u); V += [P[i] + R[i] * (math.cos(a) * u + math.sin(a) * w) for a in (t * 2 * math.pi / seg for t in range(seg))]
    for i in range(n if closed else n - 1): j = (i + 1) % n; F += [[i * seg + t, i * seg + (t + 1) % seg, j * seg + (t + 1) % seg, j * seg + t] for t in range(seg)]
    if caps and not closed: F += [list(range(seg))[::-1], [(n - 1) * seg + t for t in range(seg)]]
    add(V, F, col, m, 60)
def limb(a, b, r1, r2, col, m=CLOTH, seg=14):
    a, b = np.array(a, float), np.array(b, float); d = (b - a) / np.linalg.norm(b - a); P, R = [], []
    for t in (0.02, .15, .4, .7, 1): P.append(a - d * r1 * math.cos(t * math.pi / 2)); R.append(r1 * math.sin(t * math.pi / 2) + 1e-4)
    for t in (1, .7, .4, .15, .02): P.append(b + d * r2 * math.cos(t * math.pi / 2)); R.append(r2 * math.sin(t * math.pi / 2) + 1e-4)
    tube(P, R, col, m, seg)
def ring(c, R, r, col, m=METAL, seg=40, a0=0, a1=2 * math.pi, axis='z', s=8):
    full = a1 - a0 > 6.28; k = [a0 + (a1 - a0) * i / (seg if full else seg - 1) for i in range(seg)]; f = {'z': lambda u, v: (u, v, 0), 'y': lambda u, v: (u, 0, v), 'x': lambda u, v: (0, u, v)}[axis]
    tube([np.array(c) + np.array(f(R * math.cos(t), R * math.sin(t))) for t in k], r, col, m, s, closed=full)
def leaf(base, tip, w, col, droop=.12, m=LEAF):
    a, b = np.array(base, float), np.array(tip, float); d = b - a; L = np.linalg.norm(d); d /= L; s = np.cross(d, [0, 0, 1]); s /= max(1e-6, np.linalg.norm(s)); up = np.cross(s, d); V, F = [], []; n = 6
    for i in range(n + 1): t = i / n; k = w * math.sin(math.pi * min(1, t * .93 + .04)) ** .75; c = a + d * L * t + up * (math.sin(t * math.pi * .8) * L * droop) - np.array([0, 0, 1]) * L * droop * t * t * 1.6; V += [c - s * k + up * k * .28, c, c + s * k + up * k * .28]
    for i in range(n): F += [[3 * i, 3 * i + 1, 3 * i + 4, 3 * i + 3], [3 * i + 1, 3 * i + 2, 3 * i + 5, 3 * i + 4]]
    add(V, F, col, m, 80)
def quad(name, c, w, h, face, glow=0, col='#888888', tilt=0):
    """Mặt phẳng có ảnh: face = góc quanh trục z mà mặt hướng về (0 = về phía -y)."""
    with at(*c, rz=face, rx=tilt): quads.append(dict(name=name, p=[world(p).tolist() for p in ((-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2))], glow=glow, col=rgb(col)))
def light(kind, c, col, day, night, size=.2, to=None, spot=None): lights.append(dict(kind=kind, p=world(c).tolist(), col=rgb(col), day=day, night=night, size=size, to=None if to is None else world(to).tolist(), spot=spot))
