"""python nen_phim.py [pc|dt] [dau|vuon] : nén phim gốc trong web/anh/khung ra ảnh động AVIF (kèm ảnh tĩnh WebP cho máy cũ) trong assets/the.
Khoảng vườn: mép trên dưới hòa vào ảnh vườn đứng yên nằm sau thẻ, có bóng của thẻ trên và thẻ dưới, nên cả trang là một nền liền."""
import io, pathlib, subprocess, sys
import numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
from phim import CAO, K, KHE, RONG, VUON
from the import CSS, LE
O = pathlib.Path(__file__).parent.parent / 'assets/the'; T = K / 'tam'; T.mkdir(exist_ok=True); R0 = dict(pc=22, dt=18)
MAU = 'setparams=colorspace=bt709:color_primaries=bt709:color_trc=iec61966-2-1'
def goc(w, h, r, tren, z):  # mặt nạ bo góc: True bo hai góc trên, False bo hai góc dưới
    m = Image.new('L', (w * 4, h * 4), 0); d = ImageDraw.Draw(m); R = r * z * 4; d.rounded_rectangle((0, 0 if tren else -2 * R, w * 4 - 1, h * 4 - 1 + (2 * R if tren else 0)), R, 255); return m.resize((w, h), Image.LANCZOS)
def bong(size):  # bóng của thẻ trên và thẻ dưới đổ vào khoảng vườn, lấy đúng kiểu dáng của thẻ
    w, _, z = RONG[size]; k = KHE[size]; ra = {}
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome'); g = b.new_page(viewport=dict(width=w, height=k + 600), device_scale_factor=z)
        for ten, tr, du in (('dau', 'width:%dpx;left:0;border-radius:0 0 var(--R) var(--R)' % w, 1), ('giua', '', 1), ('cuoi', '', 0)):
            the = lambda y, st: f'<div class="the" style="position:absolute;height:300px;top:{y}px;left:{LE[size]}px;width:{w - 2 * LE[size]}px;{st}"></div>'
            g.set_content(f'<html data-world="folvra"><link rel="stylesheet" href="http://127.0.0.1:8803/vpa.css"><style>{CSS}html,body{{margin:0}}</style><body><div class="w {size}" style="height:{k + 600}px;padding:0">{the(0, tr)}{the(300 + k, "") if du else ""}</div>', wait_until='networkidle')
            ra[ten] = Image.open(io.BytesIO(g.screenshot(omit_background=True, clip=dict(x=0, y=300, width=w, height=k)))).convert('RGBA')
        b.close()
    return ra
def nen(ten, size, lop, mat, crf, tinh):
    v = K / f'{ten}-{size}.mkv'; w, h = map(int, subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', str(v)], text=True).strip().split(',')[:2])
    lenh = ['-i', str(v)]; f = '[0:v]format=gbrp'
    if lop is not None: a = T / f'{ten}-{size}-lop.png'; lop.save(a); lenh += ['-i', str(a)]; f += '[x];[x][1:v]overlay=format=gbrp:eof_action=repeat'
    if mat is None: f += f',scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,{MAU}[c]'; ra = ['-map', '[c]']
    else: a = T / f'{ten}-{size}-mat.png'; mat.save(a); lenh += ['-loop', '1', '-r', '20', '-i', str(a)]; f += f',scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,{MAU}[c];[{1 if lop is None else 2}:v]format=gray,setparams=colorspace=bt709:range=pc[d]'; ra = ['-map', '[c]', '-map', '[d]', '-shortest']
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *lenh, '-filter_complex', f, *ra, *(['-c:v:0', 'libsvtav1', '-crf:v:0', str(crf + 5), '-preset', '6', '-c:v:1', 'libaom-av1', '-crf:v:1', '20'] if ten == 'dau' else ['-c:v', 'libaom-av1', '-crf', str(crf)]), '-cpu-used', '6', '-row-mt', '1', '-threads', '4', '-loop', '0', str(O / f'{ten}-{size}.avif')], check=True, stderr=subprocess.DEVNULL if ten == 'dau' else None)
    q = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(tinh), '-i', str(v), '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout; i = Image.fromarray(np.frombuffer(q, np.uint8).reshape(h, w, 3)).convert('RGBA')
    if lop is not None: i.alpha_composite(lop)
    if mat is not None: i.putalpha(mat)
    else: i = i.convert('RGB')
    i.save(O / f'{ten}-{size}.webp', quality=84, method=5); return f'{ten}-{size} {(O / f"{ten}-{size}.avif").stat().st_size // 1024} KB'
def viec(size, phan):
    w, h, z = RONG[size]; k = KHE[size]; ds = []
    if 'dau' in phan: ds.append(('dau', size, None, goc(w * z, h * z, R0[size], True, z), 31, 2))
    if 'vuon' in phan:
        bo = bong(size); m = 10 * z; doc = np.clip(1 - np.minimum(np.arange(k * z), np.arange(k * z)[::-1]) / m, 0, 1)
        for i in range(len(VUON)):
            y = (CAO - k) // 2 * z; q = Image.open(K / f'nen-{i}-{size}.png').convert('RGB').crop((0, y, w * z, y + k * z)); a = np.repeat((doc * 255).astype(np.uint8)[:, None], w * z, 1)
            if i == len(VUON) - 1: a[k * z // 2:] = 0
            lop = q.convert('RGBA'); lop.putalpha(Image.fromarray(a)); lop.alpha_composite(bo['dau' if i == 0 else 'cuoi' if i == len(VUON) - 1 else 'giua'])
            ds.append((f'vuon-{i}', size, lop, goc(w * z, k * z, R0[size], False, z) if i == len(VUON) - 1 else None, 33, 5))
    return ds
if __name__ == '__main__':
    a = set(sys.argv[1:]) - {"tung"}; ds = [d for s in ('pc', 'dt') if s in a or not a & {'pc', 'dt'} for d in viec(s, a & {'dau', 'vuon'} or {'dau', 'vuon'})]
    with ThreadPoolExecutor(1 if "tung" in sys.argv else 2) as x:
        for r in x.map(lambda d: nen(*d), ds): print(r, flush=True)
