"""Văn phòng: bốn góc làm việc quanh bàn tròn VanPhongAI. Đơn vị mét, x phải, y vào trong, z lên."""
from kit import *
PI = math.pi
OAK, OAK2, WAL, BLK, INK, OFF, STEEL, BRASS = '#b98a58', '#c79a68', '#6b4a32', '#1d1f22', '#2b2e33', '#e9ebe8', '#9aa1a6', '#c49a4a'
X0, X1, Y0, Y1, WH = -5.4, 5.4, -4.9, 4.5, 3.2

# ---------- vỏ phòng
def clip2(P):
    for ax, lim, sg in ((0, X0, 1), (0, X1, -1), (1, Y0, 1), (1, Y1, -1)):
        O = []
        for i, p in enumerate(P):
            q = P[i - 1]; a, b = (q[ax] - lim) * sg, (p[ax] - lim) * sg
            if a * b < 0: O.append(q + (p - q) * a / (a - b))
            if b >= 0: O.append(p)
        P = O
        if not P: return []
    return P
def shell():
    box((0, (Y0 + Y1) / 2, -.13), (X1 - X0 + .44, Y1 - Y0 + .44, .24), '#4a5257', SATIN, .02)
    w, n, s2 = .125, 5, math.sqrt(.5); R = np.array([[s2, -s2], [s2, s2]])  # sàn xương cá, từng thanh một
    for k in range(-80, 81):
        for m in range(-9, 10):
            for vert in (0, 1):
                o = np.array([k + 2 * n * m + (n if vert else 0), k - (n - 1 if vert else 0)], float); sz = np.array([1, n] if vert else [n, 1], float); g = .012; c = R @ ((o + sz / 2) * w)
                if not (X0 - .4 < c[0] < X1 + .4 and Y0 - .4 < c[1] < Y1 + .4): continue
                P = clip2([R @ ((o + np.array(q)) * w) for q in ((g, g), (sz[0] - g, g), (sz[0] - g, sz[1] - g), (g, sz[1] - g))])
                if len(P) < 3: continue
                e = R @ ([0, 1] if vert else [1, 0]); f = R @ ([1, 0] if vert else [0, 1]); uo = rnd.random() * 9, rnd.random() * 9
                with part_ref('floor'): add([(*p, .004) for p in P], [list(range(len(P)))], shade('#c39a6c', rnd.uniform(.84, 1.1)), WOOD, uv=lambda q, e=e, f=f, o=uo: (float(q[:2] @ e) + o[0], float(q[:2] @ f) + o[1]))
    with part_ref('floor'): add([(X0, Y0, 0), (X1, Y0, 0), (X1, Y1, 0), (X0, Y1, 0)], [[0, 1, 2, 3]], '#5a3f28')
    back, left, T = '#e3e7e5', '#2f5a55', .22
    def wallx(x0, x1, z0, z1): box(((x0 + x1) / 2, Y1 + T / 2, (z0 + z1) / 2), (x1 - x0, T, z1 - z0), back, b=.002)
    def wally(y0, y1, z0, z1): box((X0 - T / 2, (y0 + y1) / 2, (z0 + z1) / 2), (T, y1 - y0, z1 - z0), left, b=.002)
    wins = [(-1.75, 1.75, .75, 2.85)]; wallx(X0 - T, -1.75, 0, WH); wallx(1.75, X1, 0, WH); wallx(-1.75, 1.75, 0, .75); wallx(-1.75, 1.75, 2.85, WH)
    wally(Y0, -1.95, 0, WH); wally(-.35, Y1, 0, WH); wally(-1.95, -.35, 0, .75); wally(-1.95, -.35, 2.85, WH)
    box(((X0 + X1 - T) / 2, Y1 + T / 2, WH + .02), (X1 - X0 + T + .06, T + .06, .05), WAL, WOOD, .008); box((X0 - T / 2, (Y0 + Y1) / 2 - .015, WH + .02), (T + .06, Y1 - Y0 + .03, .05), WAL, WOOD, .008)
    box((0, Y1 - .012, .06), (X1 - X0, .024, .12), '#f2f4f3', SATIN, .004); box((X0 + .012, (Y0 + Y1) / 2, .06), (.024, Y1 - Y0, .12), '#244843', SATIN, .004)
    def window(w, h, n):  # nhìn từ phía -y, tâm khung
        for x in (-w / 2 + .03, w / 2 - .03): box((x, .06, 0), (.06, .12, h), BLK, SATIN, .006)
        for z in (-h / 2 + .03, h / 2 - .03): box((0, .06, z), (w, .12, .06), BLK, SATIN, .006)
        for i in range(1, n): box((-w / 2 + w * i / n, .06, 0), (.035, .06, h - .1), BLK, SATIN, .004)
        box((0, .06, h * .2), (w - .1, .06, .035), BLK, SATIN, .004); box((0, -.07, -h / 2 - .02), (w + .16, .3, .04), OFF, SATIN, .008)
    with at(0, Y1, 1.8): window(3.5, 2.1, 4); quad('view_back', (0, .16, 0), 3.4, 2.0, 0, .9, '#cfe3ee')
    with at(X0, -1.15, 1.8, PI / 2): window(1.6, 2.1, 2); quad('view_left', (0, .16, 0), 1.5, 2.0, 0, .9, '#cfe3ee')
@contextlib.contextmanager
def part_ref(name):
    parts.setdefault(name, Part(name, (0, 0, 0))); cur.append(name); yield; cur.pop()

# ---------- đồ dùng chung
def keyboard(c=INK, keys='#3b3f46', accent=None):
    box((0, 0, .012), (.44, .15, .018), c, SATIN, .005)
    for r in range(5):
        for k in range(14):
            if r == 0 and 3 <= k <= 9:
                if k == 6: box((-.203 + 6 * .0312, -.056, .025), (.205, .023, .012), keys, SATIN, .003)
                continue
            box((-.203 + k * .0312, -.056 + r * .0275, .025), (.026, .023, .012), accent[(r + k) % len(accent)] if accent else (keys if (r * 7 + k) % 23 else '#d4572b'), SATIN, .003)
def mouse(c=INK): ball((0, 0, .012), (.031, .052, .022), c, SATIN, 16); box((0, .02, .034), (.004, .02, .004), '#777', SATIN, .001)
def monitor(name, w=.74, z=1.12, col=INK, glow=1):
    h = w * .625; box((0, 0, z), (w + .024, .026, h + .024), col, SATIN, .006); box((0, .02, z), (w * .6, .03, h * .6), col, SATIN, .012); quad(name, (0, -.0145, z), w, h, 0, glow, '#8fa3b5')
    box((0, .05, (z + .75) / 2), (.055, .025, z - .75), STEEL, METAL, .006); box((0, .02, .751), (.27, .2, .014), STEEL, METAL, .006)
def mug(col, steam=False):
    lathe((0, 0, 0), [(.03, 0), (.036, .006), (.038, .085), (.034, .088), (.031, .02), (.0, .018)], col, GLOSS, 20, caps=False); ring((.05, 0, .046), .024, .006, col, GLOSS, 14, axis='y', s=6); cyl((0, 0, .06), .032, .008, '#3a2216', GLOSS, 18, b=.001)
