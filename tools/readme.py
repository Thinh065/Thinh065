"""python readme.py : viết README.md từ tools/noidung.py và ảnh trong assets/the. Một bộ ảnh duy nhất cho cả giao diện sáng lẫn tối của GitHub.
Mọi ảnh nằm trong một đoạn, không có khoảng trắng ở giữa, nên không hở nền."""
import pathlib
from noidung import DA, DAU, KN, V
A = 'assets/the/'; DT = 'media="(max-width: 767px)"'
def pic(n, alt, w): return f'<picture><source {DT} srcset="{A}{n}-dt.webp"><img src="{A}{n}-pc.webp" width="{w}" align="top" alt="{alt}"></picture>'
def phim(n, alt): return f'<picture><source type="image/avif" {DT} srcset="{A}{n}-dt.avif"><source type="image/avif" srcset="{A}{n}-pc.avif"><source {DT} srcset="{A}{n}-dt.webp"><img src="{A}{n}-pc.webp" width="100%" align="top" alt="{alt}"></picture>'
nut = lambda n, alt, url, w: f'<a href="{url}">{pic(n, alt, w)}</a>'
t = '<p>' + phim('dau', 'Trần Nhật Thịnh. Ứng dụng AI và fullstack web. Mỗi bàn trong văn phòng này là một dự án mình đang làm. 5 dự án, 407 hiệu ứng pixel, mỗi cái một âm thanh riêng.') + ''.join(nut(f'dau-n{j}', c, u, '33.33%') for j, (_, _, c, _, u) in enumerate(DAU, 1))
for i, (id, ten, _, _, loai, mt, tech, b) in enumerate((KN, *DA)): t += phim(f'vuon-{i}', '') + pic(id, f'{ten}. {loai}. {mt} Công nghệ: {tech}.', '100%') + nut(id + '-n1', f'{b[1]} {ten}', b[3], '50%') + nut(id + '-n2', f'Ghé bàn {ten} trong phòng 3D' if id != 'rofa' else 'Xem kinh nghiệm ở ROFA trên web portfolio', V + '#' + id, '50%')
t += phim('vuon-6', '') + '</p>\n'
t += '\nVăn phòng 3D phát triển tiếp từ <a href="https://github.com/vinaichatbot-rgb/van-phong-ao-3d">van-phong-ao-3d</a>, giấy phép MIT.\n'
(pathlib.Path(__file__).parent.parent / 'README.md').write_text(t, encoding='utf8', newline='\n')
