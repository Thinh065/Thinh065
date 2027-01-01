// SỬA NỘI DUNG Ở ĐÂY. Chữ lấy từ portfolio thinh065.github.io/Thinh065, README và mã nguồn của từng kho.
// Toạ độ trang: rộng 1147, cao 1567 (các trang bọc trong `to` viết theo 1000 x 1180 rồi tự phóng lên). x, y là tâm; w là bề rộng; r là độ nghiêng. sau: xếp ngay dưới món trước, cách bấy nhiêu.
// Loại: chu (tiêu đề), o (ô chữ có viền; c là đoạn văn, ds là danh sách), anh (khung ảnh), hinh (hình dán), nut (nút in trên giấy), hoat (hình động, vẽ trong hoat.js), so (ba điểm đáng chú ý)
// vua: chữ trong ô tự lớn tới cỡ này, miễn còn vừa trang; hai mặt của một dự án dùng chung một cỡ chữ
// muc: trang mở đầu mục thứ mấy trong MUC, tờ đó có tai đánh dấu
// Bấm được khi có: mo (mở khung chi tiết của dự án; thêm tep thì mở luôn tệp mã đó), url (mở trang ngoài), toi (lật tới trang)
// giay: 0 kẻ ô kem, 1 xanh da trời, 2 xanh lá nhạt kẻ dòng, 3 vàng bơ
import { dichHet } from './ngon-ngu.js';
const GH = 'https://github.com/Thinh065/', ITCH = 'https://trannhatthinh.itch.io/';
export const LIENHE = 'https://github.com/Thinh065', EMAIL = 'trannhatthinh2004@gmail.com', DT = '0358490056';      // thông tin liên hệ hiện trên trang Contact
export const TEN = 'Trần Nhật Thịnh';
export const MUC = ['About', 'ROFA', 'VanPhong', 'ThuKy', 'TrainAI', 'ProjTT', 'Kuro', 'Contact'];

