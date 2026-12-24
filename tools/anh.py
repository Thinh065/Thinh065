"""python anh.py [sang|toi] [phong|ban|nut] : chụp ảnh cho README và ảnh bìa khi chia sẻ link. Cần máy chủ xem thử ở cổng 8803."""
import base64, io, pathlib, re, sys
import numpy as np
from scipy import ndimage
from PIL import Image
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).parent.parent; A = R / 'assets/office'; A.mkdir(parents=True, exist_ok=True)
NUT = {'mo': ('btn-primary', 'play', 'Mở văn phòng 3D', 48), 'thu-hieu-ung': ('btn-secondary', 'play', 'Thử hiệu ứng', 48), 'itch': ('btn-secondary', 'bag', 'Cửa hàng itch.io', 48), 'ma-nguon': ('btn-primary', 'code', 'Xem mã nguồn', 40), 'chay-thu': ('btn-primary', 'play', 'Chạy thử trên web', 40), 'ghe-ban': ('btn-secondary', 'screen', 'Ghé bàn này', 40)}
TONE = {'vanphongai': 'terra-c', 'thuky': 'blue-c', 'trainai': 'sage-c', 'projtt': 'plum-c', 'kurotsuki': 'amber-c'}
def nut(dark):  # nút và biểu tượng chụp từ đúng CSS của trang
    n = 'toi' if dark else 'sang'; ic = dict(re.findall(r"(\w+): s\('(.*?)'\)", (R / 'web/icons.js').read_text(encoding='utf8'))); svg = lambda k: f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">{ic[k]}</svg>'
    h = ''.join(f'<p><span id="{k}" class="{c}" style="height:{z}px;font-size:{15 if z < 45 else 17}px;padding:0 {16 if z < 45 else 20}px;gap:9px;margin:4px">{svg(i)}{t}</span></p>' for k, (c, i, t, z) in NUT.items()) + ''.join(f'<p><i id="{k}" class="{c}" style="display:inline-grid;place-items:center;width:34px;height:34px;border-radius:9px;background:var(--s);color:var(--c)">{svg(k).replace("<svg", "<svg width=20 height=20")}</i></p>' for k, c in TONE.items())
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome'); g = b.new_page(device_scale_factor=2, viewport=dict(width=700, height=900)); g.goto('http://127.0.0.1:8803/vpa.css'); g.set_content(f'<html data-world="{"claude-dark" if dark else "folvra"}"><link rel="stylesheet" href="http://127.0.0.1:8803/vpa.css"><link rel="stylesheet" href="http://127.0.0.1:8803/style.css"><body style="overflow:visible"><style>html,body{{background:transparent!important}}span svg{{width:17px!important;height:17px!important}}</style>{h}', wait_until='networkidle')
        for k in [*NUT, *TONE]:
            q = g.locator('#' + k).bounding_box(); e = 3 if k in NUT else 0; Image.open(io.BytesIO(g.screenshot(omit_background=True, clip=dict(x=q['x'] - e, y=q['y'] - e, width=q['width'] + 2 * e, height=q['height'] + 2 * e)))).save(A / f'{"nut" if k in NUT else "icon"}-{k}-{n}.webp', lossless=True, method=6)
        b.close()
def shot(dark, part):
    n = 'toi' if dark else 'sang'; ink = '#f0f6fc' if dark else '#17201f'
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome', args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']); g = b.new_page(viewport=dict(width=1200, height=960) if part == 'phong' else dict(width=760, height=700), device_scale_factor=1.5 if part == 'phong' else 1, color_scheme='dark' if dark else 'light'); g.add_init_script('window.__full = true'); g.goto('http://127.0.0.1:8803/'); g.wait_for_selector('body.ready', timeout=40000)
        g.add_style_tag(content=f'html,body{{background:transparent!important}}header,#side,#hint,#dock{{display:none!important}}main{{display:block!important}}#room{{inset:0 0 auto!important;height:945px;-webkit-mask:linear-gradient(#000 92%,transparent),linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent);-webkit-mask-composite:source-in}}.ten{{position:absolute;left:14px;bottom:22px;font:650 92px/.98 Segoe UI Variable Display;letter-spacing:-.045em;color:{ink}}}.pin-badge,.pin-badge.hub-pin{{height:36px;padding:0 14px;font-size:16.5px}}.pin-sub{{display:none}}'); g.evaluate("document.body.insertAdjacentHTML('beforeend','<div class=ten>Trần Nhật<br>Thịnh</div>')"); g.wait_for_timeout(3000)
        def save(name, w, q=86, trim=True):
            i = Image.open(io.BytesIO(g.screenshot(omit_background=True))).convert('RGBA'); i = i.crop(i.split()[3].point(lambda a: 255 * (a > 10)).getbbox()) if trim else i; i.thumbnail((w, 9999), Image.LANCZOS); i.save(A / f'{name}-{n}.webp', quality=q, method=6); return name, i.size, (A / f'{name}-{n}.webp').stat().st_size
        def save3d(name, w):  # lấy thẳng ảnh từ khung 3D, nhanh hơn chụp cả trang nhiều
            d = g.evaluate("new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(document.querySelector('canvas').toDataURL('image/png')))))"); i = Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGBA'); p = np.array(i); L, k = ndimage.label(p[..., 3] > 10, np.ones((3, 3))); p[L != 1 + np.argmax(np.bincount(L.ravel())[1:])] = 0; i = Image.fromarray(p); i = i.crop(i.getbbox()); i.thumbnail((600, 600), Image.LANCZOS); o = Image.new('RGBA', (w, 700)); o.paste(i, ((w - i.width) // 2, (700 - i.height) // 2)); o.save(A / f'{name}-{n}.webp', quality=86, method=6); return name, i.size
        if part == 'phong':
            print(n, save('phong', 1692, trim=False)); g.evaluate("document.querySelector('.ten').remove()")
            if not dark:
                q = b.new_page(viewport=dict(width=1600, height=840), color_scheme='light'); q.goto('http://127.0.0.1:8803/'); q.wait_for_selector('body.ready', timeout=40000); q.wait_for_timeout(2500); Image.open(io.BytesIO(q.screenshot())).convert('RGB').resize((1200, 630), Image.LANCZOS).save(R / 'docs/cover.jpg', quality=90)
        else:
            g.evaluate("document.querySelector('.ten').remove()"); g.add_style_tag(content='#room{height:100%!important;-webkit-mask:none}'); g.wait_for_timeout(500)
            for k in ('vanphongai', 'thuky', 'trainai', 'projtt', 'kurotsuki'): g.evaluate(f"__shot('{k}')"); g.wait_for_timeout(900); print(n, save3d(k, 620))
        b.close()
if __name__ == '__main__':
    a = set(sys.argv[1:])
    for part in ('phong', 'ban', 'nut'):
        for d in (False, True):
            if (not a & {'sang', 'toi'} or ('toi' if d else 'sang') in a) and (not a & {'phong', 'ban', 'nut'} or part in a): nut(d) if part == 'nut' else shot(d, part)