def desklamp(col=BLK, on='desk'):
    cyl((0, 0, 0), .085, .02, col, SATIN); tube([(0, 0, .02), (-.03, 0, .26), (-.06, 0, .4)], .009, col, SATIN); ball((-.06, 0, .4), .018, BRASS, METAL, 12); tube([(-.06, 0, .4), (.1, -.06, .5), (.2, -.1, .52)], .009, col, SATIN)
    with at(.21, -.105, .5, rx=.12): lathe((0, 0, -.05), [(.085, 0), (.075, .03), (.035, .085), (.02, .1)], col, SATIN, 24, caps=False); ball((0, 0, -.022), .03, '#ffe7b8', LAMP, 12)
    light('spot', (.21, -.105, .44), '#ffc98a', 0, 26, .04, (.18, -.14, -.6), 2.1)
def desk(w=1.9, d=.8, top=OAK, leg=BLK):
    box((0, 0, .725), (w, d, .04), top, WOOD, .008); box((0, d / 2 - .06, .55), (w - .3, .02, .28), leg, SATIN, .004)
    for s in (-1, 1):
        x = s * (w / 2 - .09)
        for y in (-d / 2 + .07, d / 2 - .07): box((x, y, .355), (.045, .045, .7), leg, SATIN, .006)
        box((x, 0, .02), (.05, d - .06, .035), leg, SATIN, .006); box((x, 0, .69), (.05, d - .1, .03), leg, SATIN, .004)
def drawers(col=OFF, n=3, opened=-1, h=.6):
    box((0, 0, h / 2 + .04), (.42, .52, h), col, SATIN, .01)
    for i in range(n):
        z = .04 + h * (i + .5) / n; o = -.24 if i == opened else 0; box((0, -.265 + o, z), (.39, .02, h / n - .018), shade(col, 1.03), SATIN, .005); box((0, -.285 + o, z + h / n * .22), (.14, .014, .012), STEEL, METAL, .003)
        if o: box((0, -.27 + o / 2, z - .02), (.36, .26, h / n * .55), shade(col, .8), SATIN, .004); [box((-.14 + k * .035, -.27 + o / 2, z + .04), (.006, .2, .14), vary(('#d9b25a', '#e8e4d8', '#7fa8a0')[k % 3]), MATTE, .001) for k in range(9)]
def chair(col='#2e3338', rz=0):
    with at(rz=rz):
        for i in range(5):
            a = i * 2 * PI / 5; tube([(0, 0, .11), (.16 * math.cos(a), .16 * math.sin(a), .1), (.28 * math.cos(a), .28 * math.sin(a), .065)], (.024, .02, .014), BLK, SATIN); ball((.28 * math.cos(a), .28 * math.sin(a), .03), .03, INK, SATIN, 12)
        cyl((0, 0, .09), .028, .32, STEEL, METAL); box((0, 0, .41), (.24, .24, .03), BLK, SATIN); soft((0, 0, .46), (.48, .47, .09), col, .04, puff=.02)
        with at(0, .235, .8, rx=-.12): soft((0, 0, 0), (.44, .075, .5), col, .035, puff=.025); box((0, .05, -.2), (.06, .02, .42), BLK, SATIN)
        for s in (-1, 1): tube([(s * .2, .05, .43), (s * .27, .05, .47), (s * .27, .04, .64)], .013, BLK, SATIN); soft((s * .27, -.02, .665), (.06, .26, .035), BLK, .015, SATIN)
def books(n, colors, h=.24, d=.17, lean=True):
    x = 0
    for i in range(n):
        w = rnd.uniform(.018, .045); hh = h * rnd.uniform(.72, 1); c = vary(rnd.choice(colors), .1); dd = d * rnd.uniform(.85, 1)
        box((x + w / 2, d / 2 - dd / 2 - .002, hh / 2), (w - .002, dd, hh), c, SATIN, .003); box((x + w / 2, d / 2 - dd / 2 + .006, hh / 2), (w - .008, dd - .004, hh + .001), '#ece6d6', MATTE, .001)
        if rnd.random() < .5: box((x + w / 2, d / 2 - dd - .003, hh * .72), (w - .006, .002, hh * .12), '#f1e9d2', MATTE, .0005)
        x += w + .001
    return x
def stack(n, colors, w=.2, d=.27):
    z = 0
    for i in range(n):
        h = rnd.uniform(.018, .04)
        with at(rnd.uniform(-.012, .012), rnd.uniform(-.012, .012), z, rnd.uniform(-.25, .25)): c = vary(rnd.choice(colors), .1); box((0, 0, h / 2), (w * .93, d * .94, h - .006), '#efe9da', MATTE, .001); box((0, 0, h - .002), (w, d, .004), c, SATIN, .001); box((0, 0, .002), (w, d, .004), c, SATIN, .001); box((-w / 2, 0, h / 2), (.004, d, h), c, SATIN, .001)
        z += h
    return z
def paper(n=1, w=.21, d=.297, col='#f4f4f0', lines=True):
    for i in range(n):
        with at(0, 0, .0012 * i + .001, rnd.uniform(-.1, .1) if n > 1 else 0):
            box((0, 0, 0), (w, d, .001), col, MATTE, .0002)
            if lines and i == n - 1: box((-w * .18, d * .38, .001), (w * .45, .012, .0008), '#4a5560', MATTE, .0001); [box((-w * (.02 if k % 3 else .08), d * (.28 - k * .062), .001), (w * (.78 if k % 3 else .64), .005, .0008), '#a9b0b5', MATTE, .0001) for k in range(10)]
def plant(kind, s=1, pot='#d9ddda'):
    with at(s=s):
        lathe((0, 0, 0), [(.13, 0), (.15, .01), (.19, .3), (.195, .33), (.175, .335), (.17, .29), (0, .285)], pot, GLOSS, 32, caps=False); cyl((0, 0, .27), .168, .02, '#3a2a1e', MATTE)
        G = ['#3f7a4c', '#4f8f55', '#2f6644', '#64a05c']
        if kind == 'monstera':
            for i in range(17):
                a = i * 2.4 + rnd.random() * .3; e = .35 + .5 * (i / 17); r = .62 * e + .08; h = 1.25 - .75 * (i / 17); st = [(.03 * math.cos(a), .03 * math.sin(a), .28), (r * .45 * math.cos(a), r * .45 * math.sin(a), .28 + h * .62), (r * .8 * math.cos(a), r * .8 * math.sin(a), .28 + h * .8)]; tube(st, .008, '#4d7d47', LEAF, 6)
                b = st[-1]; leaf(b, (b[0] + .34 * math.cos(a), b[1] + .34 * math.sin(a), b[2] - .06), .13, vary(G[i % 4], .08), .22)
        elif kind == 'snake':
            for i in range(15): a = i * 2.4; r = .02 + .1 * (i / 15) ** .5; h = rnd.uniform(.5, .95); leaf((r * math.cos(a), r * math.sin(a), .28), (r * 2 * math.cos(a), r * 2 * math.sin(a), .28 + h), .036, vary(G[(i * 3) % 4], .1), .02)
        elif kind == 'fig':
            tube([(0, 0, .28), (.03, .01, .8), (-.01, .02, 1.35)], (.022, .018, .012), '#7a5a3c', WOOD)
            for i in range(44): a = i * 2.4; z = .75 + 1.0 * (i / 44); r = .1 + .2 * math.sin(PI * min(1, (z - .6) / 1.25)); b = (.02 * math.cos(a), .02 * math.sin(a), z); leaf(b, (r * 1.5 * math.cos(a), r * 1.5 * math.sin(a), z + .12), .07, vary(G[i % 4], .1), .25)
