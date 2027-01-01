"""python light.py <thư mục tạm>: khử nhiễu bản ánh sáng, nén thành ảnh cho trang web"""
import sys, json, pathlib
from concurrent.futures import ThreadPoolExecutor
import numpy as np, cv2
S = pathlib.Path(sys.argv[1]); O = pathlib.Path(__file__).parent.parent / 'docs/office'; (O / 'light').mkdir(exist_ok=True); m = json.loads((O / 'office.json').read_text())
def one(k):
    a = np.load(S / f'lm_{k}.npy').astype('f4'); lum = a.max(2); hole = lum < (.012 if k.endswith('d') else .0025)  # khe giữa các mảnh và chỗ bị che kín
    if k[0] == 'a': hole |= lum < .45 * cv2.medianBlur(np.where(hole, 0, lum).astype('f4'), 5) * (cv2.dilate(hole.astype('u1'), np.ones((3, 3))) > 0)  # điểm ảnh ở mép chỉ được phủ một phần
    from scipy.ndimage import distance_transform_edt as edt; ix = edt(hole, return_distances=False, return_indices=True); a = a[ix[0], ix[1]]; mx = float(np.percentile(a.max(2)[a.max(2) > 1e-4], 99.7)) * 1.05; q = np.sqrt(np.clip(a / mx, 0, 1))
    med = cv2.medianBlur(q, 3); q = np.where(np.abs(q - med) > .10, med, q)  # đốm sáng lẻ
    q = cv2.bilateralFilter(q, 7, .045, 2.2) if k.endswith('d') else cv2.bilateralFilter(cv2.bilateralFilter(cv2.medianBlur(q, 5) if k[0] == 'f' else q, 13, .10, 4.5), 13, .05, 5); cv2.imwrite(str(O / f'light/{k}.webp'), (q[..., ::-1] * 255 + .5).astype('u1'), [cv2.IMWRITE_WEBP_QUALITY, 88]); return k, round(mx, 4), a.shape, (O / f'light/{k}.webp').stat().st_size
K = [k for k in ('atlas_d', 'atlas_n', 'floor_d', 'floor_n') if (S / f'lm_{k}.npy').exists()]; R = {r[0]: r for r in ThreadPoolExecutor(4).map(one, K)}; print(*R.values(), sep='\n')
old = m.get('max', {}); g = lambda k: R[k][1] if k in R else 1; m['max'] = {t: [g(t + '_d'), g(t + '_n')] for t in ('atlas', 'floor')}; m['floor'] = [-5.4, -4.9, 10.8, 9.4]; (O / 'office.json').write_text(json.dumps(m, separators=(',', ':')))
