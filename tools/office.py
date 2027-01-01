"""blender -b -P office.py -- <thư mục tạm> <preview|bake> : dựng văn phòng, xem thử hoặc tính sẵn ánh sáng rồi xuất cho trang web."""
import bpy, pickle, sys, json, re, pathlib, time
HERE = pathlib.Path(__file__).parent; sys.path.insert(0, str(HERE)); from kit import *; import kit
TMP = pathlib.Path(sys.argv[sys.argv.index('--') + 1]); MODE = sys.argv[sys.argv.index('--') + 2]; OUT = HERE.parent / 'docs/office'; X0, X1, Y0, Y1 = -5.4, 5.4, -4.9, 4.5; T0 = time.time()
D = pickle.load(open(TMP / 'geo.pkl', 'rb')); parts, quads, lights = D['parts'], D['quads'], D['lights']
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; cy = sc.cycles
pr = bpy.context.preferences.addons['cycles'].preferences
for t in ('OPTIX', 'CUDA'):
    try: pr.compute_device_type = t; break
    except TypeError: pass
pr.get_devices(); [setattr(d, 'use', d.type != 'CPU') for d in pr.devices]; cy.device = 'GPU'
lin = lambda c: tuple(((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c)
def material(name, emit=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'col'
    b = nt.nodes.new('ShaderNodeBsdfDiffuse'); nt.links.new(a.outputs['Color'], b.inputs['Color']); nt.links.new(b.outputs[0], o.inputs['Surface']); return m
base = material('base')
def mesh(P, drop=True):
    keep = [i for i in range(len(P.f)) if not drop or not hidden(P, i)]; me = bpy.data.meshes.new(P.name); V = np.array(P.v); F = [P.f[i] for i in keep]; used = sorted({j for f in F for j in f}); ix = {j: k for k, j in enumerate(used)}
    me.from_pydata([V[j].tolist() for j in used], [], [[ix[j] for j in f] for f in F]); n = len(me.loops); assert len(me.polygons) == len(F)
    c = me.attributes.new('col', 'FLOAT_COLOR', 'CORNER'); c.data.foreach_set('color', np.array([(*lin(P.c[i]), 1) for i in keep for _ in P.f[i]], 'f').ravel())
    a = me.attributes.new('mat', 'INT', 'FACE'); a.data.foreach_set('value', np.array([P.m[i] for i in keep], 'i')); u = me.uv_layers.new(name='UVG'); u.data.foreach_set('uv', np.array([q for i in keep for q in P.uv[i]], 'f').ravel())
    me.polygons.foreach_set('use_smooth', np.ones(len(F), bool)); me.normals_split_custom_set([q for i in keep for q in P.n[i]]); me.materials.append(base); return me
def hidden(P, i):
    p = np.array([P.v[j] for j in P.f[i]]); n = np.cross(p[1] - p[0], p[2] - p[0]); L = np.linalg.norm(n)
    if L < 1e-12: return True
    n /= L; c = p.mean(0); return (n[2] < -.9 and c[2] < 1.25 and P.name == 'static') or (n[0] < -.9 and c[0] < -5.5) or (n[1] > .9 and c[1] > 4.6)
obs = {}
for k, P in parts.items():
    if not P.f: continue
    ob = bpy.data.objects.new(k, mesh(P)); sc.collection.objects.link(ob); obs[k] = ob
print('khối', sum(len(p.f) for p in parts.values()), 'mặt', sum(len(o.data.polygons) for o in obs.values()), 'phần', len(obs), 'ảnh', len(quads), f'{time.time() - T0:.0f}s', flush=True)
# màn hình và đèn chỉ dùng để tính ánh sáng
glow = {}
for q in quads:
    me = bpy.data.meshes.new('q_' + q['name']); me.from_pydata(q['p'], [], [[0, 1, 2, 3]]); m = bpy.data.materials.new(q['name']); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); s = nt.nodes.new('ShaderNodeAddShader'); d = nt.nodes.new('ShaderNodeBsdfDiffuse'); e = nt.nodes.new('ShaderNodeEmission'); d.inputs['Color'].default_value = (*lin(q['col']), 1); e.inputs['Color'].default_value = (*lin(q['col']), 1); nt.links.new(d.outputs[0], s.inputs[0]); nt.links.new(e.outputs[0], s.inputs[1]); nt.links.new(s.outputs[0], o.inputs['Surface']); me.materials.append(m); ob = bpy.data.objects.new('q_' + q['name'], me); sc.collection.objects.link(ob); glow[q['name']] = (e, q['glow'])
L = []
from mathutils import Vector
for i, l in enumerate(lights):
    d = bpy.data.lights.new(f'l{i}', {'point': 'POINT', 'spot': 'SPOT', 'area': 'AREA'}[l['kind']]); d.color = lin(l['col']); o = bpy.data.objects.new(f'l{i}', d); o.location = l['p']; sc.collection.objects.link(o); L.append((d, l))
    if l['to']: o.rotation_euler = (Vector(l['to']) - Vector(l['p'])).to_track_quat('-Z', 'Y').to_euler()
    if l['kind'] == 'area': d.size = l['size']
    else: d.shadow_soft_size = l['size']
    if l['spot']: d.spot_size = l['spot']; d.spot_blend = .7
sd = bpy.data.lights.new('sun', 'SUN'); sun = bpy.data.objects.new('sun', sd); sc.collection.objects.link(sun); wo = bpy.data.worlds.new('w'); sc.world = wo; wo.use_nodes = True; bg = next(n for n in wo.node_tree.nodes if n.type == 'BACKGROUND')
def mood(night):
    sd.angle = .05; sd.energy = .32 if night else 4.3; sd.color = (.55, .68, 1) if night else (1, .9, .76); sun.rotation_euler = Vector((-.62, .5, -1.0) if night else (-.95, .62, -1.25)).to_track_quat('-Z', 'Y').to_euler()
    bg.inputs['Color'].default_value = (.30, .42, .75, 1) if night else (.80, .90, 1, 1); bg.inputs['Strength'].default_value = .16 if night else .95
    for d, l in L: d.energy = l['night'] if night else l['day']
    for e, g in glow.values(): e.inputs['Strength'].default_value = g * (2.4 if night else .5)
    for n in ('view_back', 'view_left'): glow[n][0].inputs['Strength'].default_value = .05 if night else 1.6
    [setattr(d, 'cycles_dummy', 0) if 0 else None for d, _ in L]
cy.max_bounces = 6; cy.diffuse_bounces = 5; cy.use_adaptive_sampling = False; cy.sample_clamp_indirect = 6
if MODE == 'preview':
    # xem thử nhanh: vật phát sáng hiện màu tự phát
    cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; cam.sensor_width = 36; cy.samples = 32; cy.use_denoising = True; sc.view_settings.view_transform = 'AgX'; sc.render.resolution_percentage = 100
    V = dict(all=((12.2, -13.4, 10.6), (-.05, -.35, .45), 46), thuky=((-1.2, .7, 2.4), (-3.5, 3.9, 1.15), 32), projtt=((4.6, .5, 2.3), (3.1, 3.9, 1.2), 32), trainai=((-1.5, -.6, 2.3), (-4.9, 1.3, 1.1), 32), kuro=((-1.4, -4.9, 2.3), (-5.0, -3.0, 1.15), 30), van=((3.9, -4.4, 2.9), (.85, -.3, .85), 34), cat=((3.6, -6.2, 1.7), (1.9, -3.2, .5), 34), claude=((2.4, -1.0, 1.7), (.75, .95, 1.3), 40))
    want = sys.argv[sys.argv.index('--') + 3].split(','); 
    for w in want:
        k, _, n = w.partition(':'); mood(n == 'n'); p, t, f = V[k]; co.location = p; co.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); cam.lens = f; sc.render.resolution_x, sc.render.resolution_y = (1400, 900) if k == 'all' else (960, 640); sc.view_settings.exposure = .6 if n == 'n' else 0; sc.render.filepath = str(TMP / f'pv_{k}{"_n" if n else ""}.png'); bpy.ops.render.render(write_still=True); print(w, f'{time.time() - T0:.0f}s', flush=True)

BL = TMP / 'office.blend'
def borrow(me, lm, px=4096, need=2.4):
    # dải mặt mỏng hơn vài điểm ảnh không nhận đủ ánh sáng: cho nó dùng tiếp ánh sáng của mặt rộng kề bên
    F = [list(p.loop_indices) for p in me.polygons]; vi = [l.vertex_index for l in me.loops]; E = {}
    for i, f in enumerate(F):
        for a, b in zip(f, f[1:] + f[:1]): E.setdefault((min(vi[a], vi[b]), max(vi[a], vi[b])), []).append((i, a, b))
    # gom các mặt liền nhau trên bản ánh sáng thành mảng, đo bề dày của cả mảng
    up = list(range(len(F))); T = [tuple(x) for x in np.round(lm * 1e6).astype(int).tolist()]
    def top(i):
        while up[i] != i: up[i] = up[up[i]]; i = up[i]
        return i
    for (u, v), L in E.items():
        for i, a, b in L[1:]:
            j, c, d = L[0]
            if {(vi[a], T[a]), (vi[b], T[b])} == {(vi[c], T[c]), (vi[d], T[d])}: up[top(i)] = top(j)
    M = {}
    for i, f in enumerate(F): q = lm[f] * px; m = M.setdefault(top(i), [0, q.min(0), q.max(0)]); m[0] += abs(np.sum(q[:, 0] * np.roll(q[:, 1], -1) - q[:, 1] * np.roll(q[:, 0], -1))) / 2; m[1] = np.minimum(m[1], q.min(0)); m[2] = np.maximum(m[2], q.max(0))
    wide = [M[top(i)][0] / max(1e-9, np.hypot(*(M[top(i)][2] - M[top(i)][1]))) >= need for i in range(len(F))]
    # độ sáng thật của từng mặt, để không mượn từ mặt bị che khuất
    f0 = TMP / 'lm_atlas_d.npy'; A = np.load(f0, mmap_mode='r') if f0.exists() else None; lum = [1.] * len(F)
    if A is not None:
        for i, f in enumerate(F): q = lm[f]; c = q.mean(0); q = np.vstack([c + (q - c) * .6, c]) * px; y = np.clip(px - 1 - q[:, 1].astype(int), 0, px - 1); x = np.clip(q[:, 0].astype(int), 0, px - 1); lum[i] = float(np.asarray(A[y, x], 'f').max(1).mean())
    todo = [i for i, w in enumerate(wide) if not w]; n0 = len(todo); co = [v.co for v in me.vertices]
    for _ in range(6):
        done = []
        for i in todo:
            f = F[i]; best = None
            for a, b in zip(f, f[1:] + f[:1]):
                L = (co[vi[a]] - co[vi[b]]).length
                for j, c, d in E[(min(vi[a], vi[b]), max(vi[a], vi[b]))]:
                    if j != i and wide[j] and lum[j] > 1.1 * lum[i]:
                        k = L * max(.05, me.polygons[i].normal.dot(me.polygons[j].normal))
                        if best is None or k > best[0]: best = (k, a, b, *((c, d) if vi[c] == vi[a] else (d, c)), lum[j])
            if best: done.append((i, best))
        for i, (_, a, b, c, d, _) in done:
            ua, ub = lm[c].copy(), lm[d].copy(); pa, pb = co[vi[a]], co[vi[b]]
            for l in F[i]: p = co[vi[l]]; lm[l] = ua if l == a or (l != b and (p - pa).length < (p - pb).length) else ub
        for i, z in done: wide[i] = True; lum[i] = z[5]
        t = {i for i, _ in done}; todo = [i for i in todo if i not in t]
        if not done: break
    print(me.name, 'mặt', len(F), 'mỏng', n0, 'còn', len(todo), flush=True); return lm
if MODE in ('bake', 'export'):
    for k, ob in obs.items():
        with bpy.data.libraries.load(str(BL)) as (a, b): b.meshes = [m for m in a.meshes if m == k]
        ob.data = b.meshes[0]
if MODE == 'unwrap':
    for k, ob in obs.items():
        me = ob.data; lm = me.uv_layers.new(name='LM')
        if k == 'floor':
            v = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); li = np.empty(len(me.loops), 'i'); me.loops.foreach_get('vertex_index', li); lo, hi = v.min(0), v.max(0); q = (v[li, :2] - lo[:2]) / (hi - lo)[:2]; lm.data.foreach_set('uv', (q * .996 + .002).astype('f').ravel())
        me.uv_layers.active = me.uv_layers['LM']
    for k, ob in obs.items(): ob.select_set(k != 'floor')
    bpy.context.view_layer.objects.active = obs['static']; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.0006, margin_method='FRACTION', area_weight=0, correct_aspect=False, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT'); print('trải', f'{time.time() - T0:.0f}s', flush=True); bpy.ops.wm.save_as_mainfile(filepath=str(BL), compress=False)
