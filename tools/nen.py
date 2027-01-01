"""Nén docs/office/office.mesh: tách từng cột đỉnh, ghi chênh lệch với đỉnh trước rồi gzip. Nhỏ hơn gzip thẳng khoảng 3 lần, không mất dữ liệu.
Chạy một lần sau khi xuất khối từ Blender. Bên giải nén: hàm mo() trong web/phong.js. Kèm bản ánh sáng nửa cỡ cho máy yếu."""
import gzip, json, sys
from pathlib import Path
import numpy as np
from PIL import Image
D = Path(__file__).resolve().parent.parent / 'docs/office'; n = json.loads((D / 'office.json').read_text(encoding='utf8'))['verts']
def mat(a, b): return b''.join(((a >> 8 * i) & 255).astype('u1').tobytes() for i in range(b))
def nen(raw):
    v = np.frombuffer(raw, '<u2', n * 12).reshape(n, 12); ix = np.frombuffer(raw, '<u4', offset=n * 24).astype('i8'); o = [b'VPN1']
    for c in range(12):
        d = np.diff(v[:, c].astype('i4'), prepend=0).astype('<u2').astype('<i2').astype('i4'); o.append(mat(((d << 1) ^ (d >> 31)) & 0xffff, 2))
    o.append(mat(np.maximum.accumulate(np.concatenate([[-1], ix[:-1]])) + 1 - ix, 3)); return b''.join(o)
def mo(z):
    p = np.frombuffer(z, 'u1', offset=4).astype('i8'); v = np.zeros((n, 12), '<u2')
    for c in range(12): x = p[c * 2 * n:(c * 2 + 1) * n] | p[(c * 2 + 1) * n:(c * 2 + 2) * n] << 8; v[:, c] = np.cumsum((x >> 1) ^ -(x & 1)) & 0xffff
    r = p[24 * n:]; m = len(r) // 3; h = r[:m] | r[m:2 * m] << 8 | r[2 * m:] << 16; ix = np.zeros(m, '<u4'); top = -1
    for i, k in enumerate(h.tolist()): e = top + 1 - k; ix[i] = e; top = max(top, e)
    return v.tobytes() + ix.tobytes()
f = D / 'office.mesh'; raw = gzip.decompress(f.read_bytes())
if raw[:4] != b'VPN1':
    z = nen(raw); assert mo(z) == raw, 'giải nén không khớp bản gốc'; truoc = f.stat().st_size; f.write_bytes(gzip.compress(z, 9, mtime=0)); print('khối', truoc, '->', f.stat().st_size)
for a in ('atlas_d', 'atlas_n'):
    im = Image.open(D / 'light' / f'{a}.webp').convert('RGB'); im.resize((im.width // 2, im.height // 2), Image.LANCZOS).save(D / 'light' / f'{a}_nho.webp', quality=86, method=6); print(a, im.size, (D / 'light' / f'{a}_nho.webp').stat().st_size)