def trail(pts, seed=1):
    tube(pts, .004, '#4d7d47', LEAF, 5)
    for i, p in enumerate(pts[1:]):
        for k in (0, 1): a = i * 2.1 + k * 2.6 + seed; leaf(p, (p[0] + .075 * math.cos(a), p[1] + .075 * math.sin(a), p[2] - .035), .032, vary('#5b9a58', .12), .2)
def poster(name, x, z, w, h, frame=BLK, col='#888888'): box((x, -.012, z), (w + .05, .024, h + .05), frame, SATIN, .005); quad(name, (x, -.0262, z), w, h, 0, 0, col)
def notes(x, z, nx, nz, cols):
    for i in range(nx):
        for j in range(nz):
            if rnd.random() < .16: continue
            with at(x + i * .095 + rnd.uniform(-.008, .008), -.006 - rnd.random() * .002, z + j * .095 + rnd.uniform(-.008, .008), 0, rnd.uniform(-.06, .02), rnd.uniform(-.1, .1)): box((0, 0, 0), (.076, .002, .076), vary(rnd.choice(cols), .04), MATTE, .0004); [box((-.006, -.0015, .018 - k * .015), (.048 - .01 * (k == 2), .001, .004), '#5c6468', MATTE, .0001) for k in range(3)]

# ---------- người
SK = ['#e8b994', '#d9a27a', '#f0c9a6', '#c98f66']
def person(pid, top, hair='#2a1f1a', style='short', skin=0, pants='#39424e', shoe='#e9e9e6', hood=False, glasses=False, phones=None, reach=.42, hz=.8, stand=False, collar=None):
    sk = SK[skin]; Zs = .5
    for s in (-1, 1):
        if stand: limb((s * .085, 0, .86), (s * .1, .01, .46), .085, .062, pants); limb((s * .1, .01, .46), (s * .11, .02, .1), .06, .045, pants); fx, fy = s * .11, -.02
        else: limb((s * .09, .02, Zs + .03), (s * .12, -.4, Zs + .05), .09, .068, pants); limb((s * .12, -.4, Zs + .05), (s * .12, -.44, .11), .064, .046, pants); fx, fy = s * .12, -.48
        soft((fx, fy, .05), (.09, .25, .085), shoe, .038, SATIN); box((fx, fy, .012), (.094, .255, .022), '#ffffff' if shoe != '#ffffff' else '#444', SATIN, .008)
    dz = .4 if stand else 0
    with at(0, 0, dz):
        lathe((0, 0, 0), [(.10, .44), (.165, .47), (.178, .54), (.172, .66), (.185, .8), (.182, .89), (.14, .965), (.075, 1.0), (.06, 1.01)], top, CLOTH, 28, 1.03, .74, 80)
        if hood: ring((0, .035, .99), .095, .036, shade(top, .93), CLOTH, 24); soft((0, .115, .93), (.2, .09, .16), shade(top, .93), .043)
        else: ring((0, 0, 1.0), .066, .016, collar or shade(top, .88), CLOTH, 24)
        cyl((0, .005, .97), .05, .12, shade(sk, .93), MATTE, 18)
        with part(pid + '_head', (0, .01, 1.05)):
            c = (0, -.005, 1.2); ball(c, (.132, .142, .158), sk, MATTE, 28, bump=lambda p: -.05 * max(0, -p[2]) ** 2)
            for s in (-1, 1):
                ball((s * .131, .012, 1.19), (.02, .032, .04), shade(sk, .95), MATTE, 12); ball((s * .05, -.139, 1.205), (.0125, .009, .017), '#1c1a1a', GLOSS, 12); ball((s * .046, -.1465, 1.212), .0035, '#ffffff', LAMP, 6)
                tube([(s * .03, -.143, 1.243), (s * .05, -.142, 1.25), (s * .071, -.131, 1.246)], .0045, shade(hair, .9), MATTE, 6); ball((s * .078, -.118, 1.165), (.022, .012, .014), shade(sk, 1.0) if skin == 3 else '#e79a86', MATTE, 10)
            ball((0, -.15, 1.18), (.013, .014, .013), shade(sk, .96), MATTE, 12); tube([(-.024, -.138, 1.142), (-.01, -.143, 1.135), (.01, -.143, 1.135), (.024, -.138, 1.142)], .0035, '#8e4a3c', MATTE, 6)
            H = (0, .012, 1.215); wob = lambda p: .035 * math.sin(p[0] * 9 + p[2] * 7) * math.sin(p[1] * 8 + 1)
            front = lambda p: not (p[1] < -.3 and p[2] < .42 + .25 * abs(p[0])) and p[2] > (-.45 if p[1] > -.1 else -.05)
            if style == 'curly':
                for i in range(70):
                    z = 1 - 1.35 * i / 70; a = i * 2.4; r = math.sqrt(max(0, 1 - z * z)); q = np.array([r * math.cos(a), r * math.sin(a), z])
                    if q[1] < -.35 and q[2] < .5: continue
                    ball(np.array(H) + q * (.135, .143, .16), rnd.uniform(.035, .05), vary(hair, .12), MATTE, 10)
            else:
                ball(H, (.146, .152, .168), hair, SATIN, 32, front, wob)
                for i in range(0 if style == 'cap' else 7): x = -.09 + i * .03; limb((x * .9, -.07, 1.36 - abs(x) * .5), (x * 1.12 + (.025 if style != 'bob' else 0), -.14, 1.285 - abs(x) * .35 + (i % 2) * .008), .034, .012, vary(hair, .08), SATIN, 8)
                if style == 'bun': ball((0, .07, 1.405), .062, vary(hair, .05), SATIN, 16, bump=wob); ring((0, .06, 1.365), .036, .01, '#d4572b', CLOTH, 16)
                if style in ('bob', 'long'):
                    for i in range(13): a = -.15 + i * (PI + .3) / 12; limb((.128 * math.cos(a), .012 + .132 * math.sin(a), 1.22), (.136 * math.cos(a), .02 + .14 * math.sin(a), 1.075 if style == 'bob' else .93), .038, .022, vary(hair, .06), SATIN, 8)
                if style == 'pony': limb((0, .15, 1.28), (0, .25, 1.2), .035, .045, hair, SATIN); limb((0, .25, 1.2), (0, .24, .98), .045, .012, hair, SATIN); ring((0, .155, 1.28), .03, .012, '#e8c14a', CLOTH, 14, axis='y')
            if style == 'cap': ball((0, .005, 1.225), (.152, .158, .16), collar or top, CLOTH, 28, lambda p: p[2] > .22); soft((0, -.19, 1.262), (.2, .15, .016), collar or top, .007)
            if glasses:
                for s in (-1, 1): ring((s * .052, -.15, 1.2), .036, .005, '#2a2a2c', SATIN, 24, axis='y', s=6); tube([(s * .087, -.146, 1.205), (s * .137, -.05, 1.208), (s * .14, .02, 1.2)], .004, '#2a2a2c', SATIN, 6)
                tube([(-.017, -.152, 1.204), (0, -.156, 1.208), (.017, -.152, 1.204)], .004, '#2a2a2c', SATIN, 6)
            if phones:
                ring((0, .01, 1.2), .168, .014, phones, SATIN, 28, 0, PI, axis='y'); [(cyl_x((s * .148, .01, 1.195), .05, .04 * s, phones), ball((s * .19, .01, 1.195), (.006, .024, .024), '#e9ebe8', SATIN, 12)) for s in (-1, 1)]
                if phones == '#7b5cc0': [lathe((s * .085, .01, 1.36), [(.036, 0), (.022, .035), (.002, .075)], phones, SATIN, 4) for s in (-1, 1)]
        for s in (-1, 1):
            with part(pid + ('_armL' if s < 0 else '_armR'), (s * .185, .01, .9)):
                sh, el, ha = (s * .185, .01, .9), (s * .262, -.1, .7), (s * .125, -reach, hz)
                if stand and s > 0: el, ha = (s * .3, -.08, .72), (s * .3, -.3, .92)
                if stand and s < 0: el, ha = (s * .25, .06, .68), (s * .15, -.12, .56)
                limb(sh, el, .062, .05, top); limb(el, np.array(el) + (np.array(ha) - el) * .82, .05, .038, top); w = np.array(el) + (np.array(ha) - el) * .8; tube([w, w + (np.array(ha) - el) * .06], .041, shade(top, .88), CLOTH, 14); d = np.array(ha) - np.array(el); d /= np.linalg.norm(d)
                ball(ha, (.036, .046, .026), sk, MATTE, 14)
                for k in range(4): x = ha[0] + (k - 1.5) * .017; limb((x, ha[1] - .03, ha[2]), (x, ha[1] - .072 + abs(k - 1.4) * .008, ha[2] - .014), .0095, .0075, sk, MATTE, 8)
                limb((ha[0] - s * .03, ha[1] - .005, ha[2]), (ha[0] - s * .048, ha[1] - .04, ha[2] - .008), .011, .008, sk, MATTE, 8)
