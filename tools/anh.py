"""python anh.py [sang|toi] [phong|ban] : chụp phòng 3D và từng bàn (web/anh) để tools/the.py ghép thẻ README và ảnh bìa khi chia sẻ link. Cần máy chủ xem thử ở cổng 8803."""
import base64, io, json, pathlib, sys
import numpy as np
from scipy import ndimage
from PIL import Image
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).parent.parent; A = R / 'web/anh'; A.mkdir(parents=True, exist_ok=True)
def shot(dark, part):
    n = 'toi' if dark else 'sang'
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome', args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']); g = b.new_page(viewport=dict(width=1200, height=960) if part == 'phong' else dict(width=760, height=700), device_scale_factor=1.5 if part == 'phong' else 1, color_scheme='dark' if dark else 'light'); g.add_init_script('window.__full = true'); g.goto('http://127.0.0.1:8803/'); g.wait_for_selector('body.ready', timeout=40000)
        g.add_style_tag(content=f'html,body{{background:transparent!important}}header,#side,#hint,#dock{{display:none!important}}main{{display:block!important}}#room{{inset:0 0 auto!important;height:945px;-webkit-mask:linear-gradient(#000 92%,transparent),linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent);-webkit-mask-composite:source-in}}#pins{{visibility:hidden}}'); g.wait_for_timeout(3000)
        def save(name, w, q=86, trim=True):
            i = Image.open(io.BytesIO(g.screenshot(omit_background=True))).convert('RGBA'); i = i.crop(i.split()[3].point(lambda a: 255 * (a > 10)).getbbox()) if trim else i; i.thumbnail((w, 9999), Image.LANCZOS); i.save(A / f'{name}-{n}.webp', quality=q, method=6); return name, i.size, (A / f'{name}-{n}.webp').stat().st_size
        def save3d(name, w):  # lấy thẳng ảnh từ khung 3D, nhanh hơn chụp cả trang nhiều
            d = g.evaluate("new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(document.querySelector('canvas').toDataURL('image/png')))))"); i = Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGBA'); p = np.array(i); L, k = ndimage.label(p[..., 3] > 10, np.ones((3, 3))); p[L != 1 + np.argmax(np.bincount(L.ravel())[1:])] = 0; i = Image.fromarray(p); i = i.crop(i.getbbox()); i.thumbnail((600, 600), Image.LANCZOS); o = Image.new('RGBA', (w, 700)); o.paste(i, ((w - i.width) // 2, (700 - i.height) // 2)); o.save(A / f'{name}-{n}.webp', quality=86, method=6); return name, i.size
        if part == 'phong':
            print(n, save('phong', 1692, trim=False))
            pos = g.evaluate("[...document.querySelectorAll('#pins>div')].map(e => { const m = new DOMMatrix(e.style.transform); return [m.e / 1200, m.f / 960, e.className.split(' ')[0]]; })"); (A / 'nhan.json').write_text(json.dumps(pos, ensure_ascii=False), encoding='utf8')
            if not dark:
                q = b.new_page(viewport=dict(width=1600, height=840), color_scheme='light'); q.goto('http://127.0.0.1:8803/'); q.wait_for_selector('body.ready', timeout=40000); q.wait_for_timeout(2500); Image.open(io.BytesIO(q.screenshot())).convert('RGB').resize((1200, 630), Image.LANCZOS).save(R / 'docs/cover.jpg', quality=90)
        else:
            g.add_style_tag(content='#room{height:100%!important;-webkit-mask:none}'); g.wait_for_timeout(500)
            for k in ('vanphongai', 'thuky', 'trainai', 'projtt', 'kurotsuki'): g.evaluate(f"__shot('{k}')"); g.wait_for_timeout(900); print(n, save3d(k, 620))
        b.close()
if __name__ == '__main__':
    a = set(sys.argv[1:])
    for part in ('phong', 'ban'):
        for d in (False, True):
            if (not a & {'sang', 'toi'} or ('toi' if d else 'sang') in a) and (not a & {'phong', 'ban'} or part in a): shot(d, part)
