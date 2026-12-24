import pathlib
def pic(n,alt,w): return f'<picture><source media="(prefers-color-scheme: dark)" srcset="assets/office/{n}-toi.webp"><img src="assets/office/{n}-sang.webp" {w} alt="{alt}"></picture>'
G='https://github.com/Thinh065/'; W='align="left" width="36%"'
J=[('vanphongai','VanPhongAI',G+'VanPhongAI','Harness cho đội AI viết code','Claude lập kế hoạch và duyệt, nhiều thợ Codex làm song song, mỗi thợ một nhánh Git riêng. Đạt kiểm tra mới gộp, bạn đồng ý mới vào dự án.','Node.js, Claude Code, Codex, Git worktree','Bàn tròn có Claude áo cam đứng cạnh bảng kế hoạch và ba thợ Codex ngồi quanh'),
('thuky','ThuKy',G+'ThuKy','Trợ lý giấy tờ văn phòng','Đọc hóa đơn và hợp đồng tiếng Việt, kể cả ảnh scan. Thông tin cá nhân được che ngay trên máy trước khi gọi AI.','Python, FastAPI, Next.js, React, OCR, MCP, Supabase, n8n','Bàn thư ký với máy quét, kệ hồ sơ và tủ giấy tờ'),
('trainai','TrainAI',G+'TrainAI','Hỏi đáp trên tài liệu','Trả lời câu hỏi từ PDF tiếng Việt và ghi rõ trang nguồn. Soát cả bài thuyết trình để tìm slide nói ngược nhau.','Python, Flask, RAG, ChromaDB, Gemini, MongoDB, Next.js','Bàn học cạnh tủ sách cao, trên tường có bảng ghi số trang'),
('projtt','ProjTT',G+'ProjTT','Chat với nhiều mô hình AI','Một khung chat cho nhiều mô hình AI, kèm bot tư vấn tuyển sinh trả lời từ tài liệu thật của trường.','Node.js, Express, MongoDB, RAG, Gemini, Next.js, React','Bàn có hai màn hình khung chat và bảng ghim giấy nhớ'),
('kurotsuki','KuroTsuki Pixel','https://thinh065.github.io/kurotsuki-pixel-vfx-showcase/','Hiệu ứng và âm thanh cho game','Hiệu ứng pixel 64×64 khớp từng khung hình với âm thanh stereo. Có sẵn bộ nạp cho Unity và Godot.','Pixel VFX, SFX stereo, Unity, Godot, GameMaker','Góc làm game với máy arcade tím, trăng khuyết và thanh kiếm pixel trên tường')]
t=pic('phong','Trần Nhật Thịnh. Văn phòng 3D nhìn từ trên xuống: bốn bàn làm việc sát tường, một bàn tròn có bốn người, một con mèo pixel trên sàn','width="100%"')
NUT=lambda n,alt,url,h=46: f'<a href="{url}">'+pic('nut-'+n,alt,f'height="{h}"')+'</a>'; V='https://thinh065.github.io/Thinh065/'; K='https://thinh065.github.io/kurotsuki-pixel-vfx-showcase/'; I='https://trannhatthinh.itch.io/'
t+='\n\nMình làm ứng dụng AI và fullstack web. Mỗi bàn trong văn phòng này là một dự án mình đang làm, bạn có thể mở ra, xoay phòng và ghé từng bàn.\n\n'+NUT('mo','Mở văn phòng 3D',V,54)+' '+NUT('thu-hieu-ung','Thử hiệu ứng',K,54)+' '+NUT('itch','Cửa hàng itch.io',I,54)+'\n\n<br>\n'
for i,n,u,k,d,s,a in J:
    chips=' '.join(f'<code>{x}</code>' for x in s.split(', ')); go=NUT('chay-thu','Chạy thử trên web',u) if i=='kurotsuki' else NUT('ma-nguon','Xem mã nguồn',u)
    t+='\n'+pic(i,a,W)+f'\n\n<br>\n\n### '+pic('icon-'+i,'','height="30" align="top"')+f' {n}\n\n**{k}**\n\n{d}\n\n{chips}\n\n{go} {NUT("ghe-ban","Ghé bàn "+n,V+"#"+i)}\n\n<br clear="left">\n'
t+='\nVăn phòng 3D phát triển tiếp từ <a href="https://github.com/vinaichatbot-rgb/van-phong-ao-3d">van-phong-ao-3d</a>, giấy phép MIT.\n'
pathlib.Path('README.md').write_text(t,encoding='utf8',newline='\n')