// Mỗi dự án nằm trọn trong một lần mở, hai mặt giấy. Trái: ảnh, tổng quan, công nghệ, kỹ năng. Phải: quy trình, thách thức, kiến trúc, mã nguồn.
// Người đọc chính là HR: xưng em, gọi anh/chị; nói sản phẩm giúp được gì trước, kỹ thuật sau. ky2: bản viết kỹ cho người làm kỹ thuật, chỉ hiện trong khung chi tiết.
// chu: tổng quan; so: ba điểm đáng chú ý; cach: các bước; kho: thách thức và giải pháp; ky: công nghệ; nang: kỹ năng
// git: tên kho GitHub công khai. tep: các tệp cho xem ngay trong trang [đường dẫn, tệp này làm gì, tên nút trên giấy]
export const DU_AN = {
  rofa: { ten: 'ROFA', loai: 'Làm mới website doanh nghiệp, 2 tháng thử việc', anh: 'da-rofa', web: ['Mở website ROFA', 'https://rofa-energy.com.vn/'],
    chu: 'Làm mới website cho ROFA, công ty về tự động hóa công nghiệp. Em phụ trách giao diện trang chủ và phần chuyển nội dung từ website cũ sang website mới.',
    cach: ['Dựng 10 prototype trang chủ để chốt hướng thiết kế.', 'Làm theme WordPress riêng theo prototype đã chốt.', 'Rà toàn bộ URL cũ và redirect sang URL mới.'],
    kho: ['Website đổi cả giao diện lẫn đường dẫn thì dễ mất hạng trên Google. Em dẫn từng URL cũ sang đúng trang mới để hạn chế việc này.'],
    ky: 'WordPress, PHP, WooCommerce\nSEO, redirect mapping, Search Console\nUI prototyping', ghi: 'Source code thuộc về công ty nên em xin phép không công khai.',
    so: [['10', 'prototype trang chủ\nđã dựng'], ['2 tháng', 'làm việc\ncùng công ty'], ['SEO', 'redirect để giữ\nhạng trên Google']] },
  vanphongai: { ten: 'VanPhongAI', loai: 'Nhiều AI cùng viết phần mềm, có người duyệt', anh: 'da-vanphongai', git: 'VanPhongAI',
    chu: 'Phần mềm chạy trên máy cá nhân, điều phối nhiều AI cùng lập trình. Một AI chia việc, các AI khác làm song song, và mọi thay đổi đều chờ người duyệt trước khi áp dụng.',
    cach: ['Claude lập plan và chia thành từng task nhỏ.', 'Mỗi AI nhận một task, làm ở một branch riêng.', 'Hệ thống tự kiểm tra, chưa đạt thì đánh dấu để làm lại.', 'Con người duyệt rồi mới merge vào bản chính.'],
    kho: ['Nhiều AI sửa cùng lúc dễ ghi đè lên nhau. Hai task đụng chung file bị chặn ngay từ lúc lập plan.', 'Mỗi tài khoản AI chỉ chạy được một việc một lúc. Task xếp hàng theo tài khoản, các hàng chạy song song.', 'Log có thể làm lộ key. Các dạng key phổ biến được che trước khi hiển thị.'],
    ky: 'Node.js, zero npm dependency\nGit worktree, process orchestration\nClaude Code, Codex, Canvas 2D', nang: ['Thiết kế quy trình cho nhiều AI phối hợp.', 'Quản lý phiên bản bằng Git, xử lý xung đột.', 'Làm dashboard tương tác.'], ghi: 'Phần 3D office phát triển từ van-phong-ao-3d (MIT license).',
    tep: [['lib/harness.js', 'Chia task, giao worker, check rồi mới merge', 'Orchestrator'], ['lib/agent-runner.js', 'Chạy và theo dõi AI session', 'Agent runner'], ['lib/agy-council.js', 'Trình bày phương án, dừng chờ human approve', 'AI council'], ['public/chi-huy.js', 'Bảng chỉ huy các session', 'Dashboard']],
    so: [['Song song', 'nhiều AI cùng làm\nmột lúc'], ['Tự kiểm tra', 'chưa đạt\nthì đánh dấu'], ['Người duyệt', 'quyết định\ncuối cùng']],
    ky2: { cach: ['Claude lập plan và chia task thành từng batch.', 'Mỗi task khai báo rõ file scope được phép sửa.', 'Mỗi Codex worker chạy trong một git worktree và branch riêng.', 'Chạy automated check trên từng branch. Pass thì merge vào integration branch rồi mới sang batch sau.', 'Fail thì được đánh dấu. Người duyệt gửi lại kèm feedback, worker làm tiếp từ bản trước.', 'Human approve thì mới merge vào main.'], kho: ['Nhiều worker sửa cùng lúc dễ bị merge conflict. Hai task cùng batch không được chung file, trùng là bị chặn ngay từ bước planning.', 'Mỗi account Codex chỉ chạy một session một lúc. Task được xếp queue theo account, các queue chạy song song.', 'Log có thể lộ secret key. Các pattern key phổ biến được mask trước khi render.'], ket: ['Dashboard', 'Session nào cần human input được đổi sang màu cam và đưa lên trước. Click vào là xem được detail panel ngay bên cạnh.'], kien: ['Orchestrator: chia task, giao worker, check, merge branch.', 'Agent runner: theo dõi từng AI session và quota còn lại.', 'AI council: đưa ra các phương án rồi dừng chờ human approve.', 'Web UI: theo dõi và điều khiển, lấy data thật trên máy.'] } },
  thuky: { ten: 'ThuKy', loai: 'Đọc hóa đơn, hợp đồng và che thông tin cá nhân', anh: 'da-thuky', git: 'ThuKy',
    chu: 'Đọc hóa đơn GTGT và hợp đồng tiếng Việt, kể cả ảnh scan, rồi export ra Word, CSV hoặc JSON. Thông tin cá nhân được che ngay trên máy trước khi gửi cho AI.',
    cach: ['Đọc chữ từ PDF, ảnh scan thì dùng OCR.', 'Che thông tin cá nhân trước khi gọi AI.', 'Lấy dữ liệu bằng luật hoặc AI, rồi đối chiếu tiền và thuế.', 'Nhân viên duyệt lại rồi export.'],
    kho: ['Giấy tờ chứa dữ liệu nhạy cảm. AI chỉ thấy bản đã che, bảng tra gốc mã hóa được bằng khóa bí mật.', 'Bản scan hay mất dấu tiếng Việt. Hệ thống so khớp cả dạng không dấu nên vẫn nhận ra.', 'Cần biết kết quả đúng tới đâu. Em tạo 40 hồ sơ giả lập và 14 bộ ảnh scan để chấm điểm.'],
    ky: 'Python, FastAPI, SQLite, OCR\nNext.js 15, React 19, Tailwind\nSupabase, n8n, MCP', nang: ['Bảo vệ dữ liệu cá nhân khi dùng AI.', 'Xử lý giấy tờ tiếng Việt, OCR.', 'Đo chất lượng bằng bộ dữ liệu kiểm thử.'], ghi: 'Hóa đơn trong ảnh là sample data.',
    tep: [['packages/pii_guard/src/pii_guard/detector.py', 'Detect 7 loại PII', 'PII detector'], ['apps/api/src/thuky_api/extract.py', 'Extract sau khi đã mask', 'Extraction'], ['apps/api/src/thuky_api/reconcile.py', 'Validate số học và rule pháp lý', 'Validation'], ['mcp/thuky_mcp.py', 'MCP server', 'MCP server']],
    so: [['7', 'loại thông tin\ncá nhân được che'], ['40', 'hồ sơ giả lập\nđể chấm điểm'], ['3', 'định dạng xuất:\nWord, CSV, JSON']],
    ky2: { cach: ['Parse text từ PDF. Ảnh scan thì chạy OCR local và auto deskew.', 'Detect PII và thay bằng token.', 'Classify giấy tờ, extract từng field bằng rule hoặc LLM, kèm câu gốc.', 'Unmask rồi validate số tiền, thuế và rule pháp lý.', 'Reviewer duyệt trên UI 3 cột.', 'Export Word, CSV hoặc JSON.'], kho: ['Giấy tờ chứa dữ liệu nhạy cảm. LLM chỉ nhận bản đã mask, bảng token encrypt được bằng secret key.', 'OCR hay mất dấu tiếng Việt. Label được match theo dạng không dấu nên vẫn nhận ra.', 'Cần đo được chất lượng output. Em tự generate 40 hồ sơ synthetic và 14 bộ ảnh scan để đo accuracy và PII leak rate.'], ket: ['7 loại PII được mask', 'Họ tên, số căn cước, số điện thoại, mã số thuế, số tài khoản, email và địa chỉ.'], kien: ['PII guard: Python package riêng, reusable.', 'Backend FastAPI: parse, extract, validate, audit log.', 'Frontend Next.js: queue và màn hình review.', 'MCP server và n8n: tích hợp Claude, Codex và workflow có sẵn.'] } },
  trainai: { ten: 'TrainAI', loai: 'Hỏi đáp trên tài liệu, có dẫn nguồn', anh: 'da-trainai', git: 'TrainAI',
    chu: 'Người dùng tải PDF lên rồi đặt câu hỏi, app trả lời kèm số trang để kiểm tra lại. Dán link bài thuyết trình, app chỉ ra chỗ nào trong bài mâu thuẫn nhau.',
    cach: ['Đọc chữ từ PDF, mỗi cuộc chat có tài liệu riêng.', 'Tìm đoạn liên quan theo nghĩa và theo từ khóa.', 'AI chỉ trả lời dựa trên 8 đoạn sát nhất.', 'Câu trả lời ghi rõ file và số trang.'],
    kho: ['AI có thể bịa ra lỗi. Lỗi nào có câu trích không khớp với bài thì bị loại.', 'AI tự chấm điểm thì mỗi lần một khác. Điểm được tính theo quy tắc cố định từ danh sách lỗi.', 'Bài dài cần vài phút để kiểm tra. App chạy nền, hiện trạng thái và nhớ kết quả của bài chưa sửa.'],
    ky: 'Python, Flask, ChromaDB, BM25\nNext.js, TypeScript, MongoDB\nGemini, GitHub Actions', nang: ['Xây RAG tiếng Việt có dẫn nguồn.', 'Kiểm chứng câu trả lời của AI.', 'Tự động chạy test khi cập nhật code.'], ghi: 'Account trong ảnh là demo account.',
    tep: [['app/rag_service.py', 'Retrieval rồi trả lời kèm citation', 'RAG service'], ['app/consistency.py', 'Check bài có mâu thuẫn không', 'Consistency'], ['app/link_reader.py', 'Đọc nội dung từ link Canva, Google Slides, Docs', 'Link reader'], ['web/components/chat/ConsistencyReport.tsx', 'UI của consistency report', 'Report UI']],
    so: [['Số trang', 'đi kèm\ncâu trả lời'], ['8', 'đoạn sát nhất\nđể AI trả lời'], ['3', 'loại link: Canva,\nGoogle Slides, Docs']],
    ky2: { cach: ['Extract text từ PDF. Mỗi conversation có knowledge base riêng.', 'Hybrid search: semantic và BM25, mỗi bên lấy top 20 chunk.', 'Rank fusion hai kết quả, giữ top 8 chunk.', 'Gemini generate câu trả lời từ 8 chunk đó, kèm số trang.', 'Citation ghi tên file và số trang, bấm vào thì mở đúng tài liệu.'], kho: ['LLM hay hallucinate lỗi. Issue nào có câu trích khớp dưới 70% số chữ trong bài thì bị loại.', 'LLM tự chấm điểm thì không ổn định. Score được tính từ danh sách issue: high trừ 15, medium trừ 7, low trừ 3.', 'Bài dài mất vài phút. Việc check chạy background job, UI hiện trạng thái, bài chưa sửa thì lấy từ cache.', 'Link lạ có thể gây SSRF vào mạng nội bộ. URL được validate ở mỗi bước redirect.'], ket: ['Consistency check', 'Scan toàn bộ bài rồi chỉ ra số liệu lệch, nhận định mâu thuẫn và kết luận không khớp phân tích. Mỗi issue có trích dẫn và suggestion.'], kien: ['Frontend Next.js: auth, chat, message.', 'Backend Flask: parse tài liệu, retrieval, gọi Gemini.', 'ChromaDB làm vector store, MongoDB lưu thông tin file và conversation.'] } },
  projtt: { ten: 'ProjTT', loai: 'Nhiều AI trong một khung chat', anh: 'da-projtt', git: 'ProjTT',
    chu: 'Website để chat với nhiều AI khác nhau trong cùng một chỗ. Có thêm bot tư vấn tuyển sinh, trả lời từ tài liệu thật của trường và ghi rõ trang nguồn.',
    cach: ['Kết nối nhiều nhà cung cấp AI vào một chỗ.', 'Lưu lịch sử chat theo từng tài khoản.', 'Bot tra tài liệu của trường rồi mới trả lời.', 'Kiểm tra nguồn trước khi gửi câu trả lời.'],
    kho: ['Bot có thể nói sai số liệu. Số tiền, năm, số điện thoại phải có trong tài liệu, sai thì bot phải trả lời lại.', 'Nhiều người hỏi cùng một ý. Câu gần giống nhau dùng lại câu trả lời cũ, tiết kiệm chi phí AI.', 'Không được lộ API key. Key chỉ nằm ở server, trình duyệt không nhận được.'],
    ky: 'Node.js, Express, MongoDB, JWT\nNext.js 15, React 19, Tailwind\nGemini, Transformers.js, Docker', nang: ['Tích hợp nhiều nhà cung cấp AI.', 'Phân quyền và bảo mật API.', 'Viết automated test cho API.'],
    tep: [['ai/backend/utils/eshBot.js', 'Chatbot tư vấn tuyển sinh', 'Chatbot'], ['ai/backend/utils/localKnowledge.js', 'Knowledge base và retrieval', 'Knowledge'], ['ai/backend/routes/chatbot.js', 'API gateway tới các AI model', 'Gateway'], ['ai/frontend/components/chat/ChatInterface.js', 'Giao diện chat', 'Chat UI']],
    so: [['1', 'khung chat\ncho nhiều AI'], ['Có nguồn', 'bot ghi rõ\ntrang tài liệu'], ['Admin', 'quản lý\nngười dùng và bot']],
    ky2: { cach: ['Tích hợp OpenRouter, GitHub Models và mọi OpenAI-compatible API vào một chat UI.', 'Streaming response. History và token usage lưu theo account.', 'Với bot tuyển sinh, retrieval bằng local embedding model rồi mới gọi Gemini.', 'Verify citation trước khi trả response.', 'Admin dashboard quản lý user và danh sách bot.'], kho: ['Bot có thể hallucinate số liệu. Số tiền, năm, số điện thoại phải có trong source, sai thì bot phải generate lại.', 'Nhiều user hỏi cùng một ý. Semantic cache cho câu hỏi gần giống nhau, đỡ tốn API call.', 'Bảng học phí gần như chỉ có số nên khó retrieve. Query về học phí thì bảng giá được boost lên đầu.', 'Không được lộ API key. Key chỉ nằm ở server, client chỉ gửi bot ID.'], ket: ['Testing', 'Có automated test cho authentication, authorization, chat history, khóa account và rule citation.'], kien: ['Frontend Next.js: chat UI và admin dashboard.', 'Backend Express: authentication, authorization, rate limit.', 'Knowledge base của trường, có index cho semantic search.'] } },
  kurotsuki: { ten: 'KuroTsuki Pixel', loai: 'Hiệu ứng và âm thanh cho game', anh: 'da-kurotsuki', them: 'da-sampler-dong', git: 'kurotsuki-pixel-vfx-showcase', web: ['Live demo', 'https://thinh065.github.io/kurotsuki-pixel-vfx-showcase/'],
    chu: 'Bộ hiệu ứng pixel và âm thanh cho người làm game, mỗi hiệu ứng khớp với tiếng của nó theo từng khung hình. Đang bán trên itch.io, có bản free để dùng thử.',
    cach: ['Vẽ từng hiệu ứng trên khung 64×64 pixel.', 'Làm âm thanh riêng, khớp đúng lúc va chạm.', 'Export file và viết loader cho Unity, Godot 4.', 'Phát hành trên itch.io, kèm live demo.'],
    kho: ['Hình bị nhòe khi đưa vào game. Mỗi pixel chỉ được đặc hoàn toàn hoặc trong suốt hoàn toàn.', 'Hiệu ứng tắt đột ngột trông rất giả. Hiệu ứng một lần luôn nhỏ dần rồi tan hết ở ba khung cuối.', 'Hàng trăm file không thể xem hết bằng mắt. Mỗi pack phải qua bước kiểm tra tự động.'],
    ky: 'Unity (C#), Godot 4 (GDScript)\nPixel art, sound design\nHTML, JavaScript, GitHub Pages', nang: ['Làm sản phẩm số từ ý tưởng tới phát hành.', 'Tự động kiểm tra chất lượng hình.', 'Viết công cụ và tài liệu hướng dẫn.'],
    tep: [['godot4/kurotsuki_vfx_loader.gd', 'Loader cho Godot 4', 'Godot 4'], ['unity/KuroTsukiVfxSfxPlayer.cs', 'Player cho Unity', 'Unity']],
    so: [['407', 'hiệu ứng pixel\n64×64'], ['48 kHz', 'âm thanh\nstereo riêng'], ['207', 'hiệu ứng\ntrong bản free']],
    ky2: { cach: ['Vẽ từng VFX trên grid 64×64, outline tối 1 pixel để nổi trên mọi background.', 'Riêng pack 100: palette swap sang 10 bảng màu, giữ nguyên hit flash trắng.', 'Làm SFX riêng cho từng VFX, sync đúng impact frame.', 'Export PNG, GIF và JSON frame timing.', 'Viết loader cho Unity và Godot 4.', 'Dựng live demo chạy ngay trên browser.'], kho: ['Anti-aliasing làm sprite bị nhòe trong game. Mỗi pixel chỉ được opaque hoặc transparent hoàn toàn.', 'VFX tắt đột ngột trông rất giả. VFX one-shot phải fade nhỏ dần trong ba frame cuối.', 'Hàng trăm file không thể review bằng mắt. Mỗi pack phải qua automated QA: đúng grid, không có frame trống.'], ket: ['Specs', 'Sprite 64×64 nền transparent. SFX stereo 48 kHz, 16-bit WAV. Pack 100 có 29 VFX seamless loop.'], kien: ['VFX pack: PNG sprite strip, GIF preview và JSON.', 'SFX đi kèm trong ZIP: mỗi VFX một file WAV.', 'Loader cho Unity và Godot 4, MIT license.', 'Landing page có live demo từng pack.'] } },
};

