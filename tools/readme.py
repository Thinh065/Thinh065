"""python readme.py : viết README.md từ tools/noidung.py và thẻ trong assets/the."""
import pathlib
from noidung import DA, DAU, KN, V
A = 'assets/the/'
def pic(n, alt, w): return f'<picture><source media="(max-width: 767px) and (prefers-color-scheme: dark)" srcset="{A}{n}-dt-toi.webp"><source media="(max-width: 767px)" srcset="{A}{n}-dt-sang.webp"><source media="(prefers-color-scheme: dark)" srcset="{A}{n}-pc-toi.webp"><img src="{A}{n}-pc-sang.webp" width="{w}" align="top" alt="{alt}"></picture>'
nut = lambda n, alt, url, w: f'<a href="{url}">{pic(n, alt, w)}</a>'
t = pic('dau', 'Trần Nhật Thịnh. Ứng dụng AI và fullstack web. Mỗi bàn trong văn phòng này là một dự án mình đang làm. 5 dự án, 1.000 hiệu ứng pixel, 1.100 âm thanh game.', '100%') + ''.join(nut(f'dau-n{j}', c, u, '33.33%') for j, (_, _, c, _, u) in enumerate(DAU, 1)) + '\n'
for id, ten, _, _, loai, mt, tech, b in (KN, *DA): t += '\n' + pic(id, f'{ten}. {loai}. {mt} Công nghệ: {tech}.', '100%') + nut(id + '-n1', f'{b[1]} {ten}', b[3], '50%') + nut(id + '-n2', f'Ghé bàn {ten} trong phòng 3D' if id != 'rofa' else 'Xem kinh nghiệm ở ROFA trên web portfolio', V + '#' + id, '50%') + '\n'
t += '\nVăn phòng 3D phát triển tiếp từ <a href="https://github.com/vinaichatbot-rgb/van-phong-ao-3d">van-phong-ao-3d</a>, giấy phép MIT.\n'
(pathlib.Path(__file__).parent.parent / 'README.md').write_text(t, encoding='utf8', newline='\n')
