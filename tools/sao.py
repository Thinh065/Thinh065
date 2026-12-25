# python tools/sao.py <thư mục chứa kết quả graphify của từng kho> : ghi docs/graphify/sao.json cho trang Bản đồ sao
# Mỗi thư mục con là bản công khai của một kho (git archive origin/main) đã chạy `graphify update`. Chỉ lấy mã, bỏ tài liệu chữ.
# Vị trí lấy từ đúng bộ dàn của graphify: vis-network 9.1.6, forceAtlas2Based, cùng thông số với graph.html.
import json, sys, pathlib, collections, re, gzip
from concurrent.futures import ProcessPoolExecutor
VAO, RA = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '.'), pathlib.Path(__file__).parent.parent / 'docs/graphify/sao.json'
KHO = [('vanphongai', 'VanPhongAI', 'VanPhongAI'), ('thuky', 'ThuKy', 'ThuKy'), ('trainai', 'TrainAI', 'TrainAI'), ('projtt', 'ProjTT', 'ProjTT'), ('kurotsuki', 'kurotsuki', 'kurotsuki-pixel-vfx-showcase')]
DAN = '''([nodes, edges]) => new Promise(xong => { const d = document.createElement('div'); d.style.cssText = 'width:1200px;height:800px'; document.body.append(d);
  const n = new vis.Network(d, { nodes: new vis.DataSet(nodes.map((v, i) => ({ id: i, size: v, x: 30 * Math.sqrt(i) * Math.cos(i * 2.4), y: 30 * Math.sqrt(i) * Math.sin(i * 2.4) }))), edges: new vis.DataSet(edges.map(([a, b], i) => ({ id: i, from: a, to: b }))) },
    { physics: { enabled: true, solver: 'forceAtlas2Based', forceAtlas2Based: { gravitationalConstant: -60, centralGravity: 0.005, springLength: 120, springConstant: 0.08, damping: 0.4, avoidOverlap: 0.8 }, stabilization: { iterations: 260, fit: false } }, layout: { improvedLayout: false }, nodes: { shape: 'dot' }, edges: { smooth: false } });
  n.once('stabilizationIterationsDone', () => { n.setOptions({ physics: { enabled: false } }); const p = n.getPositions(); xong(nodes.map((_, i) => [p[i].x, p[i].y])); }); })'''

def lam(vao, ma, thu, kho):
    from playwright.sync_api import sync_playwright
    g = json.load(open(pathlib.Path(vao) / thu / 'graphify-out/graph.json', encoding='utf8')); dau = thu + '/'; tep = lambda x: (x.get('source_file') or '').replace('\\', '/').removeprefix(dau)
    giu = lambda x: bool(tep(x)) and x['file_type'] == 'code' and not re.search(r'knowledge|\.md$|tsconfig|lock', tep(x), re.I) and (not tep(x).endswith('.json') or tep(x).endswith('package.json')) and len(x['label']) < 90
    N = [x for x in g['nodes'] if giu(x)]; co = {x['id'] for x in N}; E0 = [(e['source'], e['target']) for e in (g.get('links') or g['edges']) if e['source'] in co and e['target'] in co and e['source'] != e['target']]
    noi = {i for e in E0 for i in e}; N = [x for x in N if x['id'] in noi]; ix = {x['id']: i for i, x in enumerate(N)}; E = sorted({tuple(sorted((ix[a], ix[b]))) for a, b in E0})
    bac = collections.Counter(i for e in E for i in e); to = max(bac.values()); co_to = [10 + 30 * bac[i] / to for i in range(len(N))]
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome'); t = b.new_page(); t.set_default_timeout(100000); t.goto('about:blank'); t.add_script_tag(url='https://unpkg.com/vis-network@9.1.6/standalone/umd/vis-network.min.js'); P = t.evaluate(DAN, [co_to, E]); b.close()
    cum = [k for k, _ in collections.Counter(x.get('community', -1) for x in N).most_common()]; ck = {k: i for i, k in enumerate(cum)}; ds = sorted({tep(x) for x in N}); fi = {f: i for i, f in enumerate(ds)}
    dan = collections.defaultdict(list); [dan[ck[x.get('community', -1)]].append(i) for i, x in enumerate(N)]; ten = [N[max(dan[k], key=lambda i: bac[i])]['label'] for k in range(len(cum))]
    xs, ys = sorted(a for a, _ in P), sorted(b for _, b in P); mx, my = (xs[0] + xs[-1]) / 2, (ys[0] + ys[-1]) / 2
    return dict(ma=ma, kho=kho, tep=ds, cum=[[ten[k], len(dan[k])] for k in range(len(cum))], sao=[[x['label'], fi[tep(x)], int(re.sub(r'\D', '', (x.get('source_location') or 'L1').split('-')[0]) or 1), ck[x.get('community', -1)]] for x in N], vt=[round(v) for a, b in P for v in (a - mx, my - b)], noi=[v for e in E for v in e])
if __name__ == '__main__':
    with ProcessPoolExecutor(2) as x: ra = list(x.map(lam, [str(VAO)] * 5, *zip(*KHO)))
    for p in ra: v = p['vt']; print(p['ma'], 'sao', len(p['sao']), 'nối', len(p['noi']) // 2, 'cụm', len(p['cum']), 'tệp', len(p['tep']), 'khổ', max(v[::2]) * 2, 'x', max(v[1::2]) * 2)
    RA.parent.mkdir(exist_ok=True); RA.write_text(json.dumps(ra, ensure_ascii=False, separators=(',', ':')), encoding='utf8'); print(RA.stat().st_size // 1024, 'KB, nén', len(gzip.compress(RA.read_bytes())) // 1024, 'KB')
