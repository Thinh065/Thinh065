import { dich } from './ngon-ngu.js';
import { HOAT, caoHinh, dauDung } from './hoat.js';
// Ghép ảnh thành mặt trang: giấy là ảnh chụp, hình dán và ô chữ in thẳng lên đó.
export const NHE = matchMedia('(pointer:coarse)').matches, NHO = NHE && Math.min(innerWidth, innerHeight) < 600;      // máy cảm ứng, và máy cảm ứng màn nhỏ (điện thoại)
export const RONG = 1147, CAO = 1567, CW = 1074, CB = 1467, S = CW / RONG, NH = 84, CH = CB + NH, Q = NHO ? .92 : Math.min(devicePixelRatio, 2) * Math.min(innerWidth * 1.3, innerHeight) > 1300 ? 1.35 : 1.05;             // NH: phần nhãn nhô lên trên giấy
export const kho = {};
export const nap = async (k, src = `${import.meta.env.BASE_URL}hinh/${k}.webp`) => { const r = await fetch(src); if (!r.ok) throw Error(src); return kho[k] = await createImageBitmap(await r.blob()); };   // giải mã ở luồng nền, không chờ khung hình
// vẽ bằng CPU: các tấm này chỉ vẽ một lần rồi đưa lên card, khỏi phải khởi động thêm bộ vẽ 2D của card lúc tải trang
export const tao = (w, h, dong) => { const c = Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) }); if (!dong) c.getContext('2d', { willReadFrequently: true }); return c; };
const MUC = '#3a2a22', GACH = '#4a2f20', NAU = '#a06a28', NGA = '#fff3d8', TIEU = '"Alfa Slab One"', THAN = 'Bitter';
export const MAU = ['#9a4a2b', '#7c5a3c', '#5f6f6b', '#6d7346', '#b3822f', '#7b5357', '#566b52', '#8f5f45'];

function dong(g, t, rong) { const ra = []; for (const doan of t.split('\n')) { let d = ''; for (const w of doan.split(' ')) { const n = d ? d + ' ' + w : w; if (g.measureText(n).width > rong && d) { ra.push(d); d = w; } else d = n; } ra.push(d); } return ra; }
const nho = new Map(), giu = (id, f) => { if (!nho.has(id)) nho.set(id, f()); return nho.get(id); };
const lamTam = (g, w, h) => { g.globalCompositeOperation = 'destination-out'; let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < w * h / 900; i++) { g.globalAlpha = r() * .13; g.fillRect(r() * w, r() * h, 1 + r() * 2.4, 1 + r() * 1.6); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };   // mực in cũ bị lấm tấm