const WO = 995, TR = 541, PH = 607, NUA = 489, L1 = [-253, 253];                      // bề rộng nội dung, tâm trang trái, tâm trang phải, nửa bề rộng, tâm hai nửa
const oo = (t, nd, x, w, them) => ({ k: 'o', t, [Array.isArray(nd) ? 'ds' : 'c']: nd, x, w, hg: 1, ...them }), nut = (t, x, w, them) => ({ k: 'nut', t, x, w, ti: 1.06, hg: 1, ...them });
const TQ = 'Overview', QT = 'Workflow', TT = 'Challenges & Solutions', KT = 'Architecture', CN = 'Tech stack', KN = 'Skills';
const dau = (d, hinh, w = 138) => [{ k: 'chu', t: d.ten, x: 44, y: 118, c: d.ten.length > 11 ? 84 : 98 }, { k: 'chu', t: d.loai, x: 46, y: 172, c: 35, than: 1 }, { k: 'hinh', s: hinh, x: 952, y: 104, w, r: 7 }];
const bang = (s, x) => s === 'kep' ? { k: 'hinh', s, x, y: 236, w: 100, r: 84 } : { k: 'hinh', s, x, y: 212, w: 190, r: 3 };
const hinhDong = (id, x) => ({ k: 'hoat', s: id, x, w: WO, hg: 1 }), diem = (ds, x) => ({ k: 'so', ds, x, w: WO, hg: 1 });
// một dự án: hai mặt giấy. Trái: sản phẩm làm được gì. Phải: em đã làm thế nào.
const duAn = (id, giay, muc, dan, [a, b, wa, wb = 124]) => { const d = DU_AN[id], n = d.web ? 3 : 2, wn = (WO - (n - 1) * 14) / n, xn = i => TR - WO / 2 + wn / 2 + i * (wn + 14); return [
  { giay, muc, vua: 38, tren: 204, m: [ hinhDong(id, TR), oo(TQ, d.chu, TR, WO),
    { k: 'anh', s: d.anh, mo: id, x: TR - WO / 2 + 240, w: 480, r: -.8, hg: 1 }, oo(CN, d.ky, TR + WO / 2 - 249, 498, { cung: 1, doi: 1 }),
    nut('Xem ảnh lớn', xn(0), wn, { mo: id }), nut(d.web ? 'GitHub' : 'GitHub repo', xn(1), wn, { url: GH + d.git, phu: 1, cung: 1 }), ...(d.web ? [nut('Live demo', xn(2), wn, { url: d.web[1], phu: 1, cung: 1 })] : []), ...dau(d, a, wa), bang(dan, 541) ] },
  { giay, vua: 38, tren: 166, m: [ diem(d.so, PH), oo(QT, d.cach, PH, WO), oo(TT, d.kho, PH, WO), oo(KN, d.nang, PH, WO), { k: 'chu', t: 'Source code', x: PH - WO / 2, c: 42, hg: 1, sau: 18 },
    ...d.tep.map((t, i) => nut(t[2], PH + L1[i % 2], NUA, { mo: id, tep: i, phu: 1, ti: .88, sau: i ? 10 : 16, khit: 1, cung: i % 2 })), { k: 'chu', t: 'Process & Solution', x: 110, y: 120, c: 66 }, { k: 'hinh', s: b, x: 1040, y: 92, w: wb, r: 8 } ] } ]; };