def cyl_x(c, r, h, col):
    with at(*c, ry=PI / 2 * (1 if h > 0 else -1)): cyl((0, 0, 0), r, abs(h), col, SATIN, 20)

# ---------- các góc
def thuky():  # sát tường sau, bên trái
  with at(.35, 0):
    with at(-3.75, Y1 - .65):
        desk(2.1, .84); 
        with at(-.18, .12): monitor('thuky', .82, 1.13)
        with at(-.18, -.22, .745): keyboard('#dfe3e2', '#f6f7f6')
        with at(.13, -.22, .745): mouse(OFF)
        with at(-.88, .2, .745): desklamp('#2f6fb3')
        with at(.44, -.12, .745, .12): paper(6)
        with at(.62, .16, .745):  # máy quét đang nhả giấy
            box((0, .04, .07), (.32, .2, .14), '#eef0ef', SATIN, .02); box((0, .03, .147), (.25, .012, .01), INK, SATIN, .002); box((.11, -.062, .1), (.05, .004, .014), '#53d08a', LAMP, .001)
            with at(0, .08, .2, rx=.28): box((0, .02, .03), (.27, .012, .2), INK, SATIN, .004); box((0, 0, .04), (.21, .002, .24), '#ffffff', MATTE, .0004)
            with at(0, -.13, .02, rx=.1): paper(3)
        with at(.93, -.2, .745): [box((0, 0, .02 + k * .065), (.25, .33, .006), INK, SATIN, .002) for k in range(3)]; [box((s * .125, .1, .075), (.006, .02, .15), INK, SATIN, .002) for s in (-1, 1)]; [(box((0, 0, .03 + k * .065), (.21, .29, .012 + .01 * k), '#f5f4ee', MATTE, .001)) for k in range(3)]
        with at(-.62, -.16, .745): mug('#d4572b')
        with at(-.55, -.3, .745, .3): box((0, 0, .008), (.07, .1, .016), '#263a63', SATIN, .004); cyl((0, .0, .02), .016, .05, WAL, WOOD); ball((0, 0, .082), .02, WAL, WOOD, 12)
    with at(-3.93, Y1 - 1.37, rz=PI):  # người quay lưng ra, mặt về màn hình
        chair('#3c5a86')
        person('thuky', '#5b8fd6', '#3a2318', 'bun', 2, '#48505e', collar='#f3f3f0', reach=.44, hz=.79)
    with at(-2.42, Y1 - .3): drawers('#dfe4e4', 4, 1, 1.0); 
    with at(-2.42, Y1 - .32, 1.04): books(6, ['#3c5a86', '#d9b25a', '#7fa8a0'], .28); box((-.1, -.05, .06), (.12, .1, .12), '#d4572b', SATIN, .01)
    with at(-3.9, Y1):  # kệ bìa hồ sơ
        for z in (1.86, 2.34): box((0, -.15, z), (2.2, .28, .035), OAK, WOOD, .006); [box((s * .8, -.06, z - .07), (.02, .1, .12), BLK, METAL, .003) for s in (-1, 1)]
        x = -1.06
        for i in range(17):
            c = ['#3c5a86', '#5b8fd6', '#e9ebe8', '#d9b25a', '#2f5a55'][(i * 7 + i // 3) % 5]; box((x + .037, -.15, 1.878 + .155), (.07, .24, .31), vary(c, .06), SATIN, .004); box((x + .037, -.271, 2.08), (.044, .002, .1), '#f6f6f2', MATTE, .0005); ring((x + .037, -.272, 1.93), .011, .003, STEEL, METAL, 12, axis='y', s=5); x += .0745
            if i == 10: x += .3
        with at(-.2, -.15, 1.878): stack(4, ['#5b8fd6', '#d9b25a', '#e9ebe8'])
        with at(-1.0, -.24, 2.36): books(9, ['#d9b25a', '#5b8fd6', '#d4572b', '#e9ebe8', '#2f5a55'])
        with at(.1, -.15, 2.36, s=.42): plant('snake', pot='#e9ebe8')
        with at(.55, -.16, 2.36): lathe((0, 0, 0), [(.05, 0), (.065, .01), (.07, .1), (.06, .1), (0, .08)], '#d4572b', GLOSS, 20, caps=False); [trail([(.02 * k, -.04, .1), (.07 * k + .02, -.14, .1), (.1 * k, -.17, -.05), (.09 * k + .02, -.16, -.2), (.1 * k, -.17, -.34 - .05 * k)], k) for k in (-1, 0, 1)]
def projtt():  # sát tường sau, bên phải
  with at(-.6, 0):
    with at(3.75, Y1 - .65):
        desk(2.1, .84, OAK2)
        with at(-.12, .13): monitor('projtt', .82, 1.13)
        with at(.66, .1, 0, -.42):  # màn hình dọc
            box((0, 0, 1.12), (.4, .026, .66), INK, SATIN, .006); quad('chat', (0, -.0145, 1.12), .376, .636, 0, 1, '#8b7fc7'); box((0, .05, .94), (.05, .025, .4), STEEL, METAL, .006); box((0, .02, .751), (.24, .18, .014), STEEL, METAL, .006)
        with at(-.12, -.21, .745): keyboard('#efe7fb', '#ffffff', ['#ffffff', '#ffffff', '#cbb7ee', '#ffffff', '#8c6fd0'])
        with at(.2, -.21, .745): mouse('#8c6fd0')
        with at(-.92, .18, .745): desklamp('#8c6fd0')
        with at(-.66, -.18, .745, -.3): box((0, 0, .03), (.09, .07, .012), OFF, SATIN, .004); [ (box((0, .015, .1), (.075, .009, .15), INK, SATIN, .004)) ]
        quad('phone', (-.664, -.172, .85), .066, .138, -.3, 1, '#c9b8f5')
        with at(.42, -.24, .745): mug('#f2c14e')
        with at(-.7, .2, .745):  # chú mèo linh vật của bot
            lathe((0, 0, 0), [(.05, 0), (.07, .02), (.066, .1), (.03, .14)], '#7b5cc0', GLOSS, 20); ball((0, -.005, .2), (.085, .075, .075), '#7b5cc0', GLOSS, 20); box((0, -.068, .2), (.12, .03, .062), '#17151f', GLOSS, .014); [ball((s * .03, -.085, .204), (.011, .004, .014), '#8ff0ff', LAMP, 10) for s in (-1, 1)]; [lathe((s * .05, 0, .25), [(.03, 0), (.002, .06)], '#7b5cc0', GLOSS, 4) for s in (-1, 1)]
    with at(3.63, Y1 - 1.37, rz=PI): chair('#4b4458'); person('projtt', '#7f62c4', '#1f1a1c', 'short', 1, '#2f3542', hood=True, phones='#23252a', hz=.79)
    with at(3.75, Y1):  # bảng ghim và biển bong bóng chat
        box((-.55, -.014, 2.14), (1.35, .028, .86), '#b98a5a', CLOTH, .003); [box((-.55, -.02, 2.14 + s * .44), (1.41, .04, .035), WAL, WOOD, .005) for s in (-1, 1)]; [box((-.55 + s * .69, -.02, 2.14), (.035, .04, .9), WAL, WOOD, .005) for s in (-1, 1)]
        with at(0, -.03): notes(-1.12, 1.82, 6, 7, ['#f7d774', '#f4a6b8', '#a9dcc3', '#b9c9f5']); notes(-.42, 2.1, 2, 4, ['#cbb7ee', '#f7d774'])
        poster('p_school', .5, 2.18, .5, .7, BLK, '#7b5cc0')
        with at(1.18, -.05, 2.36): box((0, 0, 0), (.44, .06, .3), '#cdb8ff', LAMP, .05); [ball((x, -.034, 0), (.026, .008, .026), '#4a3580', SATIN, 12) for x in (-.11, 0, .11)]; add([(-.12, -.03, -.13), (-.02, -.03, -.13), (-.16, -.03, -.25), (-.12, .03, -.13), (-.02, .03, -.13), (-.16, .03, -.25)], [[0, 2, 1], [3, 4, 5], [0, 3, 5, 2], [1, 2, 5, 4]], '#cdb8ff', LAMP, convex=True)
        light('area', (1.18, -.3, 2.36), '#b79bff', 0, 9, .4, (1.18, -2, 1.6))
    with at(5.35, Y1 - .34): box((0, 0, .4), (.7, .5, .8), OAK, WOOD, .01); [box((s * .172, -.255, .4), (.33, .02, .74), OAK2, WOOD, .005) for s in (-1, 1)]; [ball((s * .03, -.275, .45), .012, BRASS, METAL, 10) for s in (-1, 1)]
    with at(5.2, Y1 - .36, .8): ball((0, 0, .2), .13, '#4f8fb8', SATIN, 28, bump=lambda p: .02 * (math.sin(p[0] * 7) * math.sin(p[2] * 6 + p[1] * 5) > .2)); ring((0, 0, .2), .15, .008, BRASS, METAL, 32, -1.2, 2.6, 'x'); cyl((0, 0, 0), .08, .03, WAL, WOOD); cyl((0, 0, .03), .012, .05, BRASS, METAL)
    with at(5.52, Y1 - .34, .8): z = stack(5, ['#7f62c4', '#f2c14e', '#e9ebe8', '#a9dcc3']); 
    with at(5.52, Y1 - .34, .8 + z): cyl((0, 0, 0), .075, .05, '#23252a', CLOTH); box((0, 0, .055), (.24, .24, .01), '#23252a', CLOTH, .002); tube([(0, 0, .062), (.1, -.05, .062), (.125, -.07, .02), (.125, -.07, -.04)], .004, '#f2c14e', CLOTH, 6)
def trainai():  # sát tường trái, phía trong
    with at(X0 + .48, 1.0, rz=PI / 2):
        desk(1.9, .8, OAK)
        with at(-.05, .12): monitor('trainai', .78, 1.12)
        with at(-.05, -.22, .745): keyboard('#e6ece8', '#ffffff', ['#ffffff'] * 5 + ['#5fb08c'])
        with at(.27, -.22, .745): mouse('#5fb08c')
        with at(.78, .2, .745): desklamp('#2d8a68')
        with at(-.72, .14, .745, .1): stack(7, ['#2d8a68', '#f2c14e', '#d4572b', '#3c5a86', '#e9ebe8'])
        with at(-.66, -.2, .745, .25): paper(4); ring((.05, .03, .012), .045, .006, BRASS, METAL, 24); limb((.085, -.01, .012), (.15, -.075, .012), .008, .01, WAL, WOOD, 8)
        with at(.56, -.2, .745): mug('#f4f4f0')
    with at(X0 + 1.22, .97, rz=-PI / 2): chair('#2f4f45'); person('trainai', '#3f9d78', '#6b3f24', 'curly', 0, '#3a3f47', glasses=True, collar='#2f7a5c', reach=.43, hz=.79)
    with at(X0, 1.0, rz=PI / 2): poster('p_rag', -.1, 2.25, .98, .7, OAK, '#2d8a68')
    with at(X0 + .19, 3.0, rz=PI / 2):  # tủ sách cao
        W, H, D = 1.7, 2.65, .36; box((0, D / 2 - .03, H / 2), (W, .02, H), shade(WAL, .8), WOOD, .002); [box((s * W / 2, 0, H / 2), (.035, D, H), WAL, WOOD, .005) for s in (-1, 0, 1)]
        cols = ['#2d8a68', '#d4572b', '#f2c14e', '#3c5a86', '#e9ebe8', '#8c3b3b', '#6f8f7d', '#22303c']
        for k in range(7):
            z = .06 + k * (H - .08) / 6; box((0, 0, z), (W, D, .03), WAL, WOOD, .004)
            if k == 6: break
            for s in (-1, 1):
                x0 = -W / 2 + .03 if s < 0 else .03
                with at(x0, -.02, z + .015):
                    r = (k * 2 + (s > 0)) % 7
                    if r == 2: 
                        with at(.2, 0): stack(5, cols, .24, .2)
                        with at(.55, 0, 0, s=.5): plant('snake', pot='#d4572b')
                    elif r == 5: books(9, cols, .33, .24); 
                    else: books(21 + r % 3, cols, .35, .24)
        with at(.35, 0, H): lathe((0, 0, 0), [(.07, 0), (.1, .01), (.11, .15), (.1, .15), (0, .12)], '#e9ebe8', GLOSS, 24, caps=False); [trail([(.03 * k, 0, .14), (.1 * k, -.14, .16), (.13 * k, -.22, .02), (.12 * k + .02, -.21, -.2), (.14 * k, -.23, -.42), (.13 * k + .02, -.22, -.62 - .07 * k)], k) for k in (-1, 0, 1, 2)]
def kuro():  # góc game, tường trái phía ngoài
    with at(X0 + .48, -3.55, rz=PI / 2):
        desk(2.0, .82, '#24262b', '#15161a'); box((0, -.02, .7465), (1.0, .42, .004), '#3a2f63', CLOTH, .001)
        with at(-.26, .12, 0, .1): monitor('kurotsuki', .8, 1.13, '#15161a')
        with at(.55, .1, 0, -.38): monitor('sheet', .56, 1.05, '#15161a')
        with at(-.2, -.2, .749): keyboard('#15161a', '#2a2c33', ['#7b5cc0', '#4a8fd8', '#46c2b0', '#e0679a', '#2a2c33', '#2a2c33'])
        with at(.13, -.2, .749): mouse('#15161a')
        for s in (-1, 1):
            with at(s * .88, .16, .745, -s * .3): box((0, 0, .12), (.13, .15, .24), '#15161a', SATIN, .01); cyl_y((0, -.076, .08), .046, '#3a3d45'); cyl_y((0, -.076, .175), .026, '#c49a4a')
        with at(.5, -.24, .745, .4): soft((0, 0, .022), (.15, .085, .036), '#e9ebe8', .017, SATIN); [limb((s * .062, -.01, .02), (s * .078, -.065, .012), .024, .018, '#e9ebe8', SATIN, 10) for s in (-1, 1)]; [ball((s * .038, .008, .043), .011, '#2a2c33', SATIN, 10) for s in (-1, 1)]; [ball((.045 + dx * .012, .028 + dy * .012, .04), .0045, c, SATIN, 6) for dx, dy, c in ((0, 1, '#f2c14e'), (0, -1, '#46c2b0'), (1, 0, '#e0679a'), (-1, 0, '#4a8fd8'))]
    with at(X0 + 1.22, -3.74, rz=-PI / 2): chair('#5a3f9a'); person('kuro', '#2a2540', '#efe6e0', 'bob', 2, '#1f2126', shoe='#7b5cc0', hood=True, phones='#7b5cc0', hz=.79)
    with at(X0, -3.55, rz=PI / 2):  # trăng khuyết neon và kiếm pixel
        ring((-.45, -.05, 2.35), .36, .022, '#b79bff', LAMP, 48, .55, 5.75, 'y'); ring((-.33, -.05, 2.35), .27, .018, '#ffd98a', LAMP, 40, .85, 5.45, 'y'); light('area', (-.45, -.35, 2.35), '#a98bff', 0, 16, .6, (-.45, -2, 1.4))
        px = {(i, i): '#dfe9f2' for i in range(4, 13)} | {(i, i + 1): '#9fb8cc' for i in range(4, 12)} | {(i + 1, i): '#f6fbff' for i in range(4, 12)} | {(2, 5): '#c49a4a', (3, 4): '#e8c14a', (4, 3): '#e8c14a', (5, 2): '#c49a4a', (3, 3): '#7b5cc0', (2, 2): '#5a3f28', (1, 1): '#5a3f28', (0, 0): '#e0679a'}
        for (i, j), c in px.items(): box((.32 + i * .05, -.03, 2.0 + j * .05), (.05, .06, .05), c, SATIN, .002)
    with at(X0 + .5, -2.12, rz=PI / 2):  # máy arcade
        W = .72; side = [(-.38, 0), (.36, 0), (.36, 1.72), (-.14, 1.78), (-.26, 1.62), (-.06, 1.42), (-.02, 1.02), (-.4, .92), (-.42, .8), (-.3, .74)]
        for s in (-1, 1): n = len(side); V = [(s * W / 2, y, z) for y, z in side] + [(s * (W / 2 - .03), y, z) for y, z in side]; add(V, [list(range(n)) if s < 0 else list(range(n))[::-1], list(range(n, 2 * n))[::-1] if s < 0 else list(range(n, 2 * n))] + [[i, (i + 1) % n, (i + 1) % n + n, i + n] if s < 0 else [i, i + n, (i + 1) % n + n, (i + 1) % n] for i in range(n)], '#4a2f86', SATIN, 30)
        w = W - .06; box((0, .33, .86), (w, .04, 1.7), '#1b1c22', SATIN); box((0, -.27, .38), (w, .03, .74), '#241a3e', SATIN, .004); box((0, -.32, .82), (w, .2, .03), '#15161a', SATIN, .004)
        with at(0, -.2, .955, rx=.16): box((0, 0, 0), (w, .4, .03), '#2b2340', SATIN, .005); cyl((-.16, -.04, .015), .022, .01, BLK, SATIN); tube([(-.16, -.04, .02), (-.16, -.045, .1)], .008, STEEL, METAL, 8); ball((-.16, -.046, .115), .024, '#e0679a', GLOSS, 14); [cyl((.02 + i * .065, -.05 + j * .06 + i * .012, .015), .02, .014, ['#f2c14e', '#46c2b0', '#4a8fd8', '#e0679a', '#f2c14e', '#46c2b0'][i + 3 * j], GLOSS, 14) for i in range(3) for j in range(2)]
        with at(0, .0, 1.24, rx=-.1): box((0, .02, 0), (w, .03, .48), '#0e0f13', SATIN, .004); quad('arcade', (0, .002, 0), .5, .375, 0, 1, '#6f5bd0')
        box((0, -.16, 1.7), (w, .1, .16), '#b79bff', LAMP, .01); quad('marquee', (0, -.2125, 1.7), w - .02, .15, 0, 1, '#b79bff'); box((0, .1, 1.76), (w, .5, .03), '#4a2f86', SATIN); [box((s * .12, -.287, .5), (.07, .006, .1), STEEL, METAL, .004) for s in (-1, 1)]; [box((s * .12, -.292, .52), (.012, .004, .04), '#e0679a', LAMP, .001) for s in (-1, 1)]
        light('area', (0, -.5, 1.3), '#8d78ff', 0, 5, .4, (0, -2, .9))
def cyl_y(c, r, col):
    with at(*c, rx=PI / 2): cyl((0, 0, 0), r, .008, col, SATIN, 20)
def vanphong():  # bàn tròn ở giữa: một người lập kế hoạch, ba thợ làm song song
    with at(.75, -.55):
        for r, c in ((2.35, '#39505a'), (2.22, '#e4e2da'), (1.98, '#cfd3cd'), (1.92, '#e4e2da'), (1.0, '#d9d6cb')): cyl((0, 0, .004 + (2.4 - r) * .006), r, .008, c, CLOTH, 72, b=.002)
        cyl((0, 0, 0), .46, .05, BLK, SATIN, 40); lathe((0, 0, .04), [(.3, 0), (.12, .1), (.1, .5), (.24, .665)], BLK, SATIN, 32); cyl((0, 0, .7), 1.25, .05, WAL, WOOD, 72, b=.012); ring((0, 0, .7505), 1.16, .004, BRASS, METAL, 90, s=4)
        spots = [(-PI * .5 - .95, '#46a39a', '#d9b25a'), (-PI * .5 + .22, '#e2b93b', '#3c5a86'), (-PI * .5 + 1.42, '#4a8fd8', '#46a39a')]
        for i, (a, c, _) in enumerate(spots):  # đường nhánh trên mặt bàn chạy về giữa
            r0 = .74; P = [(r0 * math.cos(a), r0 * math.sin(a), .752), (.5 * math.cos(a + .05), .5 * math.sin(a + .05), .752), (.3 * math.cos(a + .35), .3 * math.sin(a + .35), .752), (.13 * math.cos(a + .9), .13 * math.sin(a + .9), .752)]; tube(P, .008, c, LAMP, 6); [cyl((p[0], p[1], .75), .022, .012, c, GLOSS, 14) for p in P[:3]]
        tube([(0, .0, .752), (0, .3, .752), (0, .62, .752)], .008, '#d4572b', LAMP, 6); cyl((0, 0, .75), .13, .035, '#23252a', SATIN, 36); cyl((0, 0, .785), .1, .012, '#ff8a5c', LAMP, 36); ring((0, 0, .787), .115, .006, BRASS, METAL, 36)
        styles = [dict(top='#4d5963', hair='#23201f', style='cap', collar='#46a39a', skin=1), dict(top='#4d5963', hair='#5a3a22', style='pony', skin=0, collar='#e2b93b'), dict(top='#4d5963', hair='#1d1a1a', style='short', skin=3, collar='#4a8fd8')]
        for i, (a, c, b) in enumerate(spots):
            with at(1.42 * math.cos(a), 1.42 * math.sin(a), 0, a - PI / 2):
                chair('#39424b'); person(f'tho{i + 1}', reach=.44, hz=.8, **styles[i])
            with at(.93 * math.cos(a), .93 * math.sin(a), .75, a + PI / 2 + PI):  # laptop, màn hình quay về người ngồi
                box((0, 0, .009), (.34, .235, .016), '#aeb4b8', METAL, .005); box((0, .03, .0175), (.29, .1, .002), INK, SATIN, .0006); box((0, -.07, .0175), (.1, .06, .001), '#8f969b', SATIN, .0004)
                with at(0, .115, .017, rx=-.3): box((0, .004, .115), (.34, .008, .23), '#aeb4b8', METAL, .003); quad(f'code{i + 1}', (0, -.0008, .116), .318, .204, 0, 1, '#7fa7b8'); quad(f'lid{i + 1}', (0, .0085, .116), .05, .05, PI, .6, c)
            with at(.98 * math.cos(a + .33), .98 * math.sin(a + .33), .75): mug(c) if i != 1 else cyl((0, 0, 0), .035, .16, '#dfe8ea', GLOSS)
        with at(0, 1.5, 0, 0): person('claude', '#d4572b', '#4a2c1c', 'long', 2, '#2f343b', stand=True, collar='#f3efe8')
        with at(-.18, .82, .75, .15): paper(5, .297, .42)
        with at(.24, .86, .75, -.35): box((0, 0, .006), (.19, .26, .01), INK, SATIN, .004); quad_flat('tablet', (0, 0, .012), .17, .24)
        with at(.5, .72, .75): mug('#f3efe8')
    with at(.62, 2.35, 0, .04):  # bảng kế hoạch có bánh xe
        for s in (-1, 1): box((s * .92, 0, 1.05), (.04, .04, 1.9), STEEL, METAL, .008); box((s * .92, 0, .09), (.05, .5, .04), STEEL, METAL, .01); [ball((s * .92, y, .035), .035, INK, SATIN, 12) for y in (-.22, .22)]
        box((0, 0, 1.42), (1.84, .03, 1.1), '#f4f6f5', GLOSS, .006); [box((0, 0, 1.42 + s * .56), (1.88, .045, .03), STEEL, METAL, .005) for s in (-1, 1)]; quad('board', (0, -.0165, 1.42), 1.78, 1.04, 0, 0, '#f4f6f5'); box((0, -.05, .855), (.7, .07, .012), STEEL, METAL, .003); [box((-.2 + k * .13, -.05, .87), (.11, .016, .016), c, SATIN, .006) for k, c in enumerate(('#d4572b', '#23252a', '#4a8fd8'))]
    # đèn cần vòng qua bàn
    with at(2.75, .75): cyl((0, 0, 0), .2, .05, BLK, SATIN, 32); tube(curve([(0, 0, .05), (0, 0, 1.2), (-.05, -.03, 1.75), (-.35, -.22, 2.3), (-.95, -.62, 2.66), (-1.6, -1.04, 2.68), (-1.97, -1.28, 2.54)], 8), .015, BRASS, METAL, 10)
    with at(.78, -.53, 2.2): lathe((0, 0, 0), [(.29, 0), (.28, .05), (.22, .2), (.1, .3), (.03, .34)], '#23252a', SATIN, 40, caps=False); lathe((0, 0, .004), [(.278, 0), (.268, .05), (.208, .19), (.09, .285)], '#d9b36a', SATIN, 40, caps=False); ball((0, 0, .12), .075, '#ffe7b8', LAMP, 18)
    light('spot', (.78, -.53, 2.2), '#ffc27c', 0, 210, .12, (.78, -.53, 0), 2.2)
def quad_flat(name, c, w, h):
    quads.append(dict(name=name, p=[world((c[0] + a * w / 2, c[1] + b * h / 2, c[2])).tolist() for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], glow=.8, col=rgb('#8fa3b5')))
def lounge():
    with at(3.6, -3.35, 0, -.02):
        with at(0, 0, .006): soft((0, 0, .008), (3.0, 2.3, .02), '#c9853f', .009); [box((0, y, .02), (2.8, .05, .003), '#efe3cf', CLOTH, .001) for y in (-.95, -.75, .75, .95)]
    with at(4.65, -3.35, 0, -PI / 2):  # sofa quay về giữa phòng
        c = '#3f6f73'; soft((0, .02, .22), (2.1, .82, .2), c, .05); soft((0, .36, .5), (2.1, .2, .62), c, .08, puff=.02); [soft((s * 1.02, 0, .38), (.2, .84, .48), c, .08, puff=.01) for s in (-1, 1)]; [soft((x, -.06, .39), (.9, .68, .19), shade(c, 1.1), .06, puff=.03) for x in (-.46, .46)]
        [box((x, y, .06), (.05, .05, .12), WAL, WOOD, .006) for x in (-.9, .9) for y in (-.32, .32)]
        with at(-.68, .14, .66, .25, -.3): soft((0, 0, 0), (.42, .14, .42), '#f2c14e', .06, puff=.05)
        with at(.62, .16, .65, -.2, -.3): soft((0, 0, 0), (.4, .14, .4), '#d4572b', .06, puff=.05)
        with at(.86, -.1, .6): soft((.1, 0, .035), (.34, .5, .03), '#e9e4d8', .012); soft((.27, 0, -.12), (.03, .5, .3), '#e9e4d8', .012)
    with at(3.3, -3.35): cyl((0, 0, .36), .46, .035, OAK, WOOD, 48); [tube([(.3 * math.cos(a), .3 * math.sin(a), .36), (.4 * math.cos(a), .4 * math.sin(a), .02)], .016, BLK, SATIN) for a in (.5, 2.6, 4.7)]
    with at(3.2, -3.26, .395, .4): stack(3, ['#d4572b', '#3c5a86', '#f2c14e'], .24, .3)
    with at(3.5, -3.5, .395): mug('#46a39a')
    with at(4.85, -1.85): plant('fig', 1.12, '#e9ebe8')
    with at(5.05, -4.6): cyl((0, 0, 0), .17, .03, BLK, SATIN, 28); cyl((0, 0, .03), .013, 1.5, BRASS, METAL, 12); lathe((0, 0, 1.4), [(.24, 0), (.17, .32)], '#ffe2b0', LAMP, 32, caps=False); light('point', (0, 0, 1.55), '#ffbf78', 0, 90, .16)
    with at(5.03, 1.2, 0, -PI / 2):  # quầy cà phê bên hông
        box((0, .02, .44), (2.0, .56, .8), '#e9ebe8', SATIN, .01); box((0, 0, .86), (2.08, .64, .04), WAL, WOOD, .01); box((0, .04, .03), (1.9, .5, .06), INK, SATIN)
        for k in range(4): box((-.75 + k * .5, -.268, .44), (.48, .02, .76), '#d5ddda', SATIN, .006); box((-.75 + k * .5 + .17, -.29, .66), (.012, .016, .16), BRASS, METAL, .004)
        with at(-.5, .02, .88):
            box((0, .04, .2), (.36, .36, .36), '#c43f2e', GLOSS, .03); box((0, -.13, .035), (.32, .2, .05), STEEL, METAL, .008); box((0, -.13, .33), (.32, .14, .09), STEEL, METAL, .012); cyl((0, -.15, .22), .032, .07, INK, SATIN); limb((0, -.18, .24), (0, -.32, .23), .014, .017, INK, SATIN); [cyl((x, .06, .38), .036, .055, '#f4f4f0', GLOSS, 18) for x in (-.11, 0, .11)]; cyl((0, -.14, .06), .03, .05, '#f4f4f0', GLOSS, 18)
        with at(.1, .05, .88): lathe((0, 0, 0), [(.07, 0), (.085, .01), (.085, .2), (.05, .24), (.05, .27)], '#cfe0e2', GLOSS, 24); cyl((0, 0, .015), .075, .13, '#4a2c1a', MATTE)
        with at(.42, .02, .88): cyl((0, 0, 0), .15, .02, OAK, WOOD, 32); [ring((.06 * math.cos(a), .06 * math.sin(a), .045), .038, .022, ['#d9925a', '#e9b0bd', '#5a3522'][k], MATTE, 18, s=10) for k, a in enumerate((0, 2.1, 4.2))]
        with at(.8, .06, .88, s=.6): plant('snake', pot='#46a39a')
def extras():
    with at(-1.0, Y1 - .38): box((0, .1, .33), (1.2, .12, .5), '#f0f2f1', SATIN, .01); [box((-.54 + k * .108, .03, .33), (.07, .03, .44), '#f7f8f8', SATIN, .012) for k in range(11)]
    with at(.95, Y1 - .42): soft((0, 0, .22), (1.25, .5, .06), '#d9925a', .028, puff=.01); box((0, 0, .1), (1.3, .52, .19), OAK, WOOD, .01)
    with at(.6, Y1 - .34, .26, .2, -.3): soft((0, .02, .16), (.36, .12, .34), '#46a39a', .055, puff=.04)
    with at(-1.35, Y1 - .08, .77): [ (setattr_plant(x, s, p)) for x, s, p in ((0, .5, '#d4572b'), (.45, .4, '#e9ebe8'), (2.5, .55, '#46a39a')) ]
    with at(X0 + .42, -.35): plant('monstera', 1.0, '#e9ebe8')
    with at(1.88, Y1 - .5): plant('monstera', 1.05, '#d4572b')
    with at(-1.98, Y1 - .02, 2.6): cyl_y2((0, 0, 0), .21)
    with at(-1.7, -3.75, 0, .3): soft((0, 0, .15), (.75, .7, .3), '#e2b93b', .14, puff=.04)  # đệm lười
    with at(-2.55, -4.6, 0, 0): box((0, 0, .22), (1.3, .42, .44), OAK, WOOD, .01); [box((-.32 + k * .64, -.215, .22), (.6, .02, .38), OAK2, WOOD, .005) for k in range(2)]
    with at(-2.9, -4.6, .44): stack(6, ['#7b5cc0', '#46c2b0', '#e0679a', '#f2c14e'], .2, .28)
    with at(-2.25, -4.6, .44, s=.55): plant('snake', pot='#7b5cc0')
def setattr_plant(x, s, p):
    with at(x, 0, 0, s=s): plant('snake', pot=p)
def cyl_y2(c, r):
    with at(*c, rx=PI / 2): cyl((0, 0, 0), r, .035, WAL, WOOD, 40); cyl((0, 0, .03), r - .025, .008, '#f7f7f4', MATTE, 40); [box(((r - .055) * math.cos(a), (r - .055) * math.sin(a), .04), (.008, .008, .002), INK, SATIN, .0005) for a in (k * PI / 6 for k in range(12))]
    with part('clock_h', c): box((c[0], c[1] - .043, c[2] + .045), (.011, .004, .1), INK, SATIN, .001)
    with part('clock_m', c): box((c[0], c[1] - .048, c[2] + .065), (.007, .004, .145), '#d4572b', SATIN, .001)
def curve(P, n):
    P = [np.array(p, float) for p in P]; P = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]; O = []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1:i + 3]; O += [.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) for t in (k / n for k in range(n))]
    return O + [P[-2]]