if MODE in ('unwrap', 'export'):
    # xuất hình khối
    recs, idx, table, off, ioff = [], [], [], 0, 0; allv = np.concatenate([np.array([v.co[:] for v in o.data.vertices]) for o in obs.values()]); lo, hi = allv.min(0), allv.max(0); span = (hi - lo).max()
    for k, ob in obs.items():
        me = ob.data; me.calc_loop_triangles(); n = len(me.loops); g = lambda c, a, w, t='f': (lambda z: (c.foreach_get(a, z), z.reshape(-1, w))[1])(np.empty(len(c) * w, t))
        co = g(me.vertices, 'co', 3); li = g(me.loops, 'vertex_index', 1, 'i')[:, 0]; nr = g(me.corner_normals, 'vector', 3); col = g(me.attributes['col'].data, 'color', 4)[:, :3]; lm = g(me.uv_layers['LM'].data, 'uv', 2); lm = borrow(me, lm) if k != 'floor' else lm; ug = g(me.uv_layers['UVG'].data, 'uv', 2); fm = g(me.attributes['mat'].data, 'value', 1, 'i')[:, 0]; pl = np.repeat(np.arange(len(me.polygons)), g(me.polygons, 'loop_total', 1, 'i')[:, 0]); m = fm[pl]
        srgb = np.where(col < .0031308, col * 12.92, 1.055 * np.clip(col, 1e-9, None) ** (1 / 2.4) - .055); R = np.zeros(n, np.dtype([('p', '<u2', 3), ('f', '<u2'), ('n', 'i1', 4), ('c', 'u1', 4), ('l', '<u2', 2), ('g', '<i2', 2)]))
        R['p'] = np.round((co[li] - lo) / span * 65535); R['n'][:, :3] = np.round(nr * 127); R['c'][:, :3] = np.round(np.clip(srgb, 0, 1) * 255); R['c'][:, 3] = m; R['l'] = np.round(np.clip(lm, 0, 1) * 65535); R['g'] = np.where((m == WOOD)[:, None], np.round(ug * 1024), 0).clip(-32767, 32767)
        u, inv = np.unique(R.view('V24').ravel(), return_inverse=True); t = g(me.loop_triangles, 'loops', 3, 'i'); ix = inv.ravel()[t].astype('<u4'); first = np.full(len(u), 1 << 30); np.minimum.at(first, ix.ravel(), np.arange(ix.size)); order = np.argsort(first); rank = np.empty(len(u), 'u4'); rank[order] = np.arange(len(u)); ix = rank[ix]; u = u[order]
        recs.append(u.tobytes()); idx.append((ix + off).astype('<u4').tobytes()); table.append(dict(name=k, start=ioff, count=int(ix.size), pivot=[round(x, 4) for x in parts[k].pivot])); off += len(u); ioff += ix.size
    import gzip; data = b''.join(recs) + b''.join(idx); OUT.mkdir(exist_ok=True); (OUT / 'office.mesh').write_bytes(gzip.compress(data, 9, mtime=0)); J = OUT / 'office.json'; old = json.loads(J.read_text()) if J.exists() else {}; J.write_text(json.dumps({x: old[x] for x in ('max', 'floor') if x in old} | dict(verts=off, lo=[round(float(x), 5) for x in lo], span=round(float(span), 5), parts=table, quads=[dict(name=q['name'], glow=q['glow'], p=[[round(x, 4) for x in p] for p in q['p']]) for q in quads]), separators=(',', ':'))); print('đỉnh', off, 'tam giác', ioff // 3, 'nén', (OUT / 'office.mesh').stat().st_size, f'{time.time() - T0:.0f}s', flush=True)
if MODE == 'bake':
    args = sys.argv[sys.argv.index('--') + 3:]; night = args[0] == 'n'; only = args[1:]; px = 4096
    fl = material('floor'); imgs = {}
    for m, w, h in ((obs['static'].data.materials[0], px, px), (fl, 2048, 1792)):
        im = bpy.data.images.new(m.name + '_lm', w, h, float_buffer=True, alpha=False); im.colorspace_settings.name = 'Non-Color'; imgs[m.name] = im
    obs['floor'].data.materials[0] = fl
    for ob in obs.values():
        m = ob.data.materials[0] if ob.name == 'floor' else obs['static'].data.materials[0]; ob.data.materials[0] = m; ob.data.uv_layers.active = ob.data.uv_layers['LM']; ob.data.uv_layers['LM'].active_render = True
    for m in {o.data.materials[0] for o in obs.values()}: t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = imgs['floor' if m is fl else obs['static'].data.materials[0].name]; m.node_tree.nodes.active = t
    mood(night); cy.samples = 160; cy.use_auto_tile = False; sc.render.bake.use_pass_direct = sc.render.bake.use_pass_indirect = True; sc.render.bake.use_pass_color = False; sc.render.bake.margin = 3; sc.render.bake.margin_type = 'EXTEND'
    # sàn được tính trên một mặt phẳng trơn, vì ván gỗ và tấm lót bên dưới trùng chỗ trên bản ánh sáng
    planks = obs['floor'].data; pl = bpy.data.meshes.new('pl'); q = [(X0, Y0), (X1, Y0), (X1, Y1), (X0, Y1)]; pl.from_pydata([(*p, .0045) for p in q], [], [[0, 1, 2, 3]]); pl.materials.append(fl); u = pl.uv_layers.new(name='LM'); u.data.foreach_set('uv', [.002, .002, .998, .002, .998, .998, .002, .998]); c = pl.attributes.new('col', 'FLOAT_COLOR', 'CORNER'); c.data.foreach_set('color', [*lin((.72, .56, .39)), 1] * 4)
    for tag, sel in (('floor', ['floor']), ('atlas', [k for k in obs if k != 'floor'])):
        if only and tag not in only: continue
        obs['floor'].data = pl if tag == 'floor' else planks
        for k, ob in obs.items(): ob.select_set(k in sel)
        bpy.context.view_layer.objects.active = obs[sel[0]]; bpy.ops.object.bake(type='DIFFUSE'); im = imgs['floor' if tag == 'floor' else obs['static'].data.materials[0].name]; a = np.empty(im.size[0] * im.size[1] * 4, 'f'); im.pixels.foreach_get(a); np.save(TMP / f'lm_{tag}_{"n" if night else "d"}.npy', a.reshape(im.size[1], im.size[0], 4)[::-1, :, :3].astype('f2')); print(tag, 'đêm' if night else 'ngày', f'{time.time() - T0:.0f}s', flush=True)