// viết theo khổ 1000 x 1180, phóng lên khổ giấy này
const to = (T, phai) => ({ ...T, m: T.m.map(m => { const r = { ...m, ti: 1.14 }; r.x = m.x * 1.1 + (phai ? 2 : -8); r.y = m.y * 1.328; for (const k of ['w', 'c', 'f']) if (typeof r[k] === 'number') r[k] *= k === 'w' ? 1.1 : 1.14; return r; }) });

export const TRANG = [
  { giay: 3, vua: 40, tren: 292, m: [ hinhDong('chao', PH), oo('Giới thiệu', 'Em làm Fullstack, nhận được cả frontend lẫn backend, và biết ứng dụng AI vào công việc. Với giấy tờ nhạy cảm, em che thông tin cá nhân trước khi gửi cho AI và để con người duyệt cuối cùng.', PH, WO),
    oo('Cách xem portfolio', ['Mỗi project nằm gọn trong hai trang.', 'Trang trái: sản phẩm làm được gì, có hình động minh họa.', 'Trang phải: em đã làm như thế nào.'], PH, WO),
    { k: 'chu', t: 'Xin chào anh/chị,', x: 110, y: 132, c: 84 }, { k: 'chu', t: 'em là Trần Nhật Thịnh', x: 110, y: 226, c: 66 } ] },
  { giay: 2, muc: 0, vua: 40, tren: 180, m: [ diem([['6', 'project\ntrong portfolio'], ['5', 'project công khai\nsource code'], ['2 tháng', 'thử việc\ntại ROFA']], TR), { k: 'chu', t: 'Projects', x: TR - WO / 2, c: 60, hg: 1, sau: 30 },
    ...[['rofa', 3, 'website doanh nghiệp'], ['vanphongai', 4, 'nhiều AI cùng viết phần mềm'], ['thuky', 5, 'đọc hóa đơn, hợp đồng'], ['trainai', 6, 'hỏi đáp trên tài liệu'], ['projtt', 7, 'nhiều AI một khung chat'], ['kurotsuki', 8, 'hiệu ứng cho game']].map(([id, n, c], i) => nut(DU_AN[id].ten.replace(' Pixel', '') + ': ' + c, TR, WO, { toi: n, phu: 1, ti: 1.24, sau: i ? 20 : 30 })),
    { k: 'hinh', s: 'phim', x: TR - 230, w: 230, r: -5, hg: 1, sau: 36 }, { k: 'hinh', s: 'tainghe', x: TR + 230, w: 190, r: 6, hg: 1, cung: 1 }, { k: 'chu', t: 'About me', x: 44, y: 128, c: 98 }, { k: 'hinh', s: 'caphe', x: 965, y: 92, w: 96, r: 6 } ] },
  { giay: 3, vua: 40, tren: 180, m: [ oo('Frontend', ['Next.js, React, TypeScript, Tailwind'], PH, WO), oo('Backend', ['Node.js, Express, Python, FastAPI, Flask', 'MongoDB, Supabase, WordPress, WooCommerce'], PH, WO), oo('Ứng dụng AI vào công việc', ['RAG chatbot, OCR, multi-agent workflow', 'Gemini, Claude Code, Codex, ChromaDB, MCP'], PH, WO), oo('Automation & Testing', ['n8n workflow, GitHub Actions, automated test'], PH, WO), oo('Game', ['Pixel VFX, SFX stereo, Unity, Godot, GameMaker'], PH, WO),
    oo('Cách em làm việc', ['Dựng prototype để chốt hướng trước khi làm thật.', 'Đo chất lượng bằng dữ liệu, không đoán.', 'Bảo vệ dữ liệu và key ngay từ khâu thiết kế.'], PH, WO), { k: 'hinh', s: 'ram', x: PH - 230, w: 240, r: -4, hg: 1, sau: 30 }, { k: 'hinh', s: 'bomach', x: PH + 230, w: 210, r: 5, hg: 1, cung: 1 }, { k: 'chu', t: 'Skills', x: 110, y: 128, c: 98 } ] },
  // ROFA không có mã công khai nên hình động lớn hơn
  { giay: 3, muc: 1, vua: 40, tren: 210, m: [ hinhDong('rofa', TR), oo(TQ, DU_AN.rofa.chu, TR, WO), oo('Skills & Tech stack', DU_AN.rofa.ky, TR, WO),
    nut('Xem ảnh lớn', TR + L1[0], NUA, { mo: 'rofa' }), nut('Mở website', TR + L1[1], NUA, { url: DU_AN.rofa.web[1], phu: 1, cung: 1 }), ...dau(DU_AN.rofa, 'xuongrong', 100), bang('bang1', TR) ] },
  { giay: 3, vua: 40, tren: 166, m: [ diem(DU_AN.rofa.so, PH), oo(QT, DU_AN.rofa.cach, PH, WO), oo(TT, DU_AN.rofa.kho, PH, WO), oo('Ghi chú', DU_AN.rofa.ghi, PH, WO), { k: 'hinh', s: 'laptop', x: PH + 60, w: 430, r: 4, hg: 1, sau: 36 }, { k: 'chu', t: 'Process & Solution', x: 110, y: 120, c: 66 } ] },
  ...duAn('vanphongai', 1, 2, 'bang2', ['maychu', 'phim']),
  ...duAn('thuky', 0, 3, 'kep', ['diamem', 'ssd']),
  ...duAn('trainai', 3, 4, 'bang1', ['chip', 'bomach']),
  ...duAn('projtt', 2, 5, 'bang3', ['router', 'tainghe', 130, 100]),
  ...duAn('kurotsuki', 1, 6, 'bang2', ['cap', 'vit', 138, 104]),
  to({ giay: 0, muc: 7, m: [
    { k: 'chu', t: 'Trên itch.io', x: 58, y: 122, c: 84 },
    { k: 'anh', s: 'da-sampler', url: ITCH + 'free-pixel-vfx-sfx-sampler', x: 255, y: 365, w: 400, r: -2 },
    { k: 'anh', s: 'da-mega', url: ITCH + '100-pixel-vfx-sfx-pack', x: 675, y: 375, w: 400, r: 2 },
    { k: 'anh', s: 'da-nightfall', url: ITCH + 'nightfall-pixel-vfx-sfx-pack', x: 255, y: 765, w: 400, r: 1.5 },
    { k: 'anh', s: 'da-ui-kit', url: ITCH + 'pixel-ui-kit', x: 675, y: 775, w: 400, r: -1.5 },
    { k: 'nut', t: 'Mở store', url: ITCH, x: 255, y: 1075, w: 400 },
    { k: 'nut', t: 'Live demo', url: 'https://thinh065.github.io/kurotsuki-pixel-vfx-showcase/', x: 675, y: 1075, w: 400, phu: 1 } ] }),
  to({ giay: 2, m: [
    { k: 'chu', t: 'Contact', x: 99, y: 122, c: 92 },
    { k: 'o', t: 'Lời cảm ơn', c: 'Cảm ơn anh/chị đã dành thời gian xem portfolio của em. Anh/chị cần thêm thông tin về project nào, em xin gửi thêm.', x: 550, y: 310, w: 904, f: 34 },
    { k: 'nut', t: EMAIL, url: 'mailto:' + EMAIL, chep: [EMAIL, 'email'], x: 550, y: 500, w: 904 },
    { k: 'nut', t: DT.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3'), url: 'tel:+84' + DT.slice(1), chep: [DT, 'số điện thoại'], x: 550, y: 606, w: 904 },
    { k: 'nut', t: 'GitHub', url: LIENHE, x: 319, y: 730, w: 442, phu: 1 }, { k: 'nut', t: 'itch.io store', url: ITCH, x: 781, y: 730, w: 442, phu: 1 },
    { k: 'nut', t: '3D office portfolio', url: 'office/', x: 550, y: 836, w: 904, phu: 1 },
    { k: 'hinh', s: 'laptop', x: 620, y: 1035, w: 360, r: 4 },
    { k: 'hinh', s: 'ssd', x: 270, y: 1055, w: 150, r: -10 } ] }, 1),
];

[DU_AN, MUC, TRANG].forEach(dichHet);
