"""Sinh README.md: python tools/readme.py

README là một bức tranh dài cắt thành các mảnh khít nhau. Chỉ mảnh có nút mới được gắn link; ảnh trong <picture>
không có link thì GitHub để yên, bấm vào không chuyển trang. Bề rộng tính theo %, trùng với đường cắt lúc xuất ảnh.
"""
import math, pathlib
R = pathlib.Path(__file__).parent.parent
MOBILE = "(max-width: 600px), (min-width: 768px) and (max-width: 900px)"
def pic(name, w, alt="", url=None):
    pct = f"{math.floor(w * 1e6) / 1e4:g}%"
    p = f'<picture><source media="{MOBILE}" srcset="assets/{name}-mobile.webp"><img src="assets/{name}-desk.webp" width="{pct}" align="top" alt="{alt}"></picture>'
    return f'<a href="{url}">{p}</a>' if url else p
G = "https://github.com/Thinh065"; SHOW = "https://thinh065.github.io/kurotsuki-pixel-vfx-showcase/"; SHOP = "https://trannhatthinh.itch.io/"
def pair(k, left, right): return [(f"{k}1", .045), (f"{k}2", .425, *left), (f"{k}3", .06), (f"{k}4", .425, *right), (f"{k}5", .045)]
PARTS = [
    ("hero", 1, "Trần Nhật Thịnh, ứng dụng AI và fullstack web. Bản đồ mã nguồn dạng bộ não bằng sao, dựng từ 4.096 nút và 7.846 mối nối do graphify đọc ra. Năm vùng là năm dự án: ThuKy, TrainAI, ProjTT, VanPhongAI, KuroTsuki Pixel."),
    ("btn-play", 1 / 3, "Chạy thử KuroTsuki", SHOW), ("btn-store", 1 / 3, "Cửa hàng itch.io", SHOP), ("btn-repos", 1 / 3, "Tất cả mã nguồn", f"{G}?tab=repositories"),
    ("a", 1, "ThuKy, trợ lý giấy tờ văn phòng. Đọc hóa đơn và hợp đồng tiếng Việt, kể cả ảnh scan. Thông tin cá nhân được che ngay trên máy trước khi gọi AI. Python, FastAPI, Next.js, React, TypeScript, OCR, MCP, Supabase, n8n."),
    ("b1", .045), ("b2", 5 / 12 - .045, "Xem mã nguồn ThuKy", f"{G}/ThuKy"), ("b3", 7 / 12),
    ("c", 1, "TrainAI, hỏi đáp trên tài liệu: trả lời câu hỏi từ PDF tiếng Việt và ghi rõ trang nguồn, soát bài thuyết trình để tìm slide nói ngược nhau. ProjTT, chat với nhiều mô hình AI, kèm bot tư vấn tuyển sinh trả lời từ tài liệu thật của trường."),
    *pair("d", ("Xem mã nguồn TrainAI", f"{G}/TrainAI"), ("Xem mã nguồn ProjTT", f"{G}/ProjTT")),
    ("e1", .5, "VanPhongAI, harness cho đội AI viết code. Claude lập kế hoạch và duyệt, nhiều thợ Codex làm song song, mỗi thợ một nhánh Git riêng. Đạt kiểm tra mới gộp, chủ dự án đồng ý mới vào nhánh chính."),
    ("e2", .5, "KuroTsuki Pixel, hiệu ứng pixel 64×64 khớp từng khung hình với âm thanh stereo, có sẵn bộ nạp cho Unity và Godot."),
    *pair("f", ("Xem mã nguồn VanPhongAI", f"{G}/VanPhongAI"), ("Chạy thử KuroTsuki trên web", SHOW)),
    ("g", 1)]
# các mảnh phải viết liền nhau: một khoảng trắng hay dấu xuống dòng cũng làm hở đường nối
(R / "README.md").write_text(f"""<p align="center">{"".join(pic(*p) for p in PARTS)}</p>

<p align="center"><sub>Ảnh chụp ứng dụng dùng dữ liệu mẫu. VanPhongAI phát triển tiếp từ <a href="https://github.com/vinaichatbot-rgb/van-phong-ao-3d">van-phong-ao-3d</a> (giấy phép MIT).</sub></p>
""", encoding="utf8", newline="\n")
