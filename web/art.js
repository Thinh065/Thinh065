// Hình vẽ trên màn hình, tranh, bảng và ô cửa sổ
import CAT from './cat.txt';
export const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
export const FONT = '"Be Vietnam Pro", "Segoe UI", system-ui, sans-serif';
export const fill = (g, c, ...r) => { g.fillStyle = c; g.fillRect(...r); };
export const rr = (g, c, x, y, w, h, r) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
export const txt = (g, s, x, y, px, c, w = 500, a = 'left') => { g.font = `${w} ${px}px ${FONT}`; g.fillStyle = c; g.textAlign = a; g.fillText(s, x, y); };
const wrap = (g, s, x, y, W, lh) => { let l = ''; for (const w of s.split(' ')) { if (g.measureText(l + w).width > W) { g.fillText(l, x, y); l = ''; y += lh; } l += w + ' '; } g.fillText(l, x, y); return y; };
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
export function view(night, w, h) {  // cảnh ngoài cửa sổ
  return cv(w, h, (g) => {
    const k = g.createLinearGradient(0, 0, 0, h); if (night) { k.addColorStop(0, '#0d1830'); k.addColorStop(1, '#2d3d5e'); } else { k.addColorStop(0, '#8fc3e6'); k.addColorStop(1, '#e6f1f3'); } g.fillStyle = k; g.fillRect(0, 0, w, h); const r = rnd(7);
    if (night) for (let i = 0; i < 60; i++) fill(g, `rgba(255,255,255,${.3 + r() * .6})`, r() * w, r() * h * .55, 2, 2);
    else for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(255,255,255,.75)'; const x = r() * w, y = h * (.1 + r() * .28); for (let j = 0; j < 6; j++) { g.beginPath(); g.arc(x + j * 26, y - Math.sin(j / 5 * 3.14) * 18, 16 + 12 * Math.sin(j / 5 * 3.14), 0, 7); g.fill(); } }
    for (let L = 0; L < 3; L++) { let x = -30; const c = night ? ['#22304c', '#1a263f', '#121c30'][L] : ['#b7cfd6', '#94b4bc', '#6f959c'][L]; while (x < w) { const bw = 50 + r() * 80, bh = h * (.24 + r() * .3 - L * .06); fill(g, c, x, h - bh, bw, bh); for (let yy = h - bh + 12; yy < h - 8; yy += 18) for (let xx = x + 8; xx < x + bw - 12; xx += 16) if (r() < (night ? .42 : .7)) fill(g, night ? (r() < .7 ? '#ffd58c' : '#ffe9c4') : 'rgba(255,255,255,.28)', xx, yy, 8, 10); x += bw + 4; } }
  });
}
export const code = (lines, title) => cv(1024, 656, (g, w, h) => {
  fill(g, '#14191f', 0, 0, w, h); fill(g, '#1d242c', 0, 0, w, 56); txt(g, title, 28, 38, 24, '#dfe6ea', 600);
  lines.forEach((l, i) => { const y = 104 + i * 38, m = l[0]; if (m === '+') fill(g, '#17382d', 0, y - 27, w, 38); if (m === '-') fill(g, '#40211f', 0, y - 27, w, 38); g.font = '500 24px Consolas, monospace'; g.textAlign = 'left'; g.fillStyle = m === '+' ? '#7fe0b4' : m === '-' ? '#f5a094' : '#c3ccd3'; g.fillText(l, 28, y); });
});
export const CODE = {
  code1: () => code(['  async runTask(state, task, feedback) {', "+   entry.status = 'running'; this.save(state);", "    const before = git(dir, ['rev-parse', 'HEAD'])", '-   const worker = await runWorker(task);', '+   const worker = await runWorker({ cwd: dir, task });', "    git(dir, ['add', '-A']);", '+   const outside = changed.filter(', '+     f => !owned(f, task.owns));', '    this.save(state);', '    return entry;', '  }'], 'Thợ 1, nhánh lib'),
  code3: () => code(["  test('mỗi thợ một nhánh riêng', async t => {", '    const run = await harness.start(plan);', '+   assert.equal(run.lanes.size, 3);', '+   assert.ok(checks.every(c => c.exit === 0));', '  });', '', '  chạy kiểm tra', '+ đạt  mỗi thợ một nhánh riêng', '+ đạt  không sửa file ngoài phần việc', '+ đạt  chỉ gộp khi mọi kiểm tra đều đạt'], 'Thợ 3, kiểm thử'),
};
const cat = (g, x, y, s) => CAT.trim().split(/\s+/).forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') fill(g, { O: '#3d2618', F: '#eb9a42', S: '#bf661f', P: '#ee9a8b', E: '#211713', H: '#fff', B: '#f0a183', W: '#fdf1dd', C: '#fff', K: '#8f2414', R: '#d2422a', M: '#7a5a40' }[c], x + i * s, y + j * s, s, s); }));
// hình dùng chung với VanPhongAI
export const CHUNG = {
  board: () => cv(1600, 936, (g, w, h) => {
    fill(g, '#f6f8f7', 0, 0, w, h); txt(g, 'Kế hoạch đợt này', 70, 120, 62, '#1b2529', 700); const L = [['#46a39a', 'Thợ 1', 'Lõi harness'], ['#e2b93b', 'Thợ 2', 'Giao diện'], ['#4a8fd8', 'Thợ 3', 'Kiểm thử']]; g.lineWidth = 12; g.lineCap = 'round';
    L.forEach(([c, a, b], i) => { const y = 290 + i * 190; txt(g, a, 70, y + 4, 46, '#1b2529', 700); txt(g, b, 70, y + 58, 38, '#3d4b50', 500); g.strokeStyle = c; g.beginPath(); g.moveTo(400, y); g.lineTo(860, y); g.bezierCurveTo(1010, y, 1010, 480, 1150, 480); g.stroke(); for (const x of [450, 620, 790]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, 24, 0, 7); g.fill(); } });
    g.fillStyle = '#d4572b'; g.beginPath(); g.arc(1190, 480, 52, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 12; g.beginPath(); g.moveTo(1166, 482); g.lineTo(1184, 500); g.lineTo(1216, 462); g.stroke(); txt(g, 'Claude duyệt', 1275, 468, 46, '#1b2529', 700); txt(g, 'rồi mới gộp', 1275, 522, 38, '#3d4b50', 500);
  }),
  phone: () => cv(200, 420, (g, w, h) => { fill(g, '#5b35b8', 0, 0, w, h); rr(g, '#fff', 20, 60, 130, 60, 16); rr(g, '#a98bf0', 60, 140, 120, 60, 16); rr(g, '#fff', 20, 220, 150, 90, 16); }),
  sheet: () => cv(640, 400, (g, w, h) => { fill(g, '#14121f', 0, 0, w, h); for (let i = 0; i < 8; i++) for (let k = 0; k < 14 + i * 4; k++) { const a = -2.4 + (k / (14 + i * 4)) * (1 + i * .42), r = 40 + i * 2, x = 80 + (i % 4) * 160, y = 100 + (i >> 2) * 190; for (let q = 0; q < 3 - (k < 5); q++) fill(g, ['#fff6d8', '#b79bff', '#6a4fd0'][q], Math.round((x + Math.cos(a) * (r - q * 6)) / 6) * 6, Math.round((y + Math.sin(a) * (r - q * 6)) / 6) * 6, 6, 6); } }),
  tablet: () => cv(340, 480, (g, w, h) => { fill(g, '#fff', 0, 0, w, h); txt(g, 'Duyệt', 30, 66, 44, '#1b2529', 800); ['#46a39a', '#e2b93b', '#4a8fd8'].forEach((c, i) => { rr(g, c, 30, 110 + i * 82, 280, 60, 14); g.strokeStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.moveTo(56, 141 + i * 82); g.lineTo(68, 153 + i * 82); g.lineTo(90, 128 + i * 82); g.stroke(); }); rr(g, '#d4572b', 30, 380, 280, 66, 14); txt(g, 'Gộp', 170, 424, 34, '#fff', 700, 'center'); }),
};
export const ART = /* @__PURE__ */ Object.assign({}, CHUNG, {
  chat: () => cv(520, 880, (g, w, h) => {
    fill(g, '#f6f3ff', 0, 0, w, h); fill(g, '#5b35b8', 0, 0, w, 92); txt(g, 'Tư vấn tuyển sinh', 32, 58, 34, '#fff', 700); let y = 130; const B = [[1, 'Học bổng dành cho lớp nào?'], [0, 'Từ lớp 2 đến lớp 12, em nhé. Hồ sơ gồm học bạ và bài đánh giá.'], [1, 'Nộp ở đâu ạ?'], [0, 'Phụ huynh đăng ký tư vấn trên trang của trường.']];
    for (const [me, s] of B) { g.font = `500 30px ${FONT}`; const W = 330; let n = 1, l = ''; for (const q of s.split(' ')) { if (g.measureText(l + q).width > W) { n++; l = ''; } l += q + ' '; } const bh = 44 + n * 40, x = me ? w - W - 82 : 28; rr(g, me ? '#7446dc' : '#fff', x, y, W + 54, bh, 24); g.fillStyle = me ? '#fff' : '#241a3f'; g.textAlign = 'left'; wrap(g, s, x + 26, y + 52, W, 40); y += bh + 22; }
  }),
  p_school: () => cv(500, 700, (g, w, h) => { fill(g, '#5b35b8', 0, 0, w, h); txt(g, 'Hỏi gì', 44, 130, 84, '#fff', 800); txt(g, 'cũng có', 44, 222, 84, '#fff', 800); txt(g, 'nguồn', 44, 314, 84, '#f2c14e', 800); rr(g, '#fff', 44, 400, 300, 90, 28); rr(g, '#a98bf0', 156, 520, 300, 90, 28); for (const x of [110, 160, 210]) { g.fillStyle = '#5b35b8'; g.beginPath(); g.arc(x, 445, 13, 0, 7); g.fill(); } }),
  p_rag: () => cv(980, 700, (g, w, h) => { fill(g, '#1f6b50', 0, 0, w, h); txt(g, 'Trả lời phải ghi rõ trang', 60, 120, 58, '#fff', 800); for (let i = 0; i < 3; i++) { fill(g, ['#cfe6da', '#e6f3ec', '#fff'][i], 80 + i * 26, 210 + i * 26, 230, 310); } txt(g, 'PDF', 188, 440, 72, '#1f6b50', 800); g.strokeStyle = '#f2c14e'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(420, 400); g.lineTo(560, 400); g.moveTo(520, 360); g.lineTo(562, 400); g.lineTo(520, 440); g.stroke(); rr(g, '#fff', 620, 280, 300, 220, 30); txt(g, 'Trang', 655, 370, 54, '#1f6b50', 800); txt(g, '12', 655, 460, 84, '#d4572b', 800); }),
  marquee: () => cv(1024, 236, (g, w, h) => { fill(g, '#3a2470', 0, 0, w, h); txt(g, 'KuroTsuki', w / 2, 164, 142, '#ffd98a', 800, 'center'); }),
});
export const word = (s, color) => cv(2048, 420, (g, w, h) => { txt(g, s, w / 2, 300, 300, color, 800, 'center'); });
// máy arcade: mèo nhảy qua thùng, vẽ trên lưới 96×72
export function arcade() {
  const c = cv(384, 288, () => {}), g = c.getContext('2d'); g.imageSmoothingEnabled = false; let last = -1;
  return { c, draw(t) { const f = Math.floor(t * 15); if (f === last) return false; last = f; const T = f / 15, s = 4; fill(g, '#1a1533', 0, 0, 384, 288); fill(g, '#ffe9b0', 292, 36, 44, 44); fill(g, '#1a1533', 280, 28, 40, 40); for (let i = 0; i < 9; i++) { const x = ((i * 61 - T * 14) % 420 + 420) % 420 - 30, H = 50 + (i * 37) % 60; fill(g, '#2d2358', x, 232 - H, 44, H); } fill(g, '#5b45b8', 0, 232, 384, 56); for (let i = 0; i < 14; i++) fill(g, '#46359a', ((i * 32 - T * 90) % 448 + 448) % 448 - 32, 240, 16, 8); const p = (T * 90) % 460, bx = 400 - p, d = bx - 96, j = Math.max(0, 1 - (d / 105) ** 2); fill(g, '#e0679a', bx, 208, 24, 24); fill(g, '#f7a6c4', bx, 208, 24, 6); cat(g, 56, Math.round((174 - j * 74) / s) * s, 3); return true; } };
}
