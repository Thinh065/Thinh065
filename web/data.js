import { CHO } from './cho.js';
export { FACE } from './cho.js';
const gh = 'https://github.com/Thinh065/';
export const ORDER = ['vanphongai', 'thuky', 'trainai', 'projtt', 'kurotsuki'];
export const P = {
  vanphongai: { name: 'VanPhongAI', kind: 'Harness kiểu swarm cho đội AI viết code', ngan: 'Harness swarm viết code', text: 'Cơ chế swarm như Antigravity: Claude chia việc thành từng đợt, nhiều thợ Codex làm song song, mỗi thợ một nhánh riêng. Đạt kiểm tra mới gộp, bạn đồng ý mới vào dự án.', tech: 'Node.js, Claude Code, Codex, Git worktree', here: 'Người áo cam là Claude, ba thợ quanh bàn là Codex. Ba đường màu trên mặt bàn là ba nhánh Git gộp về giữa.', go: ['Xem mã nguồn', gh + 'VanPhongAI'], desk: 'Đội AI viết code', screen: 'code2' },
  thuky: { name: 'ThuKy', kind: 'Trợ lý giấy tờ văn phòng', text: 'Đọc hóa đơn và hợp đồng tiếng Việt, kể cả ảnh scan. Thông tin cá nhân được che ngay trên máy trước khi gọi AI.', tech: 'Python, FastAPI, Next.js, React, OCR, MCP, Supabase, n8n', here: 'Máy quét đang nhả hóa đơn, bìa hồ sơ xếp kín kệ.', go: ['Xem mã nguồn', gh + 'ThuKy'], desk: 'Giấy tờ', screen: 'thuky' },
  trainai: { name: 'TrainAI', kind: 'Hỏi đáp trên tài liệu', text: 'Trả lời câu hỏi từ PDF tiếng Việt và ghi rõ trang nguồn. Soát cả bài thuyết trình để tìm slide nói ngược nhau.', tech: 'Python, Flask, RAG, ChromaDB, Gemini, MongoDB, Next.js', here: 'Tủ sách sau lưng là kho tài liệu mà bot phải đọc.', go: ['Xem mã nguồn', gh + 'TrainAI'], desk: 'Tài liệu', screen: 'trainai' },
  projtt: { name: 'ProjTT', kind: 'Chat với nhiều mô hình AI', text: 'Một khung chat cho nhiều mô hình AI, kèm bot tư vấn tuyển sinh trả lời từ tài liệu thật của trường.', tech: 'Node.js, Express, MongoDB, RAG, Gemini, Next.js, React', here: 'Màn hình dọc là khung chat, chú mèo tím là linh vật của bot.', go: ['Xem mã nguồn', gh + 'ProjTT'], desk: 'Chat AI', screen: 'projtt' },
  kurotsuki: { name: 'KuroTsuki Pixel', kind: 'Hiệu ứng và âm thanh cho game', text: 'Hiệu ứng pixel 64×64 khớp từng khung hình với âm thanh stereo, có sẵn bộ nạp cho Unity và Godot.', tech: 'Pixel VFX, SFX stereo, Unity, Godot, GameMaker', here: 'KuroTsuki nghĩa là trăng đen, nên trên tường có vầng trăng khuyết.', go: ['Chạy thử trên web', 'https://thinh065.github.io/kurotsuki-pixel-vfx-showcase/'], more: ['Xem mã nguồn', gh + 'kurotsuki-pixel-vfx-showcase'], desk: 'Làm game', screen: 'kurotsuki', short: 'KuroTsuki' },
};
// kinh nghiệm đi làm: không có bàn trong phòng và không có mã nguồn công khai
for (const id in P) Object.assign(P[id], CHO[id]);
export const EXP = { id: 'rofa', name: 'ROFA', time: '2 tháng thử việc', kind: 'Làm lại website công ty', role: 'Kỹ sư phát triển nền tảng số và thương mại điện tử', text: 'Làm lại giao diện trang chủ WordPress cho công ty tự động hóa công nghiệp: dựng 10 mẫu thử rồi sửa bằng PHP. Soát link cũ và chuyển hướng để đổi web mà giữ được thứ hạng trên Google.', tech: 'WordPress, PHP, WooCommerce, SEO, Search Console', go: 'https://rofa-energy.com.vn/', lock: 'Mã nguồn của công ty, không công khai.' };
// điểm chính của từng dự án, lấy từ README của kho: các nhánh nhỏ trong sơ đồ
export const DIEM = {
  vanphongai: ['Chia việc, chạy song song', 'Mỗi thợ một nhánh riêng', 'Đạt kiểm tra mới gộp'], thuky: ['Che thông tin cá nhân', 'Đọc ảnh scan', 'Xuất Word, CSV'], trainai: ['Ghi rõ trang nguồn', 'Tìm slide nói ngược nhau'],
  projtt: ['Nhiều AI trong một khung chat', 'Bot tư vấn tuyển sinh'], kurotsuki: ['407 hiệu ứng', 'Mỗi cái một âm thanh', 'Khớp từng khung hình'], rofa: ['10 mẫu thử trang chủ', 'Soát link, chuyển hướng'],
};