// ô chữ: thẻ giấy ngà, viền nâu, dải tên giấy kraft
let but; const chiaO = m => { but ||= tao(9, 9).getContext('2d'); const w = m.w * S, ti = m.ti || 1, le = 28 * S * ti, co = (m.f || 36) * S, thut = m.ds ? 27 * S * ti : 0, dau = 60 * S * ti; but.font = `600 ${co}px ${THAN}`; const ds = (m.ds ? m.ds.flatMap(t => gon(dong(but, t, w - le * 2 - thut)).map((x, i) => [x, !i])) : m.c.includes('\n') ? dong(but, m.c, w - le * 2).map(x => [x, 0]) : gon(dong(but, m.c, w - le * 2)).map(x => [x, 0])); return { w, le, co, thut, dau, ds, h: Math.max((m.min || 0) * S, dau + ds.length * co * 1.3 + le * 1.5) }; };
// chữ cuối đoạn không đứng một mình một dòng
const gon = d => { const n = d.length; if (n > 1 && !d[n - 1].includes(' ') && d[n - 2].split(' ').length > 3) { const x = d[n - 2].split(' '); d[n - 1] = x.pop() + ' ' + d[n - 1]; d[n - 2] = x.join(' '); } return d; };
const oChu = m => giu('o|' + m.t + '|' + (m.ds || m.c) + '|' + m.w + '|' + m.f + '|' + (m.min || 0), () => {
  const { w, le, co, thut, dau, ds, h } = chiaO(m), cd = 31 * S * (m.ti || 1), c = tao(w * Q, h * Q), g = c.getContext('2d'); g.scale(Q, Q);
  g.drawImage(kho.to3, 130, 160, 620, Math.min(1100, 620 * h / w), 0, 0, w, h); g.globalAlpha = .5; g.fillStyle = '#fff6e2'; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
  // khung: dải tên giấy kraft, một viền nâu bo góc và một chỉ mảnh bên trong
  g.fillStyle = '#d8b680'; g.fillRect(0, 0, w, dau); g.globalAlpha = .28; g.drawImage(kho.to3, 130, 160, 620, 620 * dau / w, 0, 0, w, dau); g.globalAlpha = 1; g.fillStyle = '#8a5f38'; g.fillRect(0, dau - 2, w, 2.4);
  g.strokeStyle = '#5d3d28'; g.lineWidth = 3.4; g.beginPath(); g.roundRect(1.7, 1.7, w - 3.4, h - 3.4, 11); g.stroke(); g.strokeStyle = 'rgba(138,95,56,.5)'; g.lineWidth = 1.2; g.beginPath(); g.roundRect(8, dau + 6, w - 16, h - dau - 14, 6); g.stroke();
  g.globalCompositeOperation = 'destination-in'; g.beginPath(); g.roundRect(0, 0, w, h, 12); g.fill(); g.globalCompositeOperation = 'source-over';
  g.fillStyle = GACH; g.textBaseline = 'middle'; g.font = `400 ${cd}px ${TIEU}`; g.fillText(m.t, le, dau / 2 + 2); g.fillStyle = MUC; g.font = `600 ${co}px ${THAN}`; g.textBaseline = 'top'; ds.forEach(([x, moi], i) => { const y = dau + le * .62 + i * co * 1.3; g.fillText(x, le + thut, y); if (moi) { g.save(); g.fillStyle = NAU; g.translate(le + 7 * S, y + co * .56); g.rotate(.785); g.fillRect(-5.5 * S, -5.5 * S, 11 * S, 11 * S); g.restore(); } });
  lamTam(g, w, h); return c;
});
// nút: việc chính là miếng da nâu như gáy sách, viền và chữ dập vàng; việc phụ là thẻ giấy cũ cắt góc, xỏ khoen đồng
const CN = 84, caoNut = m => CN * (m.ti || 1), DONG = '#c99a45';
const the = (g, x, y, w, h, v) => { g.beginPath(); g.moveTo(x + v, y); g.lineTo(x + w - 7, y); g.quadraticCurveTo(x + w, y, x + w, y + 7); g.lineTo(x + w, y + h - 7); g.quadraticCurveTo(x + w, y + h, x + w - 7, y + h); g.lineTo(x + v, y + h); g.lineTo(x, y + h - v); g.lineTo(x, y + v); g.closePath(); };
const nutGiay = m => giu('n|' + m.t + '|' + m.w + '|' + (m.phu || 0) + '|' + (m.ti || 1), () => {
  const e = S * (m.ti || 1), w = m.w * S, h = CN * e, c = tao(w * Q, h * Q), g = c.getContext('2d'), da = !m.phu, chu = da ? '#fbe3ae' : MUC; g.scale(Q, Q); g.lineJoin = 'round';
  const hinh = n => da ? (g.beginPath(), g.roundRect(n, n, w - 2 * n, h - 2 * n, Math.max(4, 15 * e - n))) : the(g, n, n, w - 2 * n, h - 2 * n, 22 * e - n * .5);
  g.save(); hinh(2); g.clip(); let r = m.t.length * 7919 % 2147483647; const nn = () => (r = r * 16807 % 2147483647) / 2147483647;
  if (da) { const i = kho.da; g.save(); g.translate(0, h); g.rotate(-Math.PI / 2); g.drawImage(i, 20, nn() * 60, Math.min(190, 520 * h / w), 520, 0, 0, h, w); g.restore(); g.fillStyle = 'rgba(40,16,6,.34)'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,236,180,.1)'; g.fillRect(0, 0, w, h * .46); g.fillStyle = 'rgba(16,22,10,.2)'; g.fillRect(0, h * .78, w, h * .22);
    }
  else { g.drawImage(kho.to3, 200, 260, 700, Math.min(900, 700 * h / w), 0, 0, w, h); g.fillStyle = 'rgba(226,178,98,.3)'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(150,92,34,.3)'; g.lineWidth = 9 * e; hinh(2); g.stroke(); }
  g.restore(); g.strokeStyle = da ? '#2a150b' : MUC; g.lineWidth = 3; hinh(2.5); g.stroke();
  if (da) { g.lineWidth = 2 * e; g.strokeStyle = '#dcae62'; hinh(9 * e); g.stroke(); }
  else { const x = 31 * e, y = h / 2; g.beginPath(); g.arc(x, y, 12.5 * e, 0, 7); g.fillStyle = DONG; g.fill(); g.lineWidth = 2.2; g.strokeStyle = MUC; g.stroke(); g.beginPath(); g.arc(x, y, 9 * e, 3.5, 5.2); g.lineWidth = 2.6 * e; g.strokeStyle = '#f6dd9a'; g.stroke(); g.beginPath(); g.arc(x, y, 5.4 * e, 0, 7); g.fillStyle = '#2b1a10'; g.fill(); }
  const x0 = (da ? 32 : 57) * e, x = w - 42 * e, y = h / 2, d = 8.5 * e; let co = 33 * e; g.textBaseline = 'middle'; do g.font = `400 ${co}px ${TIEU}`; while (x0 + g.measureText(m.t).width > (m.hep ? w - 18 * e : x - 18 * e) && (co -= .5) > 14);
  if (da) { g.fillStyle = 'rgba(30,12,4,.8)'; g.fillText(m.t, x0, h / 2 + 1.5 + 2 * e); } g.fillStyle = chu; g.fillText(m.t, x0, h / 2 + 1.5);
  if (m.hep) return c; g.strokeStyle = chu; g.lineWidth = 4 * e; g.lineCap = 'round'; g.beginPath(); if (m.url) { g.moveTo(x - d, y + d); g.lineTo(x + d, y - d); g.moveTo(x - d * .5, y - d); g.lineTo(x + d, y - d); g.lineTo(x + d, y + d * .5); } else { g.moveTo(x - d * 1.2, y); g.lineTo(x + d * 1.2, y); g.moveTo(x + d * .2, y - d); g.lineTo(x + d * 1.2, y); g.lineTo(x + d * .2, y + d); } g.stroke(); return c;
});
const tam = m => kho[m.s];
// hàng điểm đáng chú ý: ba ô, mỗi ô một con số hoặc chữ lớn và một câu ngắn
const CSO = 176, soO = m => giu('so|' + m.ds + '|' + m.w, () => {
  const w = m.w * S, h = CSO * S, c = tao(w * Q, h * Q), g = c.getContext('2d'), n = m.ds.length, o = w / n; g.scale(Q, Q); g.beginPath(); g.roundRect(0, 0, w, h, 12); g.clip(); g.fillStyle = '#5b3a26'; g.fillRect(0, 0, w, h); g.globalAlpha = .3; g.save(); g.translate(0, h); g.rotate(-Math.PI / 2); g.drawImage(kho.da, 20, 10, 190, 560, 0, 0, h, w); g.restore(); g.globalAlpha = 1;
  g.strokeStyle = '#2a150b'; g.lineWidth = 3.4; g.beginPath(); g.roundRect(1.7, 1.7, w - 3.4, h - 3.4, 11); g.stroke(); g.strokeStyle = 'rgba(220,174,98,.75)'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 6); g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle';
  m.ds.forEach(([so, t], i) => { const x = o * (i + .5); if (i) { g.fillStyle = 'rgba(220,174,98,.45)'; g.fillRect(o * i - .7, 26 * S, 1.5, h - 52 * S); } let k = 62; do g.font = `400 ${k * S}px ${TIEU}`; while (g.measureText(so).width > o - 34 * S && --k > 24); g.fillStyle = '#f0cb85'; g.fillText(so, x, 58 * S); g.font = `600 ${27 * S}px ${THAN}`; g.fillStyle = '#fbeac8'; const d = dong(g, t, o - 36 * S); d.forEach((v, j) => g.fillText(v, x, (122 + (j - (d.length - 1) / 2) * 32) * S)); }); return c;
});
const LE = 18, khungHoat = m => { const a = m.w - 2 * LE; return { a, b: a * caoHinh(m.s) / 960 }; };
// vẽ một khung hình động vào canvas riêng, thêm bóng tối dần về phía gáy cho khớp với trang giấy
export function veHoat(c, m, t, phai, dung) { const g = c.getContext('2d'), H = caoHinh(m.s), k = c.width / 960; g.setTransform(k, 0, 0, k, 0, 0); HOAT[m.s].ve(g, t, H); if (dung) dauDung(g, H); const { a } = khungHoat(m), q = 960 / a, x0 = (m.x - a / 2), xa = phai ? (RONG - x0) * q : -x0 * q, xb = phai ? xa - 288 * q : xa + 288 * q, v = g.createLinearGradient(xa, 0, xb, 0); v.addColorStop(0, 'rgba(26,13,4,.4)'); v.addColorStop(.18, 'rgba(26,13,4,.2)'); v.addColorStop(.42, 'rgba(26,13,4,.06)'); v.addColorStop(.6, 'rgba(255,246,220,.1)'); v.addColorStop(1, 'rgba(255,246,220,0)'); g.fillStyle = v; g.fillRect(0, 0, 960, H); }
export const vungHoat = m => { const { a, b } = khungHoat(m), y0 = m.y - (b + 2 * LE) / 2 + LE; return { x0: (m.x - a / 2) / RONG, x1: (m.x + a / 2) / RONG, y0: y0 / CAO, y1: (y0 + b) / CAO }; };
export const canvasHoat = m => tao(960 * 1.12, caoHinh(m.s) * 1.12, true);      // hình động vẽ lại liên tục nên để card đồ hoạ lo
export function coHinh(m) { if (m.k === 'so') return [m.w, CSO]; if (m.k === 'hoat') return [m.w, khungHoat(m).b + 2 * LE]; if (m.k === 'nut') return [m.w, caoNut(m)]; if (m.k === 'o') return [m.w, chiaO(m).h / S]; const i = m.k === 'anh' ? tam(m) : kho[m.s]; if (!i) return [0, 0]; if (m.k === 'anh') return [m.w, (m.w - 36) * i.height / i.width + 80]; return [m.w, m.w * i.height / i.width]; }
const anhMon = m => m.k === 'nut' ? nutGiay(m) : m.k === 'so' ? soO(m) : m.k === 'o' ? oChu(m) : kho[m.s], mong = m => /^bang/.test(m.s || '');
function mon(g, m) {
  if (m.k === 'chu') { g.font = m.than ? `700 ${m.c * S}px ${THAN}` : `400 ${m.c * S}px ${TIEU}`; g.textBaseline = 'alphabetic'; g.fillStyle = m.sang ? NGA : MUC; m.t.split('\n').forEach((d, i) => g.fillText(d, m.x * S, (m.y + i * m.c * 1.12) * S)); return; }
  const [w, h] = coHinh(m); if (!w) return; const W = w * S, H = h * S; g.save(); g.translate(m.x * S, m.y * S); g.rotate((m.r || 0) * Math.PI / 180);
  const an = m.k === 'anh' || m.k === 'hoat', la = mong(m), hinh = () => { if (an) { g.fillStyle = '#f6e6c3'; g.fillRect(-W / 2, -H / 2, W, H); } else g.drawImage(anhMon(m), -W / 2, -H / 2, W, H); };
  g.shadowColor = `rgba(34,18,7,${la ? .3 : .42})`; g.shadowBlur = (la ? 4 : 9) * Q; g.shadowOffsetY = (la ? 1 : 3) * Q; hinh();          // chỉ còn bóng sát chân, bóng đổ do ánh sáng thật lo
  g.shadowColor = 'transparent'; if (m.k === 'hoat') { const { a, b } = khungHoat(m), c = canvasHoat(m); veHoat(c, { ...m, x: 4000 }, HOAT[m.s].tinh); g.drawImage(c, -a * S / 2, -b * S / 2, a * S, b * S); g.strokeStyle = 'rgba(40,24,10,.6)'; g.lineWidth = 1.6; g.strokeRect(-a * S / 2, -b * S / 2, a * S, b * S); } else if (an) { const p = 18 * S, i = tam(m), w2 = W - 2 * p, h2 = w2 * i.height / i.width; g.drawImage(i, -W / 2 + p, -H / 2 + p, w2, h2); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#ffe9c4'; g.globalAlpha = .7; g.fillRect(-W / 2 + p, -H / 2 + p, w2, h2); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.strokeStyle = 'rgba(40,24,10,.45)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-W / 2 + p, -H / 2 + p + h2); g.lineTo(-W / 2 + p, -H / 2 + p); g.lineTo(-W / 2 + p + w2, -H / 2 + p); g.stroke(); }
  g.shadowColor = 'transparent'; g.restore();
}
// Xếp các món có `tren` hoặc `sau` theo chiều cao thật của chữ.
// tu: xếp dưới món thứ mấy (một số, hoặc nhiều số thì lấy món thấp nhất); doi: cao bằng món ngay trước nó
const HET = CAO - 44;
// trang xếp từ trên xuống: món có `hg` là một hàng, cách hàng trên `sau`; cung: nằm cùng hàng với món trước; doi: cao bằng món trước
function xepHang(T, noi = 0) {
  let y = T.tren, tren = y, dau = 1; for (const m of T.m) { if (!m.hg) continue; const h = m.k === 'chu' ? m.c * .86 : coHinh(m)[1]; if (!m.cung) { if (!dau) y += (m.sau ?? 18) + (m.khit ? 0 : noi); dau = 0; tren = y; } m.y = m.k === 'chu' ? tren + h : tren + h / 2; y = Math.max(y, tren + h); } return y;
}
function xepMon(T, noi = 0) {
  if (T.tren) T.m.forEach(m => { if (m.k === 'o') m.min = 0; });
  T.m.forEach((m, i) => { if (!m.doi) return; const a = T.m[i - 1]; if (a.k === 'o') a.min = 0; m.min = 0; const h = Math.max(coHinh(a)[1] - (a.k === 'anh' ? 14 : 0), coHinh(m)[1]); m.min = h; if (a.k === 'o') a.min = h; });
  if (T.tren) return xepHang(T, noi);
  let day = 0; const d = {}; T.m.forEach((m, i) => { const h = m.k === 'chu' ? 0 : coHinh(m)[1]; if (m.tren != null) m.y = m.tren + h / 2; else if (m.sau != null) m.y = (m.tu != null ? Math.max(...[m.tu].flat().map(j => d[j])) : day) + m.sau + (m.khit ? 0 : noi) + h / 2; if (m.k !== 'chu' && m.k !== 'hinh') day = Math.max(day, d[i] = m.y + h / 2); }); return day;
}
const vuaTrang = T => { for (let f = T.vua; f > 24; f--) { datCo(T, f); if (xepMon(T) <= HET) return f; } return 24; }, datCo = (T, f) => T.m.forEach(m => { if (m.k === 'o') m.f = f; });
// chỗ còn thừa chia đều vào các khe cho trang đầy
export function xepTrang(T) {
  if (T.tren) { const du = HET - xepMon(T), n = T.m.filter(m => m.hg && !m.cung && !m.khit).length - 1; return xepHang(T, n > 0 ? Math.max(0, Math.min(66, du / n)) : 0); }
  if (!T.vua) return xepMon(T); const du = HET - xepMon(T), khe = new Set(T.m.filter(m => m.sau != null && !m.khit).map(m => m.hang)).size; if (du > 0 && khe) xepMon(T, Math.min(58, du / khe)); }
// hai mặt giấy của một dự án dùng chung một cỡ chữ
export function xepDoi(A, B) { if (A.vua && B?.vua) { const f = Math.min(vuaTrang(A), vuaTrang(B)); datCo(A, f); datCo(B, f); A.co = B.co = f; } xepTrang(A); if (B) xepTrang(B); }
// bản đồ độ cao: hình dán, ảnh, ô chữ và nút nhô lên khỏi giấy bao nhiêu (trắng = NOI đơn vị)
export const NOI = 13, HQ = .62;
export function veNoi(c, T) {
  const g = c.getContext('2d', { willReadFrequently: false }); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.setTransform(HQ, 0, 0, HQ, 0, 0);
  const xong = []; for (const m of T.m) { if (m.k === 'chu') continue; const [w, h] = coHinh(m); if (!w) continue; const W = w * S, H = h * S, cao = mong(m) ? 1.6 : m.k === 'hinh' ? (m.s === 'kep' ? 5 : 7.5) : m.k === 'nut' ? 5 : m.k === 'anh' || m.k === 'hoat' ? 4 : 3, W2 = Math.ceil(W), H2 = Math.ceil(H);
    // bóng của hình tô xám theo độ cao; hình dán và nút phồng dần từ mép vào giữa
    const phong = (m.k === 'hinh' && !mong(m)) || m.k === 'nut', muc = d => { if (m.k === 'anh' || m.k === 'hoat') d.fillRect(0, 0, W2, H2); else d.drawImage(anhMon(m), 0, 0, W2, H2); }, bong = () => { const b = tao(W2, H2), x = b.getContext('2d'); x.fillStyle = '#fff'; muc(x); x.globalCompositeOperation = 'source-in'; x.fillRect(0, 0, W2, H2); return b; };
    const s1 = bong(), b = tao(W2, H2), x = b.getContext('2d'), v = cao / NOI, nen = Math.max(0, ...xong.filter(o => Math.abs(o.x - m.x) < (o.w + w) * .46 && Math.abs(o.y - m.y) < (o.h + h) * .46).map(o => o.cao)), v0 = nen / NOI; xong.push({ x: m.x, y: m.y, w, h, cao: nen + cao }); x.fillStyle = '#000'; x.drawImage(s1, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillRect(0, 0, W2, H2); x.globalCompositeOperation = 'lighter'; x.globalAlpha = v0 + (phong ? v * .5 : v); x.drawImage(s1, 0, 0);
    if (phong) { const k = tao(W2, H2), u = k.getContext('2d'); u.filter = `blur(${m.k === 'nut' ? 5 : 8}px)`; u.drawImage(s1, 0, 0); u.filter = 'none'; u.globalCompositeOperation = 'destination-in'; u.drawImage(s1, 0, 0); x.globalAlpha = v * .5; x.drawImage(k, 0, 0); }
    g.save(); g.translate(m.x * S, m.y * S + NH); g.rotate((m.r || 0) * Math.PI / 180); g.drawImage(b, -W / 2, -H / 2, W, H); g.restore(); }
}
export const viNhan = i => 30 + i * 127, NW = 119;
// phai: gáy nằm bên phải (mặt sau của tờ)
export const TO = { y0: 3, y1: CB - 2, x1: CW - 4, r: 52 }, hinhTo = (g, phai) => { g.beginPath(); g.roundRect(phai ? CW - TO.x1 : -80, TO.y0, TO.x1 + 80, TO.y1 - TO.y0, TO.r); };      // đường bo của tờ giấy, viền khối ở khoi.js đi đúng theo đường này
// vẽ từng món rồi nhường lại, để in ở nền không làm khựng
export function* veTrang(c, T, { phai, nhan, q: net = Q }) {
  const g = c.getContext('2d'); g.setTransform(net, 0, 0, net, 0, 0); g.clearRect(0, 0, CW, CH);
  if (nhan) { const x = phai ? CW - viNhan(nhan[1]) - NW : viNhan(nhan[1]); g.save(); g.beginPath(); g.roundRect(x, 6, NW, NH + 30, 14); g.fillStyle = MAU[nhan[1]]; g.fill(); g.clip(); g.globalAlpha = .34; g.globalCompositeOperation = 'multiply'; g.drawImage(kho.to2, 200, 300, 400, 200, x, 0, NW, NH + 36); g.restore(); g.fillStyle = NGA; let cn = 30; do g.font = `700 ${cn}px ${THAN}`; while (g.measureText(nhan[0]).width > NW - 6 && (cn -= .5) > 14); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(nhan[0], x + NW / 2, NH / 2 + 7); g.textAlign = 'left'; }
  g.save(); g.translate(0, NH); hinhTo(g, phai); g.clip(); g.save(); if (phai) { g.translate(CW, 0); g.scale(-1, 1); } g.drawImage(kho['to' + T.giay], 0, 0, CW, CB); g.restore();
  for (const m of T.m) { mon(g, m); yield; }
  // tối dần về gáy: ambient occlusion
  const q = g.createLinearGradient(phai ? CW : 0, 0, phai ? CW - 270 : 270, 0); q.addColorStop(0, 'rgba(26,13,4,.4)'); q.addColorStop(.18, 'rgba(26,13,4,.2)'); q.addColorStop(.42, 'rgba(26,13,4,.06)'); q.addColorStop(.6, 'rgba(255,246,220,.17)'); q.addColorStop(1, 'rgba(255,246,220,0)'); g.fillStyle = q; g.globalCompositeOperation = 'source-atop'; g.fillRect(0, 0, CW, CB); g.restore();
}
// bìa đóng: in tên vào thẻ giấy trong khung đồng
export function veBia(ten) {
  const b = kho.bia, c = tao(b.width, b.height), g = c.getContext('2d'), t = tao(b.width, b.height), x = t.getContext('2d'), cx = 541, cy = 393; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = MUC; x.font = `400 66px ${TIEU}`; x.fillText('Portfolio', cx, cy - 27); x.fillStyle = '#8a5526'; x.font = `700 39px ${THAN}`; x.fillText(ten, cx, cy + 40);
  lamTam(x, b.width, b.height * .5); g.drawImage(b, 0, 0); g.drawImage(t, 0, 0); return c;
}
// nhãn sách dán ở mặt trong bìa
export function veNhanSach(x, ten) {
  const w = 560, h = 350; x.fillStyle = '#fff4da'; x.fillRect(-w / 2, -h / 2, w, h); x.shadowColor = 'transparent'; x.globalAlpha = .4; x.drawImage(kho.to3, 200, 200, w, h, -w / 2, -h / 2, w, h); x.globalAlpha = 1; x.strokeStyle = GACH; x.lineWidth = 5; x.strokeRect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40); x.lineWidth = 1.6; x.strokeRect(-w / 2 + 30, -h / 2 + 30, w - 60, h - 60);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = MUC; x.font = `400 66px ${TIEU}`; x.fillText('Portfolio', 0, -60); x.fillStyle = NAU; x.font = `700 40px ${THAN}`; x.fillText(ten, 0, 18); x.fillStyle = MUC; x.font = `600 27px ${THAN}`; x.fillText(dich('Fullstack, ứng dụng AI'), 0, 82);
}
