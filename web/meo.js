// Mèo pixel làm sáu nghề. Vẽ trên lưới 48x34 ô, một vòng 24 khung. Dùng chung cho trang 3D và tools/the.py.
import CAT from './cat.txt';
export const MEO = { w: 48, h: 34, n: 24, ms: 110 };
export const NGHE = { vanphongai: 'code', thuky: 'dau', trainai: 'doc', projtt: 'chat', kurotsuki: 'chem' };
const ROWS = CAT.trim().split(/\s+/), OX = 13, OY = 12;
const C = { O: '#3d2618', F: '#ec9a3f', S: '#b85d1b', P: '#f2a596', E: '#211713', H: '#ffffff', B: '#f0876a', W: '#fff1da', C: '#ffffff', K: '#8f2513', R: '#d8472c', M: '#9a7657' };
const GLYPH = { '<': ['..#', '.#.', '#..', '.#.', '..#'], '/': ['..#', '..#', '.#.', '#..', '#..'], '>': ['#..', '.#.', '..#', '.#.', '#..'], ok: ['......#', '.....##', '#...##.', '##.##..', '.###...', '..#....'], '?': ['.##.', '#..#', '..#.', '....', '..#.'], '!': ['##', '##', '##', '..', '##'], tim: ['.#.#.', '#####', '#####', '.###.', '..#..'] };
export function meo(g, job, f, dark) {
  const p = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(OX + x, OY + y, w, h); };
  const box = (x, y, w, h, c, o = C.O) => { p(x + 1, y, w - 2, h, o); p(x, y + 1, w, h - 2, o); p(x + 1, y + 1, w - 2, h - 2, c); };
  const chu = (k, x, y, c) => GLYPH[k].forEach((r, j) => [...r].forEach((q, i) => q === '#' && p(x + i, y + j, 1, 1, c)));
  const hop = job === 'tim' ? [0, 1, -2, -5, -7, -8, -7, -5, -2, 1, 0, 0][f % 12] : 0, tho = !hop && f % 12 > 5 ? 1 : 0, vui = job === 'tim' || (job === 'chao' && f > 6 && f < 18) || (job === 'code' && f > 17), nhay = !vui && (f === 3 || f === 4), duoi = [0, 0, 1, 1, 1, 0, 0, 0, -1, -1, -1, 0][Math.floor(f / 2) % 12];
  g.clearRect(0, 0, MEO.w, MEO.h); g.fillStyle = dark ? 'rgba(0,0,0,.42)' : 'rgba(60,38,20,.17)'; g.fillRect(OX + 2, OY + 19, 20, 1); g.fillRect(OX + 4, OY + 20, 16, 1);
  const body = (a, b, dy) => { for (let y = a; y < b; y++) [...ROWS[y]].forEach((q, x) => { if (q === '.') return; if (x > 21 && y < 10) { p(x + duoi, y + hop, 1, 1, C[q]); return; } let c = C[q]; if (y > 5 && y < 8 && (q === 'E' || q === 'H') && (nhay || vui)) c = C.F; p(x, y + dy, 1, 1, c); }); };
  const mat = dy => { if (vui) for (const x of [4, 14]) { p(x, 7 + dy, 1, 1, C.O); p(x + 1, 6 + dy, 2, 1, C.O); p(x + 3, 7 + dy, 1, 1, C.O); } else if (nhay) for (const x of [5, 15]) p(x - 1, 7 + dy, 4, 1, C.O); };
  const d = tho + hop;
  if (job === 'chem') { // lưỡi trăng khuyết phía sau mèo
    const t = f - 9; if (t >= 0 && t < 9) { const lo = Math.max(0, (t - 3) / 6), hi = Math.min(1, (t + 1) / 4); for (let y = -11; y < 22; y++) for (let x = -13; x < 4; x++) { const r = Math.hypot(x - 2, y - 6), a = (Math.atan2(y - 6, x - 2) / Math.PI * 180 + 360) % 360, k = 1 - (a - 95) / 170; if (k < lo || k > hi) continue; const e = Math.sin(Math.PI * k) * 4.6; if (r < 14.6 && r > 14.6 - e) p(x, y, 1, 1, r > 13.7 ? '#fff6d6' : r > 12.4 ? '#ffd05c' : r > 11.2 ? '#f08a3c' : '#8f63d6'); } }
  }
  body(10, 20, hop); body(0, 11, d); mat(d);
  const tay = (x, y, len) => { box(x, y, len, 4, C.F); p(x + 1, y + 1, 2, 2, C.W); };
  if (job === 'chao') {
    const v = f < 20 && Math.floor(f / 2) % 2; box(-3, 11, 6, 4, C.F); box(v ? -6 : -4, 4, 4, 9, C.F); p(v ? -5 : -3, 5, 2, 3, C.W); p(-3, 12, 4, 2, C.F);
    if (f > 5 && f < 20) chu('tim', -11, 4 - Math.floor((f - 5) / 2), f > 16 ? '#f2a596' : '#e2492e');
  } else if (job === 'tim') { for (let i = 0; i < 3; i++) { const t = (f + i * 8) % 24; if (t < 17) chu('tim', [-10, 24, -4][i], 6 - Math.floor(t * .7), ['#e2492e', '#f0876a', '#f2a596'][i]); } }
  else if (job === 'code') {
    box(2, 10, 17, 9, '#46505f'); p(3, 11, 15, 1, '#5d6979'); p(9, 13, 3, 3, '#e2603a'); p(10, 14, 1, 1, '#ffe3d2'); box(0, 18, 21, 2, '#d8d2c6', '#8d877b'); p(1, 18, 19, 1, '#d8d2c6');
    const a = f < 18 ? f % 2 : 0; box(-1, 14 - a, 4, 4, C.W); box(18, 13 + a, 4, 4, C.W);
    if (f > 17) chu('ok', -11, -2, '#2fa06c'); else { const n = 1 + Math.floor(f / 6); ['<', '/', '>'].slice(0, n).forEach((k, i) => chu(k, -13 + i * 4, -1, ['#d8573a', '#3b8fd0', '#2fa06c'][i])); }
  } else if (job === 'dau') {
    const moi = f > 20 ? (f - 20) * 2 : 0; box(-13, 6, 12, 14, '#a8743f'); p(-12, 8 - moi, 10, 11, '#fffdf7'); p(-12, 18, 10, 1, '#e6dcc8'); if (!moi) { p(-11, 10, 6, 1, '#b9c4d2'); p(-11, 12, 8, 1, '#d3dae3'); p(-11, 14, 4, 1, '#d3dae3'); } box(-9, 5, 4, 2, '#d7dbe2');
    const y = [0, 0, 0, 0, 0, -1, -2, 2, 6, 7, 7, 5, 1, 0][Math.min(f, 13)] + 3; if (f > 10 && !moi) { box(-8, 13, 5, 5, '#fffdf7', '#d63a24'); p(-6, 15, 1, 1, '#d63a24'); }
    p(-6, y, 2, 4, C.O); p(-7, y + 1, 4, 1, C.O); box(-8, y + 4, 6, 3, '#cf4327'); tay(-5, y, 8); if (f === 8 || f === 9) { p(-11, 12, 1, 1, '#ffb347'); p(-1, 12, 1, 1, '#ffb347'); p(-11, 18, 1, 1, '#ffb347'); }
  } else if (job === 'doc') {
    for (const x of [3, 13]) { p(x, 4 + d, 6, 1, '#1e3b34'); p(x, 9 + d, 6, 1, '#1e3b34'); p(x, 5 + d, 1, 4, '#1e3b34'); p(x + 5, 5 + d, 1, 4, '#1e3b34'); } p(9, 6 + d, 4, 1, '#1e3b34');
    box(-1, 11, 23, 9, '#2a8f64'); p(1, 11, 9, 7, '#fffaf0'); p(11, 11, 9, 7, '#fffaf0'); p(10, 11, 1, 8, '#1d6a49'); for (const x of [2, 12]) { p(x, 13, 6, 1, '#c9bfae'); p(x, 15, 7, 1, '#d8cfbf'); } p(2, 13, 3, 1, '#e8b23c');
    const t = f - 12; if (t >= 0 && t < 6) { const w = [8, 5, 2, 2, 5, 8][t], x = t < 3 ? 11 : 10 - w; p(x, 10 - (t > 0 && t < 5 ? 1 : 0), w, 8, '#fff'); p(t < 3 ? x + w : x - 1, 10, 1, 7, '#c9bfae'); }
    box(-2, 15, 4, 4, C.W); box(19, 15, 4, 4, C.W); if (f < 11) chu('?', -9, 1 - (f % 6 > 2), '#d4912a'); else if (f > 14) chu('!', -8, 1 - (f % 4 > 1), '#24825a');
  } else if (job === 'chat') {
    p(6, 0 + d, 9, 1, C.O); p(5, 1 + d, 11, 1, C.O); p(6, 1 + d, 9, 1, '#8f6cc9'); p(6, 2 + d, 9, 1, '#6d4bb8'); for (const x of [1, 18]) p(x, 2 + d, 2, 3, '#6d4bb8'); box(-1, 4 + d, 4, 6, '#8f6cc9'); box(18, 4 + d, 4, 6, '#8f6cc9'); p(0, 10 + d, 1, 2, C.O); p(1, 11 + d, 5, 1, C.O); p(6, 10 + d, 2, 2, '#d84f7a');
    const s = f > 14; box(-13, -10, 17, 10, s ? '#6d4bb8' : '#ffffff', '#4a3185'); p(-1, -1, 3, 2, s ? '#6d4bb8' : '#ffffff'); p(1, 0, 1, 2, '#4a3185'); if (s) { p(-10, -7, 11, 1, '#fff'); if (f > 16) p(-10, -5, 9, 1, '#d9caff'); if (f > 18) p(-10, -3, 6, 1, '#fff'); } else for (let i = 0; i < 3; i++) p(-10 + i * 4, -5 - (Math.floor(f / 2) % 3 === i ? 1 : 0), 2, 2, Math.floor(f / 2) % 3 === i ? '#6d4bb8' : '#c5b3ea');
  } else if (job === 'chem') {
    p(2, 4 + d, 17, 2, '#5b3fa3'); p(9, 4 + d, 3, 2, '#ffd05c'); const v = f % 4 > 1 ? 1 : 0; p(19, 4 + d, 3, 1, '#5b3fa3'); p(21, 3 + d + v, 3, 1, '#7a5bc4'); p(20, 6 + d - v, 3, 1, '#5b3fa3');
    if (f < 9 || f > 19) { const y = f > 5 && f < 9 ? -2 : 0; p(-7, -9 + y, 2, 1, C.O); box(-8, -8 + y, 4, 17, '#cfdcf0'); p(-7, -7 + y, 1, 15, '#ffffff'); box(-10, 8 + y, 8, 3, '#ffd05c'); p(-7, 11 + y, 2, 2, '#7a4b28'); box(-8, 11 + y, 11, 4, C.F); p(-7, 12 + y, 2, 2, C.W); }
    else { box(-13, 15, 11, 4, '#cfdcf0'); p(-12, 16, 9, 1, '#ffffff'); box(-4, 13, 3, 7, '#ffd05c'); box(-2, 14, 5, 4, C.F); p(-1, 15, 2, 2, C.W); }
    if (f > 13) [[-11, -4], [-6, -9], [-12, 4], [-3, -6]].forEach(([x, y], i) => { if ((f + i) % 3) p(x, y - (f - 14 >> 1), 1, 1, ['#ffd05c', '#fff6d6', '#f08a3c', '#b08cf0'][i]); });
  }
}
let gio = 0;
export function nuoiMeo(cv) { // mèo sống trên mép bảng, trả về hàm đổi nghề
  const g = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches; let job = 'chao', f = 0, tam = 0; cv.width = MEO.w; cv.height = MEO.h;
  const ve = () => meo(g, tam > 0 ? 'tim' : job, f, document.documentElement.dataset.world === 'claude-dark'); ve(); clearInterval(gio);
  if (!still) gio = setInterval(() => { if (document.hidden || !cv.offsetWidth) return; f = (f + 1) % MEO.n; if (tam > 0) tam--; ve(); }, MEO.ms);
  cv.addEventListener('click', () => { f = 0; tam = MEO.n; ve(); }); return id => { job = NGHE[id] || 'chao'; f = 0; tam = 0; ve(); };
}
