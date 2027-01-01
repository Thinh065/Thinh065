"""python phim.py dau|vuon|nen [pc|dt] : quay cảnh 3D cho README (cần máy chủ xem thử ở cổng 8803).
dau: phim đầu trang, cả phòng cử động, trời đi hết một ngày, mèo khối vuông đi một vòng. vuon: khoảng vườn giữa hai thẻ, có mèo đi dạo. nen: ảnh vườn đứng yên nằm sau các thẻ.
Bản gốc để trong web/anh/khung (không đưa lên git); chạy tiếp python nen_phim.py để nén ra assets/the."""
import io, json, pathlib, subprocess, sys
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
from noidung import DA, KN
R = pathlib.Path(__file__).parent.parent; K = R / 'web/anh/khung'; K.mkdir(parents=True, exist_ok=True); FPS = 20
RONG = dict(pc=(846, 730, 2), dt=(330, 530, 3)); KHE = dict(pc=112, dt=92); CAO = 860; PPM = dict(pc=60, dt=50)  # khe: bề cao khoảng vườn giữa hai thẻ; PPM: số điểm ảnh cho một mét
VUNG = dict(pc=[-.94, -.42, .94, .66], dt=[-.97, -.02, .97, .70])
r, f = (.731, .682), (-.682, .731)  # hướng sang phải và hướng ra xa của máy quay
# bảy khoảng vườn từ sáng tới khuya: tâm, giờ, đường mèo đi [phải, xa, giây dừng, việc], chiều đi
def lo(x, y, *ds): return [[round(x + r[0] * a + f[0] * b, 3), round(y + r[1] * a + f[1] * b, 3), *q] for a, b, *q in ds]
VUON = [((8.5, -8.3), 7.3, [(-9, -1.35), (-1.7, -1.4, 2.4, 'vay', -50), (3, -1.3), (9, -1.3), (9, -9), (-9, -9)]), ((10.7, -2.3), 12, None), ((-1.72, -6.54), 15.6, [(9, -1.35), (2.4, -1.35, 2.4, 'nhay', -50), (-3, -1.35), (-9, -1.35), (-9, -9), (9, -9)]),
        ((9.9, 2.5), 17.2, None), ((-2.6, -7.4), 18.35, [(-9, -.25), (-2.2, -.3, 2.8, 'ngoi', -47), (3, -.25), (9, -.25), (9, -9), (-9, -9)]), ((11.0, -1.4), 21, None), ((1.42, -7.43), 22, [(9, -1.2), (3, -1.2), (-1.0, -1.1, 4.0, 'ngoi', -47), (-9, -1.1), (-9, -9), (9, -9)])]
AN = 'header,#side,#may,#bottom,#cat,#pins,#load{display:none!important}main{display:block!important}#room{position:fixed!important;inset:0!important;height:100%!important;width:100%!important}#room::before{display:none}'
def gio(u):  # giờ trong ngày theo phần của vòng phim
    x, y = zip((0, 10), (.24, 15), (.37, 17.35), (.46, 18.5), (.53, 19.4), (.77, 28.4), (.85, 29.7), (.92, 31), (1, 34)); return float(np.interp(u, x, y)) % 24
