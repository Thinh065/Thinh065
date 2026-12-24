"""python build.py <thư mục tạm>: dựng khối của từng góc phòng song song, gom vào geo.pkl"""
import sys, pickle, pathlib, multiprocessing as mp, time
def one(name):
    import kit, scene, random; kit.rnd.seed(sum(map(ord, name))); rows = pathlib.Path(__file__).with_name('cat.txt').read_text().split()
    scene.CAT = rows, dict(O='#3d2618', F='#eb9a42', S='#bf661f', P='#ee9a8b', E='#211713', H='#ffffff', B='#f0a183', W='#fdf1dd', C='#ffffff', K='#8f2414', R='#d2422a', M='#7a5a40'); scene.SECTIONS[name](); return kit.parts, kit.quads, kit.lights
if __name__ == '__main__':
    t = time.time(); import scene
    with mp.Pool(min(5, len(scene.SECTIONS)), maxtasksperchild=1) as p: R = p.map(one, list(scene.SECTIONS), 1)
    parts = {}; quads = []; lights = []
    for P, q, l in R:
        quads += q; lights += l
        for k, v in P.items():
            if k not in parts: parts[k] = v; continue
            a = parts[k]; o = len(a.v); a.v += v.v; a.f += [[j + o for j in f] for f in v.f]; a.n += v.n; a.uv += v.uv; a.c += v.c; a.m += v.m
    pickle.dump(dict(parts=parts, quads=quads, lights=lights), open(pathlib.Path(sys.argv[1]) / 'geo.pkl', 'wb')); print('mặt', sum(len(p.f) for p in parts.values()), 'phần', len(parts), f'{time.time() - t:.0f}s')
