"""Sinh README.md: python tools/readme.py"""
import pathlib
R = pathlib.Path(__file__).parent.parent
def pic(name, alt, attr, form=True):
    s = lambda f, t: f"assets/{name}-{f + '-' if f else ''}{t}.webp"
    src = [("(max-width: 600px) and (prefers-color-scheme: dark)", s("mobile", "dark")), ("(max-width: 600px)", s("mobile", "light"))] if form else []
    src.append(("(prefers-color-scheme: dark)", s("desk" if form else "", "dark")))
    return "<picture>" + "".join(f'<source media="{m}" srcset="{u}">' for m, u in src) + f'<img src="{s("desk" if form else "", "light")}" {attr} alt="{alt}"></picture>'
a = lambda url, inner: f'<a href="{url}">{inner}</a>'
G = "https://github.com/Thinh065"; SHOW = "https://thinh065.github.io/kurotsuki-pixel-vfx-showcase/"; SHOP = "https://trannhatthinh.itch.io/"
W = [("thuky", f"{G}/ThuKy", 846, "ThuKy, trợ lý giấy tờ văn phòng. Đọc hóa đơn và hợp đồng tiếng Việt, kể cả ảnh scan. Thông tin cá nhân được che ngay trên máy trước khi gọi AI. Python, FastAPI, Next.js, React, TypeScript, OCR, MCP, Supabase, n8n."),
     ("trainai", f"{G}/TrainAI", 423, "TrainAI, hỏi đáp trên tài liệu. Trả lời câu hỏi từ PDF tiếng Việt và ghi rõ trang nguồn, soát bài thuyết trình để tìm slide nói ngược nhau. Python, Flask, RAG, ChromaDB, Gemini."),
     ("projtt", f"{G}/ProjTT", 423, "ProjTT, chat với nhiều mô hình AI, kèm bot tư vấn tuyển sinh trả lời từ tài liệu thật của trường. Node.js, Express, MongoDB, RAG, Gemini."),
     ("vanphongai", f"{G}/VanPhongAI", 423, "VanPhongAI, văn phòng 3D cho đội AI. Biến các phiên Claude Code và Codex đang chạy thành robot ngồi làm việc. Node.js, Three.js."),
     ("kurotsuki", SHOW, 423, "KuroTsuki Pixel, hiệu ứng pixel 64×64 khớp từng khung hình với âm thanh stereo, có sẵn bộ nạp cho Unity và Godot. Bấm để chạy thử trên web.")]
hero = a(f"{G}?tab=repositories", pic("hero", "Trần Nhật Thịnh, ứng dụng AI và fullstack web. Văn phòng 3D có năm bàn, mỗi bàn là một dự án: ThuKy, TrainAI, ProjTT, VanPhongAI, KuroTsuki Pixel.", 'width="846" align="top"'))
btn = "\n".join(a(u, pic(n, t, 'height="52"', False)) for n, u, t in [("btn-play", SHOW, "Chạy thử KuroTsuki"), ("btn-store", SHOP, "Cửa hàng itch.io"), ("btn-repos", f"{G}?tab=repositories", "Tất cả mã nguồn")])
# các thẻ viết liền nhau, không xuống dòng: khoảng trắng sẽ đẩy thẻ thứ hai xuống hàng dưới
cards = "".join(a(u, pic(n, t, f'width="{w}" align="top"')) for n, u, w, t in W)
(R / "README.md").write_text(f"""<p align="center">{hero}</p>

<p align="center">
{btn}
</p>

<p align="center">{cards}</p>

<p align="center"><sub>Ảnh chụp ứng dụng dùng dữ liệu mẫu. VanPhongAI phát triển tiếp từ <a href="https://github.com/vinaichatbot-rgb/van-phong-ao-3d">van-phong-ao-3d</a> (giấy phép MIT).</sub></p>
""", encoding="utf8", newline="\n")
