"""python anh.py [sang|toi] [phong|ban|khung] : chụp phòng 3D, từng bàn (web/anh) và các khung hình khi mèo ghé bàn (web/anh/khung, không đưa lên git) để tools/the.py ghép thẻ README và ảnh bìa khi chia sẻ link. Cần máy chủ xem thử ở cổng 8803."""
import base64, io, json, pathlib, sys
import numpy as np
from scipy import ndimage
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright
DUONG = ('vanphongai', 'projtt', 'thuky', 'trainai', 'kurotsuki')
KIEU = dict(pc=((1692, 1460), [-.92, -.50, .92, .66]), dt=((990, 1590), [-.96, -.06, .96, .72]))  # cỡ ảnh đầu README và chỗ đặt căn phòng trong ảnh
CHAN = dict(vanphongai=[-1.5, -4.2, 0], projtt=[2.2, 1.5, 0], thuky=[.3, 4.7, 3.2], trainai=[-2.7, 1.2, 0], kurotsuki=[-2.6, -2.5, 0])  # chỗ mèo đứng khi ghé từng bàn
R = pathlib.Path(__file__).parent.parent; A = R / 'web/anh'; A.mkdir(parents=True, exist_ok=True)
AN = 'header,#side,#may,#bottom,#cat,#pins{display:none!important}main{display:block!important}#room{inset:0!important;height:100%!important}#room::before{display:none}'
def shot(dark, part, kieu='pc'):
    n = 'toi' if dark else 'sang'
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome', args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']); (w, h), vung = KIEU[kieu]
        g = b.new_page(viewport=dict(width=760, height=700) if part == 'ban' else dict(width=w, height=h), color_scheme='dark' if dark else 'light'); g.add_init_script('window.__full = ' + ('true' if part == 'ban' else json.dumps(dict(area=vung)))); g.goto('http://127.0.0.1:8803/'); g.wait_for_selector('body.ready', timeout=40000); g.add_style_tag(content=AN); g.wait_for_timeout(3600)
        lay = lambda js: Image.open(io.BytesIO(base64.b64decode(g.evaluate(js).split(',')[1])))
        if part == 'ban':
            for k in DUONG:
                g.evaluate(f"__shot('{k}')"); g.wait_for_timeout(900); i = lay("new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(document.querySelector('canvas').toDataURL('image/png')))))").convert('RGBA'); q = np.array(i); L, _ = ndimage.label(q[..., 3] > 10, np.ones((3, 3))); c = np.bincount(L.ravel()); c[0] = 0; q[..., 3][L != c.argmax()] = 0; i = Image.fromarray(q); i = i.crop(i.split()[3].getbbox()); i.thumbnail((620, 9999), Image.LANCZOS); i.save(A / f'{k}-{n}.webp', quality=86, method=6)
        elif part == 'phong':
            i = lay("__tham('vanphongai', 0, 3)").convert('RGB'); i.save(A / f'phong-{kieu}-{n}.webp', quality=90, method=6); d = g.evaluate("([W, H, c]) => ({ nhan: ['vanphongai', 'thuky', 'trainai', 'projtt', 'kurotsuki', 'rofa'].map(id => { const { c, s } = __sd().noi[id], [x, y] = __chieu(c), r = __sd().tam(id).r; return [id, x, y - r * W / H * 1.02, r, y]; }), chan: Object.fromEntries(Object.entries(c).map(([k, p]) => [k, __chieu(p)])) })", [w, h, CHAN]); (A / f'nhan-{kieu}.json').write_text(json.dumps(d), encoding='utf8'); print(kieu, n, i.size)
        else:
            K = A / 'khung'; K.mkdir(exist_ok=True)
            for id in DUONG:
                for m in (0, .35, .75, 1):
                    if m == 0 and id != DUONG[0]: continue
                    for t in ([m] if id != 'kurotsuki' or m < 1 else [1 + j * .2 for j in range(12)]): lay(f"__tham('{id}', {m}, {3 + max(0, t - 1)})").convert('RGB').save(K / f"{'nghi' if m == 0 else id}-{round(t * 100)}-{kieu}-{n}.png", compress_level=1)
            print(kieu, n, 'khung', len(list(K.glob(f'*-{kieu}-{n}.png'))))
        b.close()
if __name__ == '__main__':
    a = set(sys.argv[1:])
    for part in ('phong', 'ban', 'khung'):
        for d in (False, True):
            for k in ('pc', 'dt'):
                if (not a & {'sang', 'toi'} or ('toi' if d else 'sang') in a) and (not a & {'phong', 'ban', 'khung'} or part in a) and (not a & {'pc', 'dt'} or k in a) and not (part == 'ban' and k == 'dt'): shot(d, part, k)