CAT = None
def cat(rows, pal):  # mèo pixel thành khối, đứng trên sàn
    n = len(rows); s = .034; bright = lambda ch, y: pal[ch]
    with at(1.45, -3.3, 0, .62):
        for name, keep in (('cat_tail', lambda x, y: x >= 22 and y <= 13), ('cat_head', lambda x, y: x < 22 and y < 11), ('cat_body', lambda x, y: y >= 11 and not (x >= 22 and y <= 13))):
            pv = {'cat_tail': (21 * s - 14 * s, 0, (n - 14) * s), 'cat_head': (-2 * s, 0, (n - 11) * s), 'cat_body': (0, 0, 0)}[name]
            with part(name, pv):
                for y, row in enumerate(rows):
                    for x, ch in enumerate(row):
                        if ch == '.' or not keep(x, y): continue
                        deep = 3 if name == 'cat_tail' else 9 if name == 'cat_head' else 8; o = ch == 'O' and name != 'cat_tail'; f = 0 if ch not in 'KREHW' else .006
                        D = deep * s; X, Z = (x - 13.5) * s, (n - 1 - y + .5) * s
                        if ch == 'O': box((X, -D / 2 + s / 2, Z), (s, s, s), pal[ch], SATIN, .0025); box((X, s / 2, Z), (s, D - s, s), vary(pal['F' if (y + x) % 5 else 'S'], .05), SATIN, .0025)
                        else: box((X, -f / 2, Z), (s, D + f, s), pal[ch], SATIN, .0025)
SECTIONS = dict(shell=shell, thuky=thuky, projtt=projtt, trainai=trainai, kuro=kuro, vanphong=vanphong, lounge=lounge, extras=extras, cat=lambda: cat(*CAT))
