"""Nội dung README: dùng chung cho tools/the.py (vẽ thẻ) và tools/readme.py (viết README.md)."""
G = 'https://github.com/Thinh065/'; V = 'https://thinh065.github.io/Thinh065/'; K = 'https://thinh065.github.io/kurotsuki-pixel-vfx-showcase/'; ITCH = 'https://trannhatthinh.itch.io/'
# id, tên, màu, tên bàn, loại, mô tả, công nghệ, nút chính (biểu tượng, chữ, chữ nhỏ, link)
DA = [
    ('vanphongai', 'VanPhongAI', 'terra-c', 'Đội AI viết code', 'Harness cho đội AI viết code', 'Claude lập kế hoạch và duyệt, nhiều thợ Codex làm song song, mỗi thợ một nhánh Git riêng. Đạt kiểm tra mới gộp, bạn đồng ý mới vào dự án.', 'Node.js, Claude Code, Codex, Git worktree', ('code', 'Xem mã nguồn', 'Thinh065/VanPhongAI', G + 'VanPhongAI')),
    ('thuky', 'ThuKy', 'blue-c', 'Giấy tờ', 'Trợ lý giấy tờ văn phòng', 'Đọc hóa đơn và hợp đồng tiếng Việt, kể cả ảnh scan. Thông tin cá nhân được che ngay trên máy trước khi gọi AI.', 'Python, FastAPI, Next.js, React, OCR, MCP, Supabase, n8n', ('code', 'Xem mã nguồn', 'Thinh065/ThuKy', G + 'ThuKy')),
    ('trainai', 'TrainAI', 'sage-c', 'Tài liệu', 'Hỏi đáp trên tài liệu', 'Trả lời câu hỏi từ PDF tiếng Việt và ghi rõ trang nguồn. Soát cả bài thuyết trình để tìm slide nói ngược nhau.', 'Python, Flask, RAG, ChromaDB, Gemini, MongoDB, Next.js', ('code', 'Xem mã nguồn', 'Thinh065/TrainAI', G + 'TrainAI')),
    ('projtt', 'ProjTT', 'plum-c', 'Chat AI', 'Chat với nhiều mô hình AI', 'Một khung chat cho nhiều mô hình AI, kèm bot tư vấn tuyển sinh trả lời từ tài liệu thật của trường.', 'Node.js, Express, MongoDB, RAG, Gemini, Next.js, React', ('code', 'Xem mã nguồn', 'Thinh065/ProjTT', G + 'ProjTT')),
    ('kurotsuki', 'KuroTsuki Pixel', 'amber-c', 'Làm game', 'Hiệu ứng và âm thanh cho game', 'Hiệu ứng pixel 64×64 khớp từng khung hình với âm thanh stereo. Có sẵn bộ nạp cho Unity và Godot.', 'Pixel VFX, SFX stereo, Unity, Godot, GameMaker', ('play', 'Chạy thử trên web', 'Bắn thử 5 hiệu ứng', K)),
]
DAU = [('mo', 'play', 'Mở văn phòng 3D', 'Xoay được, bấm được', V), ('hieu-ung', 'kurotsuki', 'Thử hiệu ứng', 'Chạy ngay trên web', K), ('itch', 'bag', 'Cửa hàng itch.io', 'KuroTsuki Pixel', ITCH)]
