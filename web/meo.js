// Mèo pixel làm sáu nghề. Vẽ trên lưới 48x34 ô, một vòng 24 khung. Dùng chung cho trang 3D và tools/the.py.
import CAT from './cat.txt';
export const MEO = { w: 48, h: 34, n: 24, ms: 110 };
export const DUONG = ['vanphongai', 'projtt', 'thuky', 'trainai', 'kurotsuki']; // thứ tự mèo đi qua các bàn
export const NGHE = { vanphongai: 'code', thuky: 'dau', trainai: 'doc', projtt: 'chat', kurotsuki: 'chem', rofa: 'xay' };
const ROWS = CAT.trim().split(/\s+/), OX = 13, OY = 12;
const C = { O: '#3d2618', F: '#ec9a3f', S: '#b85d1b', P: '#f2a596', E: '#211713', H: '#ffffff', B: '#f0876a', W: '#fff1da', C: '#ffffff', K: '#8f2513', R: '#d8472c', M: '#9a7657' };
const GLYPH = { '<': ['..#', '.#.', '#..', '.#.', '..#'], '/': ['..#', '..#', '.#.', '#..', '#..'], '>': ['#..', '.#.', '..#', '.#.', '#..'], ok: ['......#', '.....##', '#...##.', '##.##..', '.###...', '..#....'], '?': ['.##.', '#..#', '..#.', '....', '..#.'], '!': ['##', '##', '##', '..', '##'], tim: ['.#.#.', '#####', '#####', '.###.', '..#..'] };
export function meo(g, job, f, dark) {
  const p = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(OX + x, OY + y, w, h); };
  const box = (x, y, w, h, c, o = C.O) => { p(x + 1, y, w - 2, h, o); p(x, y + 1, w, h - 2, o); p(x + 1, y + 1, w - 2, h - 2, c); };
  const chu = (k, x, y, c) => GLYPH[k].forEach((r, j) => [...r].forEach((q, i) => q === '#' && p(x + i, y + j, 1, 1, c)));
  const ban = (x, y) => { p(x - 2, y - 1, 5, 3, C.O); p(x - 1, y - 2, 3, 5, C.O); p(x - 1, y - 1, 3, 3, C.W); };
  const tay = (x0, y0, x1, y1) => { // cánh tay ngắn mọc từ vai (x0, y0), bàn tay ở (x1, y1)
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), L = Array.from({ length: n + 1 }, (_, i) => [Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n)]);
    for (const [x, y] of L) { p(x - 2, y - 1, 4, 2, C.O); p(x - 1, y - 2, 2, 4, C.O); } for (const [x, y] of L) p(x - 1, y - 1, 2, 2, C.F); p(x1 < x0 ? x0 - 1 : x0 - 2, y0 - 1, 3, 2, C.F); ban(x1, y1);
  };
  const duoiBay = (h, l) => { const L = [[19, 15], [21, 15], [23, 14], [25, 13 + l], [26, 12 + l]]; for (const [x, y] of L) { p(x - 2, y - 1 + h, 4, 2, C.O); p(x - 1, y - 2 + h, 2, 4, C.O); } for (const [x, y] of L) p(x - 1, y - 1 + h, 2, 2, C.F); }, laDuoi = (x, y) => x > (y < 10 ? 21 : 19); // đuôi duỗi ngang khi nhảy
  const kiem = (px, py, goc, dai) => { // kiếm cầm ở (px, py), chỉ theo góc goc (độ)
    const cs = Math.cos(goc * Math.PI / 180), sn = -Math.sin(goc * Math.PI / 180), lop = (e, f) => { for (let y = -12; y < 22; y++) for (let x = -13; x < 35; x++) { const u = (x - px) * cs + (y - py) * sn, v = -(x - px) * sn + (y - py) * cs, k = f(u, v, e); if (k) p(x, y, 1, 1, k); } };
    lop(1, (u, v) => (u > 3 && u < dai + 1 && Math.abs(v) < 2.1 - Math.max(0, u - dai + 2) * .6) || (u > 1.6 && u < 5.2 && Math.abs(v) < 4) || (u > -5 && u < 3 && Math.abs(v) < 1.6) ? C.O : 0);
    lop(0, (u, v) => u > 2.5 && u < 4.4 && Math.abs(v) < 3 ? '#ffd05c' : u >= 4.4 && u < dai && Math.abs(v) < 1.1 - Math.max(0, u - dai + 2) * .3 ? (v < 0 ? '#ffffff' : '#cfdcf0') : u > -4 && u <= 2.5 && Math.abs(v) < .7 ? '#7a4b28' : 0);
  };
  const bua = (px, py, goc) => { // búa cầm ở (px, py)
    const cs = Math.cos(goc * Math.PI / 180), sn = -Math.sin(goc * Math.PI / 180); for (const e of [1, 0]) for (let y = -12; y < 22; y++) for (let x = -13; x < 20; x++) { const u = (x - px) * cs + (y - py) * sn, v = Math.abs(-(x - px) * sn + (y - py) * cs); if (u > 4.5 - e && u < 8.5 + e && v < 3.4 + e) p(x, y, 1, 1, e ? C.O : u > 7 ? '#dfe5ee' : '#9aa6b8'); else if (u > -3 - e && u < 6 && v < .7 + e) p(x, y, 1, 1, e ? C.O : '#a8743f'); }
  };
  const hop = job === 'tim' ? [0, 1, -2, -5, -7, -8, -7, -5, -2, 1, 0, 0][f % 12] : 0, tho = !hop && f % 12 > 5 ? 1 : 0, vui = job === 'tim' || (job === 'chao' && f > 6 && f < 18) || (job === 'code' && f > 17), nhay = !vui && (f === 3 || f === 4), duoi = [0, 0, 1, 1, 1, 0, 0, 0, -1, -1, -1, 0][Math.floor(f / 2) % 12];
  g.clearRect(0, 0, MEO.w, MEO.h);
  if (job === 'bay') { // đang nhảy sang bàn khác: f 0 lấy đà, 1-5 trên không, 6 chạm xuống
    const dat = f < 1 || f > 5; if (dat) for (const [x, y] of [[-4, 18], [-1, 20], [23, 18], [21, 20]]) p(x, y, 2, 1, dark ? '#6d655a' : '#d6cab8');
    if (!dat) duoiBay(0, f % 2);
    ROWS.forEach((r, y) => [...r].forEach((q, x) => { if (q !== '.' && (dat || (y < 17 && !laDuoi(x, y))) && !(dat && y < 11 && x < 22)) p(x, y, 1, 1, C[q]); }));
    if (dat) ROWS.slice(0, 10).forEach((r, y) => [...r].forEach((q, x) => { if (q !== '.' && x < 22) p(x, y + 2, 1, 1, C[q]); }));
    else { box(1, 16, 6, 4, C.W); box(13, 16, 6, 4, C.W); p(2, 16, 4, 1, C.F); p(14, 16, 4, 1, C.F); tay(3, 12, -2, 9 - (f % 2)); tay(18, 12, 22, 9 - (f % 2)); } return;
  }
  g.fillStyle = dark ? 'rgba(0,0,0,.42)' : 'rgba(60,38,20,.17)'; g.fillRect(OX + 2, OY + 19, 20, 1); g.fillRect(OX + 4, OY + 20, 16, 1);
  const body = (a, b, dy) => { for (let y = a; y < b; y++) [...ROWS[y]].forEach((q, x) => { if (q === '.' || (job === 'tim' && laDuoi(x, y))) return; if (x > 21 && y < 10) { p(x + duoi, y + hop, 1, 1, C[q]); return; } let c = C[q]; if (y > 5 && y < 8 && (q === 'E' || q === 'H') && (nhay || vui)) c = C.F; p(x, y + dy, 1, 1, c); }); };
  const mat = dy => { if (vui) for (const x of [4, 14]) { p(x, 7 + dy, 1, 1, C.O); p(x + 1, 6 + dy, 2, 1, C.O); p(x + 3, 7 + dy, 1, 1, C.O); } else if (nhay) for (const x of [5, 15]) p(x - 1, 7 + dy, 4, 1, C.O); };
  const d = tho + hop;
  if (job === 'chem') { // lưỡi trăng khuyết phía sau mèo
    const t = f - 9; if (t >= 0 && t < 9) { const lo = Math.max(0, (t - 3) / 6), hi = Math.min(1, (t + 1) / 4); for (let y = -11; y < 22; y++) for (let x = -13; x < 4; x++) { const r = Math.hypot(x - 2, y - 6), a = (Math.atan2(y - 6, x - 2) / Math.PI * 180 + 360) % 360, k = 1 - (a - 95) / 170; if (k < lo || k > hi) continue; const e = Math.sin(Math.PI * k) * 4.6; if (r < 14.6 && r > 14.6 - e) p(x, y, 1, 1, r > 13.7 ? '#fff6d6' : r > 12.4 ? '#ffd05c' : r > 11.2 ? '#f08a3c' : '#8f63d6'); } }
  }
  if (job === 'tim') duoiBay(hop, f % 4 > 1 ? 1 : 0); body(10, 20, hop); body(0, 11, d); mat(d);
  if (job === 'chao') {
    const v = f < 20 && Math.floor(f / 2) % 2; tay(3, 13, v ? -5 : -3, v ? 7 : 5);
    if (f > 5 && f < 20) chu('tim', -11, 4 - Math.floor((f - 5) / 2), f > 16 ? '#f2a596' : '#e2492e');
  } else if (job === 'tim') { tay(3, 13 + hop, -2, 9 + hop); tay(18, 13 + hop, 22, 9 + hop); for (let i = 0; i < 3; i++) { const t = (f + i * 8) % 24; if (t < 17) chu('tim', [-10, 24, -4][i], 6 - Math.floor(t * .7), ['#e2492e', '#f0876a', '#f2a596'][i]); } }
  else if (job === 'code') {
    const a = f < 18 ? f % 2 : 0; tay(3, 12, 0, 16 - a); tay(17, 12, 20, 15 + a); // hai tay gõ hai bên, màn hình che phía trước
    box(3, 10, 15, 9, '#46505f'); p(4, 11, 13, 1, '#5d6979'); p(9, 13, 3, 3, '#e2603a'); p(10, 14, 1, 1, '#ffe3d2'); box(-1, 18, 23, 2, '#d8d2c6', '#8d877b'); p(0, 18, 21, 1, '#d8d2c6');
    if (f > 17) chu('ok', -11, -2, '#2fa06c'); else { const n = 1 + Math.floor(f / 6); ['<', '/', '>'].slice(0, n).forEach((k, i) => chu(k, -13 + i * 4, -1, ['#d8573a', '#3b8fd0', '#2fa06c'][i])); }
  } else if (job === 'dau') {
    box(-13, 10, 15, 10, '#b98149'); p(-12, 17, 13, 2, '#8f5e30'); p(-12, 16, 13, 1, C.O); // bàn nhỏ, tờ giấy nằm trên mặt bàn
    p(-11, 11, 10, 5, '#fffdf7'); p(-10, 12, 3, 1, '#b9c4d2'); p(-10, 14, 2, 1, '#d3dae3'); if (f > 9 && f < 21) { p(-7, 12, 5, 3, '#d63a24'); p(-6, 13, 3, 1, '#fffdf7'); }
    const y = [-1, -1, -1, -1, -1, -1, -2, -2, 3, 4, 4, 3, 1, 0, -1][Math.min(f, 14)]; // con dấu đi từ trên xuống mặt giấy
    p(-8, 7 + y, 7, 3, C.O); p(-7, 8 + y, 5, 1, '#cf4327'); p(-6, 5 + y, 3, 2, C.O); p(-5, 5 + y, 1, 2, '#a8743f'); tay(3, 13, -4, 4 + y); if (f === 8 || f === 9) for (const [x, q] of [[-11, 10], [0, 10], [-12, 13]]) p(x, q, 1, 1, '#ffb347');
  } else if (job === 'doc') {
    for (const x of [3, 13]) { p(x, 4 + d, 6, 1, '#1e3b34'); p(x, 9 + d, 6, 1, '#1e3b34'); p(x, 5 + d, 1, 4, '#1e3b34'); p(x + 5, 5 + d, 1, 4, '#1e3b34'); } p(9, 6 + d, 4, 1, '#1e3b34');
    box(-1, 11, 23, 9, '#2a8f64'); p(1, 11, 9, 7, '#fffaf0'); p(11, 11, 9, 7, '#fffaf0'); p(10, 11, 1, 8, '#1d6a49'); for (const x of [2, 12]) { p(x, 13, 6, 1, '#c9bfae'); p(x, 15, 7, 1, '#d8cfbf'); } p(2, 13, 3, 1, '#e8b23c');
    const t = f - 12; if (t >= 0 && t < 6) { const w = [8, 5, 2, 2, 5, 8][t], x = t < 3 ? 11 : 10 - w; p(x, 10 - (t > 0 && t < 5 ? 1 : 0), w, 8, '#fff'); p(t < 3 ? x + w : x - 1, 10, 1, 7, '#c9bfae'); }
    box(-2, 15, 4, 4, C.W); box(19, 15, 4, 4, C.W); if (f < 11) chu('?', -9, 1 - (f % 6 > 2), '#d4912a'); else if (f > 14) chu('!', -8, 1 - (f % 4 > 1), '#24825a');
  } else if (job === 'chat') {
    p(6, 0 + d, 9, 1, C.O); p(5, 1 + d, 11, 1, C.O); p(6, 1 + d, 9, 1, '#8f6cc9'); p(6, 2 + d, 9, 1, '#6d4bb8'); for (const x of [1, 18]) p(x, 2 + d, 2, 3, '#6d4bb8'); box(-1, 4 + d, 4, 6, '#8f6cc9'); box(18, 4 + d, 4, 6, '#8f6cc9');
    const s = f > 14; box(-13, -10, 17, 10, s ? '#6d4bb8' : '#ffffff', '#4a3185'); p(-1, -1, 3, 2, s ? '#6d4bb8' : '#ffffff'); p(1, 0, 1, 2, '#4a3185'); if (s) { p(-10, -7, 11, 1, '#fff'); if (f > 16) p(-10, -5, 9, 1, '#d9caff'); if (f > 18) p(-10, -3, 6, 1, '#fff'); } else for (let i = 0; i < 3; i++) p(-10 + i * 4, -5 - (Math.floor(f / 2) % 3 === i ? 1 : 0), 2, 2, Math.floor(f / 2) % 3 === i ? '#6d4bb8' : '#c5b3ea');
    box(7, 11, 7, 8, '#4a3185', C.O); p(8, 12, 5, 6, s ? '#cbb6ff' : '#f3eeff'); p(9, 13, 3, 1, '#8f6cc9'); p(9, 15, 2, 1, '#8f6cc9'); const a = s ? 0 : Math.floor(f / 2) % 2; ban(5, 16 - a); ban(15, 15 + a); // hai tay cầm điện thoại nhắn tin
  } else if (job === 'xay') { // nón bảo hộ, tay cầm búa gõ xuống ở khung 5 của mỗi nhịp 8
    p(6, -2 + d, 9, 1, C.O); p(5, -1 + d, 11, 1, C.O); p(4, 0 + d, 13, 3, C.O); p(2, 3 + d, 17, 2, C.O); p(6, -1 + d, 9, 1, '#ffd05c'); p(5, 0 + d, 11, 3, '#f5b52e'); p(3, 3 + d, 15, 1, '#ffd05c'); p(9, -1 + d, 3, 4, '#fff1b8');
    const k = f % 8, [x, y, goc] = [[-3, 8, 95], [-3, 8, 92], [-3, 7, 80], [-3, 7, 70], [-3, 8, 125], [-2, 11, 180], [-2, 11, 180], [-3, 9, 135]][k]; bua(x, y, goc); tay(3, 13, x, y);
  } else if (job === 'chem') {
    p(2, 4 + d, 17, 2, '#5b3fa3'); p(9, 4 + d, 3, 2, '#ffd05c'); const v = f % 4 > 1 ? 1 : 0; p(19, 4 + d, 3, 1, '#5b3fa3'); p(21, 3 + d + v, 3, 1, '#7a5bc4'); p(20, 6 + d - v, 3, 1, '#5b3fa3');
    const [x, y, goc, dai] = f < 6 || f > 20 ? [-5, 11 + (f % 12 > 5), 95, 15] : f < 9 ? [-3, 7, 62, 15] : f < 10 ? [-4, 8, 125, 14] : f < 11 ? [-1, 11, 178, 11] : f < 19 ? [-1, 13, 208, 12] : [-2, 12, 150, 11]; kiem(x, y, goc, dai); tay(3, 13, x, y); // giơ kiếm, vung qua đầu, chém xuống
    if (f > 13) [[-11, -4], [-6, -9], [-12, 4], [-3, -6]].forEach(([x, y], i) => { if ((f + i) % 3) p(x, y - (f - 14 >> 1), 1, 1, ['#ffd05c', '#fff6d6', '#f08a3c', '#b08cf0'][i]); });
  }
}
// Mèo sống trên trang: đứng trên mép bảng, rồi nhảy qua từng nhãn bàn làm đúng nghề của bàn đó.
// cho(id): chỗ đặt chân [x, y] trên nhãn bàn, cho(null): trên mép bảng, trả về null nếu không có chỗ. tham(id): báo đang ở bàn nào.
export function nuoiMeo(el, cho, tham) {
  const cv = el.querySelector('canvas'), g = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches; cv.width = MEO.w; cv.height = MEO.h;
  let o = null, i = -1, f = 0, tam = 0, bay = 0, tu = [0, 0], nay = null, mo = null, gio = 0, cu = '';
  const ve = () => { const d = document.documentElement.dataset.world === 'claude-dark', j = bay ? 'bay' : tam > 0 ? 'tim' : o || mo ? NGHE[o || mo] : 'chao', k = bay ? (bay < .1 ? 0 : bay > .92 ? 6 : 1 + (f % 4)) : f, key = j + k + d; if (key === cu) return; cu = key; meo(g, j, k, d); };
  const toi = id => { if (id === o) return; tu = nay || cho(id) || tu; o = id; i = DUONG.indexOf(id); f = 0; tam = 0; bay = nay && !still ? .001 : 0; tham(null); };
  el.addEventListener('click', () => { if (!bay) { f = 0; tam = MEO.n; } });
  return {
    vao(id) { mo = id; f = 0; tam = 0; if (o) toi(null); },
    buoc(dt, tro) {
      if (!mo && !cho(null) && !o) toi(DUONG[0]); if (!mo && tro && !bay && tro !== o) toi(tro);
      const den = cho(o); el.hidden = !den; if (!den) { nay = null; bay = 0; return; }
      if (bay) { const xa = Math.hypot(den[0] - tu[0], den[1] - tu[1]); bay = Math.min(1, bay + dt / (.42 + xa / 2600)); const e = Math.max(0, Math.min(1, (bay - .1) / .82)); const y = tu[1] + (den[1] - tu[1]) * e; nay = [tu[0] + (den[0] - tu[0]) * e, Math.min(y, Math.max(158, y - Math.sin(Math.PI * e) * (46 + xa * .16)))]; if (bay >= 1) { bay = 0; f = 0; } } else nay = den;
      tham(!bay && !mo ? o : null); el.classList.toggle('trong', !!(o || bay)); el.style.transform = `translate(${Math.round(nay[0] - 72)}px,${Math.round(nay[1] - 96)}px)`;
      gio += dt * 1000; if (!still) while (gio > MEO.ms) { gio -= MEO.ms; f = (f + 1) % MEO.n; if (tam > 0) tam--; if (!f && !bay && !mo && !tro) toi(DUONG[i + 1] ?? (cho(null) ? null : DUONG[0])); } ve();
    },
  };
}