def mo(p, w, h, z):
    b = p.chromium.launch(channel='chrome', args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']); g = b.new_page(viewport=dict(width=w, height=h), device_scale_factor=z); g.on('pageerror', lambda e: print('LỖI', e)); return b, g
def ghi(ten, w, h): return subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264rgb', '-qp', '0', '-preset', 'ultrafast', str(K / ten)], stdin=subprocess.PIPE)
def quay(ten, ve, n, dem):  # dem khung cuối hòa dần vào dem khung trước giây 0 nên phim lặp lại không giật
    truoc = [ve(i) for i in range(-dem, 0)]; h, w = truoc[0].shape[:2]; o = ghi(ten, w, h)
    for i in range(n):
        a = ve(i); j = i - (n - dem)
        if j >= 0: k = (j + 1) / (dem + 1); a = (a * (1 - k) + truoc[j] * k + .5).astype(np.uint8)
        o.stdin.write(a.tobytes())
    o.stdin.close(); o.wait()
CHU = '''.lop{position:fixed;inset:0;z-index:50;pointer-events:none;color:var(--ink);font-family:var(--font-sans)}.mo{position:absolute;inset:50% 0 0;background:linear-gradient(transparent,color-mix(in srgb,var(--surface) 58%,transparent) 60%,color-mix(in srgb,var(--surface) 82%,transparent))}
.ten{position:absolute;left:0;top:0;white-space:nowrap;font:650 17px/1.2 var(--font-display);letter-spacing:-.02em;text-shadow:0 0 2px var(--surface),0 0 5px var(--surface),0 0 12px var(--surface)}.dt .ten{font-size:11.5px}
.chu{position:absolute;text-shadow:0 0 3px var(--surface),0 0 14px var(--surface)}h2{margin:0;font-family:var(--font-display);font-weight:600;letter-spacing:-.04em;line-height:1.04;font-size:60px}.dt h2{font-size:36px}p{margin:14px 0 0;font-size:16.5px;line-height:1.55;text-wrap:pretty}.dt p{font-size:15px;line-height:1.5;margin-top:9px}
.kpi{display:flex;gap:24px;border-top:1px solid var(--border-strong);padding-top:13px}.dt .kpi{justify-content:space-between;margin-top:15px}.kpi strong{display:block;font:600 27px/1.1 var(--font-display);letter-spacing:-.045em}.dt .kpi strong{font-size:21px}.kpi span{font-size:13px}.dt .kpi span{font-size:11.5px}'''
def dau(size, giay=24, chi=None):
    w, h, z = RONG[size]; pc = size == 'pc'; n = giay * FPS; ten = {d[0]: d[1] if pc else d[1].replace(' Pixel', '') for d in (*DA, KN)}; p1 = 'Ứng dụng AI và fullstack web. Mỗi bàn trong văn phòng này là một dự án mình đang làm.'
    kpi = '<div class="kpi">' + ''.join(f'<div><strong>{a}</strong><span>{b}</span></div>' for a, b in (('5 bàn', 'Dự án đang làm'), ('407', 'Hiệu ứng pixel'), ('207', 'Hiệu ứng miễn phí'))) + '</div>'; h2 = '<h2>Trần Nhật<br>Thịnh</h2>'
    trong = '<i class="mo"></i>' + ''.join(f'<b class="ten" data-id="{k}">{v}</b>' for k, v in ten.items()) + (f'<div class="chu" style="left:32px;bottom:28px;width:380px">{h2}<p>{p1}</p></div><div class="chu" style="right:32px;bottom:28px">{kpi}</div>' if pc else f'<div class="chu" style="left:18px;right:18px;top:292px">{h2}<p>{p1}</p>{kpi}</div>')
    with sync_playwright() as p:
        b, g = mo(p, w, h, z); g.add_init_script('window.__full = ' + json.dumps(dict(area=VUNG[size]))); g.goto('http://127.0.0.1:8803/office/'); g.wait_for_selector('body.ready', timeout=40000); g.add_style_tag(content=AN)
        g.evaluate("([t, c, s]) => { for (const m of ['folvra', 'claude-dark']) { const o = document.createElement('div'); o.className = 'phu'; for (const sh of document.styleSheets) { let ds = []; try { ds = [...sh.cssRules]; } catch {} for (const q of ds) if (q.selectorText?.includes(`html[data-world=\"${m}\"]`)) for (const k of q.style) if (k.startsWith('--')) o.style.setProperty(k, q.style.getPropertyValue(k)); } document.body.append(o); const r = o.attachShadow({ mode: 'open' }); r.innerHTML = `<style>${c}</style><div class=\"lop ${s}\">${t}</div>`; } }", [trong, CHU, size]); g.wait_for_timeout(3000)
        g.evaluate("""pc => { window.__ve = (t, gio, vong, ca, az, el) => { const o = __phim(t, .05, gio, vong, ca, az, el), k = Math.min(1, Math.max(0, (o.toi - .30) / .30)); document.querySelectorAll('.phu').forEach((e, i) => { const l = e.shadowRoot.querySelector('.lop'); l.style.opacity = i ? k : 1; l.querySelectorAll('.ten').forEach(b => { const [x, y, r, ny] = o.nhan[b.dataset.id]; b.style.transform = b.dataset.id === 'rofa' ? `translate(${x + r * 1.12}px,${y}px) translate(0,-50%)` : `translate(${Math.max(x, b.offsetWidth / 2 + 6)}px,${ny}px) translate(-50%,-100%)`; }); if (!i) l.style.opacity = 1 - k * k; }); }; }""", pc)
        def ve(i):
            u = i / n; g.evaluate('a => __ve(...a)', [50 + i / FPS, gio(u % 1), u % 1, giay, 5.5 * np.sin(u * 2 * np.pi), 1.6 * np.sin(u * 4 * np.pi)]); return np.array(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
        if chi: [Image.fromarray(ve(int(c * n))).save(K / f'thu-dau-{size}-{j}.png') for j, c in enumerate(chi)]
        else: quay(f'dau-{size}.mkv', ve, n, 10)
        b.close()
def may(size, i): (x, y), h, ds = VUON[i]; return h, dict(t=[x, y, 0], az=-47, el=30, d=CAO / (2 * PPM[size] * .3153)), ds and lo(x, y, *ds)
def vuon(size, nen=False, giay=14, chi=None):
    w, _, z = RONG[size]; k = KHE[size]; n = giay * FPS
    with sync_playwright() as p:
        b, g = mo(p, w, CAO, z); g.add_init_script('window.__full = {"area":[-.9,-.5,.9,.6]}'); g.goto('http://127.0.0.1:8803/office/'); g.wait_for_selector('body.ready', timeout=40000); g.add_style_tag(content=AN); g.wait_for_timeout(2500)
        for i in range(len(VUON)) if chi is None else chi:
            h, c, d = may(size, i); cl = dict(x=0, y=(CAO - k) / 2, width=w, height=k); g.evaluate('a => __vuon(...a)', [50, h, c, None]); Image.open(io.BytesIO(g.screenshot())).convert('RGB').save(K / f'nen-{i}-{size}.png', compress_level=1)
            if nen: g.evaluate('a => __vuon(...a)', [50, h, c, d, .1, giay]) if d else 0; Image.open(io.BytesIO(g.screenshot(clip=cl))).convert('RGB').save(K / f'thu-vuon-{i}-{size}.png'); continue
            def ve(j): g.evaluate('a => __vuon(...a)', [50 + j / FPS, h, c, d, (j / n) % 1, giay]); return np.array(Image.open(io.BytesIO(g.screenshot(clip=cl))).convert('RGB'))
            quay(f'vuon-{i}-{size}.mkv', ve, n, 10)
        b.close()
if __name__ == '__main__':
    a = sys.argv[1:]; so = [float(x) for x in a if x.replace('.', '').isdigit()]
    for s in ('pc', 'dt'):
        if s in a or not {'pc', 'dt'} & set(a):
            if 'dau' in a: dau(s, chi=so or None)
            if 'vuon' in a or 'nen' in a: vuon(s, 'nen' in a, chi=[int(x) for x in so] or None)
