import { TA, dich as chuTA, doiNgonNgu, dichTrang } from './ngon-ngu.js';
// Cuốn sách bìa cứng đóng gáy: bìa, gáy và từng tờ giấy đều là tấm cong phủ ảnh vẽ, chân trang cong vào gáy như sách thật. Bộ vẽ nằm ở khoi.js.
import { TRANG, MUC, TEN } from './noi-dung.js';
import { NHE, RONG, xepDoi, CW, CB, CH, NH, S as TS, Q, HQ, NOI, kho, nap, tao, coHinh, veTrang, veNoi, xepTrang, veBia, veNhanSach, TO, hinhTo, veHoat, vungHoat, canvasHoat, viNhan, NW } from './ve.js';
import { dungKhoi3D, NP } from './khoi.js';
import { HOAT } from './hoat.js';
import { moChiTiet, dangMo } from './chi-tiet.js';
const $ = s => document.querySelector(s), kep = (v, a, b) => Math.min(b, Math.max(a, v)), tron = (a, b, t) => a + (b - a) * t, PI = Math.PI, muot = t => t * t * (3 - 2 * t), { sin, cos, sqrt, atan2, hypot } = Math;
const itDong = matchMedia('(prefers-reduced-motion:reduce)'), N = (TRANG.length - 1) / 2, TAI = Array.from({ length: N }, (_, i) => TRANG[i * 2 + 1].muc);                                     // N tờ lật được, tờ cuối dính bìa sau

/* ---------- kích thước cuốn sổ (đơn vị: điểm ảnh gốc) ---------- */
const W = 132, HB = W / 2, WC = 828, HC = 575, DB = 13;                             // bề rộng gáy, nửa gáy, bề rộng bìa, nửa chiều cao, nửa bề dày bìa
const HT = 543, PWT = 795, TT = 9, DAY = 3.3, MONG = .8, BX = 14, CAT = 0, HO = (W - 2 * DB - BX - N * TT) / 2;      // trang: nửa cao, bề rộng, khoảng cách tờ, nửa bề dày tờ, xấp giấy cuối, khe hở khi đóng
const VAI = .121, CAOB = 16, BOV = 10 / 950;                                 // vai sách rộng mấy phần bìa, độ cao hình nổi của bìa, lớp ứng với mặt da, phần mép tranh bỏ đi
const VB = { y0: 5, y1: 1315, x1: 944, r: 34 };                                      // đường bo của bìa, tính bằng điểm ảnh tranh 950 x 1320
const GOC = DB + 3, CONG = .07;                                                     // chân trang cách gáy bao nhiêu, đoạn cong ở chân dài bằng mấy phần trang
const NHT = NH / CB * HT * 2, MAT = 5000, ZM = 2500;
const CHUOT = matchMedia('(pointer:fine)').matches, canh = $('#canh'), k3 = dungKhoi3D(canh, NHE), LOP = NHE ? 4 : 7; let dpr = 1, doc = false, le = { t: 0, b: 0 }, sPh = 1, sDong = 1, sXoe = 1, zMin = 1;
const A3 = {}, trang = [];                                                          // A3: ảnh trên card đồ hoạ; trang[i] = { anh, noi }

/* ---------- trạng thái ---------- */
const lat = Array.from({ length: N + 1 }, () => ({ a: 0, v: 0, d: 0, g: 0, tre: 0 }));   // lat[0] là bìa trước
let k = 0, mat = 'p', keo = null, cc = null, dich = 0, cu = 0, cuD = 0, zm = 1, zd = 1; const TENTRANG = ['Bìa sổ', 'Trang đầu'], chuot = { x: -.3, y: -.4, tx: -.3, ty: -.4 };
TAI.forEach((t, i) => TENTRANG.push(t != null ? MUC[t] : TENTRANG[i + 1]));
const goc = { y: 0, p: 0, vy: 0, vp: 0, giu: 0, q: 0 }, sao = { e: 0, d: 0, auto: true };        // sao: toàn cảnh, dựng sổ xoè mọi trang và xoay 360 độ
const yen = () => lat.every(l => l.a === l.d && !l.v && l.tre <= 0) && !keo, nghieng = () => Math.abs(goc.y) + Math.abs(goc.p), phang = () => !sao.d && sao.e < .02 && !goc.giu && nghieng() < .03;      // goc.giu: người xem đang cầm sổ xoay; q: đã lùi máy ra bao nhiêu để thấy trọn cuốn

function toi(n, m) {
  cuD = 0; ngayLai(); n = kep(n, 0, N + 1); if (sao.d) { gapSao(n); return; }
  const len = n > k; if (n === 0) { if (!k) return; lat[0].d = 0; lat[0].tre = 0; lat.forEach((l, i) => { if (i && l.a !== l.d) { l.a = l.d; l.v = 0; } }); if (itDong.matches) lat.forEach(l => { l.a = l.d = l.g = 0; }); tieng('bia'); k = 0; mat = 'p'; bao(); day(); return; }
  const ds = lat.map((_, i) => i).filter(i => (i < n) !== (i < k) || lat[i].d !== (i < n ? 1 : 0)); if (!len) ds.reverse();
  ds.forEach((i, j) => { lat[i].d = i < n ? 1 : 0; lat[i].tre = itDong.matches ? 0 : j * .13 + (len && k === 0 && i ? .3 : 0); }); if (len && k === 0) lat[0].tre = 0;
  if (n !== k) { tieng(k === 0 ? 'mo' : 'giay'); } k = n; mat = m || (len && k > 1 ? 't' : 'p'); bao(); day();
}
let henGoi = 0, goiCu = ''; const daGoi = new Set();                                 // mỗi câu gợi ý chỉ hiện một lần
function bao() {
  const s = sao.d; $('#truoc').disabled = k === 0; $('#doc').textContent = s ? chuTA('Đang xem toàn cảnh') : `${chuTA(TENTRANG[k])}, ${k} / ${N + 1}`; $('#so-trang').textContent = k ? `${k} / ${N + 1}` : chuTA('bìa'); $('#sau').setAttribute('aria-label', chuTA(k === N + 1 ? 'Hết sổ, gập lại' : 'Lật tiếp')); $('#dong span').textContent = chuTA(k ? 'Đóng sổ' : 'Mở sổ');
  $('#goi-y').textContent = s ? chuTA(CHUOT ? 'kéo để xoay, bấm một trang để mở' : 'kéo để xoay, chạm một trang để mở') : goc.giu ? chuTA(CHUOT ? 'bấm một cái để sổ quay lại ngay ngắn' : 'chạm một cái để sổ quay lại ngay ngắn') : !k ? (CHUOT ? chuTA('bấm để mở, giữ chuột trái để xoay sổ') : chuTA('chạm để mở, nhấn giữ rồi kéo để xoay')) : CHUOT && k === 1 ? chuTA('kéo mép giấy để lật, giữ chuột ở giữa để xoay') : !CHUOT && k === 1 ? chuTA('vuốt ngang để lật, nhấn giữ rồi kéo để xoay') : !CHUOT && k === 3 && doc ? chuTA('chụm hai ngón tay để phóng to chữ') : tamCuon(sPh * zd) > 24 * dpr ? chuTA('cuộn để đọc tiếp, kéo ngang để lật') : doc || !CHUOT ? chuTA('vuốt ngang để lật, chạm vào ảnh để xem') : chuTA('kéo mép giấy để lật, bấm vào ảnh để xem');
  const gy = $('#goi-y'); if (!daGoi.has(gy.textContent) && document.body.classList.contains('xong')) { daGoi.add(gy.textContent); clearTimeout(henGoi); gy.classList.add('hien'); henGoi = setTimeout(() => gy.classList.remove('hien'), 4200); } else if (gy.textContent !== goiCu) gy.classList.remove('hien'); goiCu = gy.textContent;
  $('#lat').setAttribute('aria-pressed', !s); $('#xoe').setAttribute('aria-pressed', !!s); canh.setAttribute('aria-label', `Portfolio ${TEN}: ${chuTA(TENTRANG[k])}`);
}
const ngayLai = () => { if (goc.giu) { goc.giu = 0; vePhang(); } };                 // thả sổ về tư thế ngay ngắn
const doiMat = m => { ngayLai(); mat = m; cuD = 0; bao(); day(); }, tiep = () => doc && k > 1 && mat === 't' ? doiMat('p') : toi(k > N ? 0 : k + 1), lui = () => doc && k > 1 && mat === 'p' ? doiMat('t') : toi(k - 1);
const vePhang = () => { goc.y -= Math.round(goc.y / (2 * PI)) * 2 * PI; goc.vy = goc.vp = 0; };
// xoè thẳng từ mọi tư thế, kể cả lúc sổ đang đóng: bìa mở, trang xoè và sổ xoay trong cùng một nhịp, không lật trang nào trước
function batSao() { keo = null; clearTimeout(hen); const dongKin = !k; if (dongKin) { k = 1; mat = 'p'; } lat[0].d = 1; lat[0].tre = 0; goc.giu = 0; Object.assign(sao, { d: 1, auto: !itDong.matches, dan: 1 }); tieng(dongKin ? 'mo' : 'giay'); bao(); day(); }
function gapSao(n) { const kin = sao.e > .85; k = n; lat.forEach((l, i) => { l.d = i < n ? 1 : 0; l.tre = 0; if (i && kin) { l.a = l.g = l.d; l.v = 0; } }); sao.d = 0; mat = 'p'; vePhang(); tieng('giay'); bao(); day(); }

/* ---------- cuộn dọc: chỉ dùng khi bạn đọc tự bấm phóng to ---------- */
const CAOTRANG = HT * 2 + NHT + 20, tamCuon = t => Math.max(0, CAOTRANG * t - (canh.height - le.t - le.b)), cuonToi = y => { cuD = kep(y, 0, k ? tamCuon(sPh * zd) : 0); day(); };
// chân tờ thứ i nằm ở đâu trên gáy khi sổ mở; giữa phần giấy nhìn thấy của lần mở hiện tại
const chanTo = i => HB - DB - HO - (i >= N ? BX / 2 : BX + (N - 1 - i) * TT + TT / 2), giuaTrang = () => { const p = chanTo(k - 1), t = k > 1 ? chanTo(k - 2) : p; return !doc ? (p + t) / 2 : mat === 'p' ? p + PWT / 2 + 16 : t - PWT / 2 - 16; };

/* ---------- hình khối: mỗi tấm là đường cong x-z ---------- */
let B = {};                                                                          // tư thế khung sổ ở khung hình này
function khungSo() {
  const A = lat[0].a, e = sao.e, t = PI / 2 * muot(kep(A * 1.25, 0, 1)), fi = PI * A + e * .87, be = -e * .87, n = [cos(t), sin(t)], d = [-sin(t), cos(t)];
  B = { A, e, t, fi, be, n, d, Hf: [HB + d[0] * W, d[1] * W], khe: HO * (1 - muot(A)) };
}
// đường cong đi từ gốc theo góc g(u), u từ 0 tới 1, dài w
function cong(x, z, w, g) { const P = new Float32Array(NP * 4), h = w / (NP - 1); for (let i = 0; i < NP; i++) { const a = g(i / (NP - 1)); if (i) { const b = g((i - .5) / (NP - 1)); x += cos(b) * h; z += sin(b) * h; } P[i * 4] = x; P[i * 4 + 1] = z; P[i * 4 + 2] = -sin(a); P[i * 4 + 3] = cos(a); } return P; }
// chân trang phải dựng lên bao nhiêu để mặt trang cao hơn chỗ khâu đúng g: nghịch đảo tích phân sin
const dung = g => { const y = kep(g / (PWT * CONG), -.3, 1.36); let x = y; for (let i = 0; i < 4; i++) x -= (x - x ** 3 / 18 + x ** 5 / 600 - y) / Math.max(.3, 1 - x * x / 6 + x ** 4 / 120); return x; };
function duongTo(i, a) {                                                              // i = N là xấp giấy cuối
  const { be, fi, e, n, d, Hf, khe } = B, duoi = i === N ? BX / 2 : BX + (N - 1 - i) * TT + TT / 2, s = DB + HO + duoi, x = HB + d[0] * s + n[0] * GOC, z = d[1] * s + n[1] * GOC;
  const gP = DB + khe + duoi - ((x - HB) * -sin(be) + z * cos(be)), gT = DB + khe + i * TT + TT / 2 - ((x - Hf[0]) * sin(fi) - (z - Hf[1]) * cos(fi));
  const xo = be + (fi - be) * (.108 + (1 - i / N) * .784), th = tron(tron(be, fi, a), xo, e), k0 = tron(dung(gP), -dung(gT), a) * (1 - e), sn = sin(PI * a) * (1 - e), lo = Math.min(be, th), hi = Math.max(fi, th);
  return cong(x, z, PWT, u => kep(th + k0 * Math.exp(-u / CONG) + sn * 1.5 * (u - .4) * Math.min(1, u * 5), lo, hi));
}
// một khúc của đường cong, từ u0 tới u1
function khucP(P, u0, u1) { const K = new Float32Array(NP * 4); for (let i = 0; i < NP; i++) { const f = (u0 + (u1 - u0) * i / (NP - 1)) * (NP - 1), a = Math.min(NP - 2, Math.floor(f)), t = f - a; for (let j = 0; j < 4; j++) K[i * 4 + j] = tron(P[a * 4 + j], P[a * 4 + 4 + j], t); } return K; }
const phangP = (H, g, w) => cong(H[0], H[1], w, () => g);
// sổ mở thì bìa và trang uốn như sổ da thật: gập ở hai bản lề, phồng nhẹ rồi võng dần về hai mép; nắn luôn pháp tuyến cho ánh sáng ăn theo
const VONG = 150, GAP = .7, GAYMO = 1.35;          // GAYMO: nửa góc cung của gáy khi mở, gần PI/2 là tròn như nửa ống trụ
function uon(P, h) { for (let i = 0; i < NP; i++) { const x = P[i * 4], d = Math.max(0, Math.abs(x) - HB) / WC; P[i * 4 + 1] += h * (GAP * d - (1 + GAP) * d * d); P[i * 4 + 2] -= h * (GAP - 2 * (1 + GAP) * d) / WC * (d ? Math.sign(x) : 0) * P[i * 4 + 3]; } }
function lapVat() {
  khungSo(); const v = [], { A, e, fi, be } = B, da = { kim: .1 }, toiS = e * .9, H0 = [HB, 0];
  // bìa sau, bìa trước, gáy. Gáy cuộn tròn ra ngoài, lên vai sách rồi lõm xuống ở rãnh bản lề
  const mo = 1 - .7 * muot(A) * (1 - e), al = .7 * mo, bt = al * VAI / (VAI + .028), vai = u => u < VAI ? al - (al + bt) * u / VAI : u < VAI + .028 ? -bt * (1 - (u - VAI) / .028) : 0, WB = WC * (1 + al * al / 6 * VAI), cg = tron(PI / 2 - .7, GAYMO, muot(A) * (1 - e));
  const Ps = cong(...H0, WB, u => be - vai(u)), Pt = cong(...B.Hf, WB, u => fi + vai(u)), Pg = cong(...H0, W * cg / sin(cg), u => PI / 2 + B.t + cg * (1 - 2 * u)), LG = W * cg / sin(cg), d0 = PI / 2 + B.t + cg, Pl = cong(-cos(d0) * 14 + H0[0], -sin(d0) * 14, LG + 28, u => PI / 2 + B.t + cg * (1 - 2 * kep((u * (LG + 28) - 14) / LG, 0, 1))), Y = { y0: -HC, y1: HC, day: DB };
  v.push({ ...Y, ...da, P: Ps, mat: 't', anh: A3.trongSau, R: [0, 0, 1, 1] },  { ...Y, P: Ps, mat: A3.vienBia, anh: A3.da, R: [0, 0, 1, 5], koBong: 1, mau: [.66, .62, .6] });
  // với bìa trước, hướng pháp tuyến ngược lại: mặt "t" là mặt ngoài
  v.push( { ...Y, ...da, P: Pt, mat: 's', anh: A3.trongTruoc, R: [1, 0, 0, 1] }, { ...Y, P: Pt, mat: A3.vienBia, anh: A3.da, R: [0, 0, 1, 5], koBong: 1, mau: [.66, .62, .6] });
  v.push( { ...Y, ...da, P: Pl, mat: 's', anh: A3.gayTrong, R: [1, 0, 0, 1] }, { ...Y, P: Pg, mat: A3.vienGay, anh: A3.da, R: [0, 0, 1, 5], koBong: 1, mau: [.66, .62, .6] });
  // mặt ngoài: lưới mịn nhô lên hạ xuống theo bản đồ độ cao. Gáy và hai vai là một tấm da liền, đi từ rãnh bản lề này sang rãnh kia
  const daNoi = (P, mat, anh, noi, w, R, hien, them) => v.push({ ...Y, ...da, P, anh, R, mat: hien ? mat + 'm' : mat, ...(hien && { noi, coNoi: 1, cao: CAOB, nang: CAOB, kich: [w, HC * 2] }), ...them });
  const r0 = VAI + .008, sau = khucP(Ps, r0, 1), truoc = khucP(Pt, r0, 1), La = WB * r0, Lt = La * 2 + LG, lo = e > .02 || nghieng() > .03, hien = A < .97 || lo, Rb = [BOV + r0 * (1 - BOV), 0, 1, 1];
  const Pv = cong(sau[0], sau[1], Lt, u => { const x = u * Lt; return x < La ? be - vai((1 - x / La) * r0) + PI : x < La + LG ? PI / 2 + B.t + cg * (1 - 2 * (x - La) / LG) : fi + vai((x - La - LG) / La * r0); });
  daNoi(sau, 's', A3.lungSau, A3.noiLung, WC, Rb, lo); daNoi(truoc, 't', A3.bia, A3.noiBia, WC, Rb, hien);
  for (const [P, anh, noi, m, c] of [[Ps, A3.lungSau, A3.noiLung, -1, lo], [Pt, A3.bia, A3.noiBia, 1, hien]]) if (c) v.push({ ...Y, P, mat: A3.vienBia, anh, noi, coNoi: 0, nang: m * CAOB, R: [BOV, 0, 1, 1], koBong: 1, mau: [.84, .8, .76] });
  daNoi(Pv, 't', A < .5 && e < .5 ? A3.gayDong : A3.gayNgoai, A3.noiGay, Lt, [0, 0, 1, 1], hien, { y0: -HC + 4.4, y1: HC - 4.4 });
  // các tờ giấy, tờ cuối là một xấp dày. Tờ nào nhấc khỏi xấp thì mỏng đúng như một tờ giấy
  B.to = []; for (let i = 0; i <= N; i++) {
    const a = i < N ? lat[i + 1].a : 0, P = duongTo(i, a), cuoi = i === N, nhac = Math.max(muot(kep(e * 3, 0, 1)), cuoi ? 0 : muot(kep(sin(PI * a) * 2.2, 0, 1))), D = tron(cuoi ? BX / 2 : DAY, MONG, nhac), y = { y0: -HT, y1: HT, day: D, toi: toiS }, f = trang[i * 2], b = trang[i * 2 + 1], vt = NH / CH; B.to.push({ P, D, i });
    const sepT = i ? (lat[i].a - a) : 1, sepS = cuoi ? 0 : a - (i + 1 < N ? lat[i + 2].a : 0), noiT = kep(Math.max(sepT * 5, e * 1.5), 0, 1) * kep(A * 3, 0, 1), noiS = kep(Math.max(sepS * 5, e * 1.5), 0, 1) * kep(A * 3, 0, 1);
    const mT = { ...y, P, mat: 't', anh: f.anh, R: [CAT, vt, 1, 1], noi: f.noi, coNoi: noiT, cao: NOI, kich: [PWT / (1 - CAT), HT * 2 / (1 - vt)] }, mS = b ? { ...y, P, mat: 's', anh: b.anh, R: [1 - CAT, vt, 0, 1], noi: b.noi, coNoi: noiS, cao: NOI, kich: [-PWT / (1 - CAT), HT * 2 / (1 - vt)], koBong: 1 } : { ...y, P, mat: 's', anh: A3.giay, R: [1 - CAT, 0, 0, 1], koBong: 1 };
    if (noi?.b === i * 2) mT.tro = noi.v; if (b && noi?.b === i * 2 + 1) mS.tro = noi.v;
    if (!f.noi || noiT < .01) mT.coNoi = 0; if (b && noiS < .01) mS.coNoi = 0;
    for (const [m, s, c] of [[mT, 1, noiT], [mS, -1, noiS]]) if (m.noi && c > .01) for (let j = LOP; j > 0; j--) { const h = j * NOI / (LOP + .6); v.push({ ...m, off: s * h * c, muc: h, lop: NOI / (LOP + .6), koBong: 1 }); }
    v.push(mT, mS, { ...y, P, mat: A3.vienTo, anh: A3.canhGiay, R: [0, 0, tron(cuoi ? 1 : .6, .1, nhac), 3], koBong: 1, mau: [.86, .78, .64] });
    // hình động: một tấm nhỏ nằm đúng trên khung hình của trang, cong theo giấy
    for (const [q, m, sg, c] of [[i * 2, mT, 1, noiT], [i * 2 + 1, mS, -1, noiS]]) { const h = hoat.get(q); if (h && c > .02) v.push({ P: khucP(P, sg > 0 ? h.v.x0 : 1 - h.v.x1, sg > 0 ? h.v.x1 : 1 - h.v.x0), y0: -HT + h.v.y0 * HT * 2, y1: -HT + h.v.y1 * HT * 2, day: D, mat: sg > 0 ? 't' : 's', anh: h.anh, R: sg > 0 ? [0, 0, 1, 1] : [1, 0, 0, 1], off: sg * (4 * c + .5), toi: toiS * .6, koBong: 1 }); }
    // nhãn nhô lên đầu trang
    if (!cuoi) { v.push({ P, y0: -HT - NHT, y1: -HT + 1, day: .7, mat: 't', anh: f.anh, R: [CAT, 0, 1, vt], toi: toiS }, { P, y0: -HT - NHT, y1: -HT + 1, day: .7, mat: 's', anh: b.anh, R: [1 - CAT, 0, 0, vt], toi: toiS, koBong: 1 }); }
  }
  const h = B.vong = VONG * muot(kep(A, 0, 1)) * (1 - e); if (h > .5) for (const P of new Set(v.map(q => q.P))) uon(P, h);
  return v;
}

/* ---------- máy nhìn ---------- */
let N3 = null;                                                                       // phép nhìn hiện tại, dùng lại khi bấm chuột
function phepNhin() {
  const { A, e } = B, ng = itDong.matches ? 0 : (1 - muot(A)) * (1 - e), gy = goc.y + chuot.x * .17 * ng + .1 * (1 - muot(A)) * (1 - e), gp = goc.p + chuot.y * .1 * ng, cy = cos(gy), sy = sin(gy), cp = cos(gp), sp = sin(gp), R = [cy, 0, sy, -sp * sy, cp, sp * cy, -cp * sy, -sp, cp * cy];   // hàng: x, y, z
  const cx0 = tron(HB + WC / 2 - 18 + (doc ? 4 : 0), 0, muot(A)), c = [tron(cx0 + dich, 0, e), 0, tron(tron(W / 2, 40, A), DB + 40, e)], sp0 = tron(sDong, sPh, muot(A)), zq = tron(zm, Math.min(zm, tron(1, zMin, muot(A))), muot(goc.q)), lui2 = 1 - (Math.abs(sin(gy)) * (.1 + .2 * A) + Math.abs(sin(gp)) * .14) * goc.q * (1 - e), s = tron(sp0, sXoe, muot(e)) * zq * lui2, w = canh.width, h = canh.height, cao = h - le.t - le.b, m = Math.max(0, zq - 1);
  const px = w / 2 - chuot.x * m * w * .5 * (1 - e), py = le.t + cao / 2 + NHT * .5 * s * (1 - e) + (tamCuon(s) / 2 - cu) * muot(A) * (1 - e) * (1 - goc.q) - cao * .03 * e, fx = 2 * s / w, fy = -2 * s / h, ox = 2 * px / w - 1, oy = 1 - 2 * py / h, a = ZM / MAT, b = 1 / ZM;
  const V = i => [R[i], R[3 + i], R[6 + i]], M = new Float32Array(16), dat = (cot, X, Y, Z, w1) => { const cw = w1 - Z / MAT; M[cot * 4] = X * fx + ox * cw; M[cot * 4 + 1] = Y * fy + oy * cw; M[cot * 4 + 2] = (w1 ? a : 0) - b * Z; M[cot * 4 + 3] = cw; };
  for (let i = 0; i < 3; i++) dat(i, ...V(i), 0); dat(3, ...[0, 3, 6].map(r => -(R[r] * c[0] + R[r + 1] * c[1] + R[r + 2] * c[2])), 1);
  const ve = q => [0, 1, 2].map(i => R[i] * q[0] + R[3 + i] * q[1] + R[6 + i] * q[2]);          // từ khung nhìn về toạ độ sổ
  const chuan = q => { const l = hypot(...q); return q.map(x => x / l); }, xq = e, Lv = chuan([tron(-.42, -.2, xq) + chuot.x * .22, tron(-.5, -.42, xq) + chuot.y * .16, tron(.76, .95, xq)]), L = ve(Lv), E = ve([0, 0, MAT]).map((x, i) => x + c[i]);
  const r1 = chuan([L[2], 0, -L[0]].map((x, i) => x + (i === 0 ? 1e-5 : 0))), r2 = [L[1] * r1[2] - L[2] * r1[1], L[2] * r1[0] - L[0] * r1[2], L[0] * r1[1] - L[1] * r1[0]], T = 1360, ML = new Float32Array(16); for (let i = 0; i < 3; i++) { ML[i * 4] = r1[i] / T; ML[i * 4 + 1] = r2[i] / T; ML[i * 4 + 2] = -L[i] / 1700; } const ch = q => -(q[0] * c[0] + q[1] * c[1] + q[2] * c[2]); ML[12] = ch(r1) / T; ML[13] = ch(r2) / T; ML[14] = -ch(L) / 1700; ML[15] = 1;
  return N3 = { M, ML, L, E, nz: Lv[2], c, s, px, py, ve };
}
function veHet(dung) { const v = lapVat(); k3.ve(v, phepNhin(), dung); }

/* ---------- hình động trên giấy: chỉ chạy ở hai trang đang mở, lúc sổ đứng yên ---------- */
const hoat = new Map(), NHIP = 1000 / (NHE ? 24 : 30); let tH = 0;                                // trang số b -> { m, c, anh, t, dung, v }
const dungHoat = b => { const m = TRANG[b].m.find(x => x.k === 'hoat'); if (!m) return; const c = canvasHoat(m), h = { b, m, c, t: HOAT[m.s].tinh, dung: false, v: vungHoat(m) }; veHoat(c, m, h.t, b & 1); h.anh = k3.nap(c); hoat.set(b, h); };
const dangXem = () => k && !goc.giu && !sao.d && sao.e < .02 && !dangMo() && !document.hidden && !itDong.matches ? [(k - 1) * 2, (k - 1) * 2 - 1].map(b => hoat.get(b)).filter(Boolean) : [];
let kHoat = -1; function chayHoat(t) { const ds = dangXem(); if (!ds.length) return 0; if (kHoat !== k) { kHoat = k; ds.forEach(h => { h.t = 0; h.dung = false; h.moi = 1; }); } if (!yen()) return ds.some(h => !h.dung) ? 1 : 0; const q = t - tH; if (q < NHIP - 4) return ds.some(h => !h.dung) ? 1 : 0; tH = t; let co = 0; for (const h of ds) { if (h.dung && !h.moi) continue; if (!h.dung) h.t = (h.t + Math.min(q, 60) / 1000) % HOAT[h.m.s].dai; h.moi = 0; veHoat(h.c, h.m, h.t, h.b & 1, h.dung); k3.nap(h.c, { cu: h.anh }); co = 2; } return co; }
document.addEventListener('visibilitychange', () => day());

/* ---------- vòng vẽ: chỉ chạy khi có thay đổi ---------- */
let raf = 0, tT = 0, moiIn = 0, tran = 2, cham = 16, dem = 0; const day = () => { if (!raf && k3) { tT = performance.now(); raf = requestAnimationFrame(nhip); } };
function nhip(t) {
  raf = requestAnimationFrame(nhip); const tho = t - tT, dt = kep(tho / 1000 || .016, 0, .034); tT = t; let con = false; const nhanh = itDong.matches, tien = r => nhanh ? 1 : 1 - Math.exp(-dt * r);
  lat.forEach((l, i) => {
    if (keo?.i === i) { l.a += (keo.a - l.a) * (1 - Math.exp(-dt * 20)); l.g = l.a; l.v = 0; con = true; return; } if (l.tre > 0) { l.tre -= dt; con = true; return; } if (l.a === l.d && !l.v) return; con = true; if (nhanh) { l.a = l.g = l.d; l.v = 0; return; }
    // mọi tấm đi theo lò xo tắt dần vừa đủ: khởi động êm, dừng êm, không nảy không rung
    const f = i ? 44 : 46, c = 2 * sqrt(f); for (let j = 0; j < 3; j++) { const h = dt / 3; l.g += (l.d - l.g) * (1 - Math.exp(-h * (i ? 16 : 9))); l.v += (-f * (l.a - l.g) - c * l.v) * h; l.a = kep(l.a + l.v * h, 0, 1); } if (Math.abs(l.a - l.d) < .0008 && Math.abs(l.v) < .006) { l.a = l.g = l.d; l.v = 0; if (!i) tieng('cham', 1); }
  });
  if (!k && !lat[0].a && !lat[0].d) lat.forEach((l, i) => { if (i) l.a = l.d = l.g = l.v = l.tre = 0; });       // đã gập kín: mọi trang về chỗ cũ
  for (const [o, n, d, r] of [[sao, 'e', sao.d, 3.4]]) if (o[n] !== d) { o[n] += (d - o[n]) * tien(r); if (Math.abs(d - o[n]) < .0015) o[n] = d; con = true; }
  // góc cầm sổ
  if (sao.d) { const g = cc?.kieu === 'xoay'; if (!g) { const auto = sao.auto; if (sao.dan) { goc.y += (2.75 - goc.y) * tien(2.6); goc.p += (.3 - goc.p) * tien(3); if (Math.abs(2.75 - goc.y) < .25) { sao.dan = 0; goc.vy = .5; } con = true; } else { goc.vy += ((auto ? .42 : 0) - goc.vy) * (1 - Math.exp(-dt * (auto ? 1.5 : 2))); goc.vp *= Math.exp(-dt * 3); goc.y += goc.vy * dt; goc.p = kep(goc.p + goc.vp * dt, -1.35, 1.35); if (auto) goc.p += (.3 - goc.p) * (1 - Math.exp(-dt * 1.4)); if (auto || Math.abs(goc.vy) + Math.abs(goc.vp) > .004) con = true; } } else con = true; }
  else if (goc.giu) { if (cc?.kieu !== 'xoay' && (goc.vy || goc.vp)) { const g = Math.exp(-dt * 2.2); goc.y += goc.vy * dt; goc.p = kep(goc.p + goc.vp * dt, -1.35, 1.35); goc.vy *= g; goc.vp *= g; con = true; if (Math.abs(goc.vy) + Math.abs(goc.vp) < .02) { goc.vy = goc.vp = 0; } } }      // buông tay thì trôi thêm một chút rồi đứng yên đúng góc đó
  else if (goc.y || goc.p) { goc.y *= 1 - tien(6); goc.p *= 1 - tien(6); if (Math.abs(goc.y) + Math.abs(goc.p) < .001) goc.y = goc.p = 0; con = true; }
  if (goc.q !== goc.giu) { goc.q += (goc.giu - goc.q) * tien(6); if (Math.abs(goc.giu - goc.q) < .002) goc.q = goc.giu; con = true; }
  const dl = lat[0].d > .5 && !sao.d && !(goc.giu && doc) ? giuaTrang() * (zMin < .999 ? kep((zd - zMin) / (1 - zMin), 0, 1) : 1) : 0; cuD = kep(cuD, 0, tamCuon(sPh * zd)); for (const [lay, dat2, d] of [[dich, x => dich = x, dl], [cu, x => cu = x, sao.d ? 0 : cuD], [zm, x => zm = x, zd], [chuot.x, x => chuot.x = x, chuot.tx], [chuot.y, x => chuot.y = x, chuot.ty]]) if (lay !== d) { const x = lay + (d - lay) * tien(6); dat2(Math.abs(d - x) < (Math.abs(d) > 9 ? .3 : .003) ? d : x); con = true; }
  // điện thoại yếu: nếu chuyển động liên tục bị chậm thì giảm độ nét một nấc để giữ mượt
  if (NHE && con) { if (tho < 200 && !choIn.length) { cham = tron(cham, tho, .08); if (++dem > 30 && cham > 24 && tran > 1.3) { tran = Math.min(tran, devicePixelRatio) - .35; dem = 0; cham = 16; } } doiNet(tran); }
  else if (dpr < Math.min(devicePixelRatio, 2) && !henNet) henNet = setTimeout(() => { henNet = 0; if (yen() && !cc && !sao.d) { doiNet(2); day(); } }, 200);      // đứng yên thì nét trở lại
  const ho = chayHoat(t); if (A3.bia && (con || ho !== 1)) veHet(!con && !moiIn); moiIn = 0; if (!con && !ho) { cancelAnimationFrame(raf); raf = 0; }
}
let henNet = 0, net = 2; const doiNet = n => { if (n === net) return; net = n; const cuDpr = dpr; doKhung(); cu *= dpr / cuDpr; cuD *= dpr / cuDpr; };
// màn hình đủ ngang: nút nằm dọc bên trái. Còn lại: nút nằm một hàng dưới cùng
function doKhung() {
  const ben = innerWidth / innerHeight > 1.5; document.body.classList.toggle('ben', ben); const p = canh.parentElement; p.style.bottom = 0; const chan = ben ? 0 : Math.round(innerHeight - $('.control-rail').getBoundingClientRect().top + 3); const w = p.clientWidth, h = p.clientHeight; if (!w || !h) return; doc = w / (h - chan) < 1.3; dpr = Math.min(devicePixelRatio, net); canh.width = w * dpr; canh.height = h * dpr;
  // màn hình rộng: dải nút nằm dọc bên trái để sách cao hết màn hình. Mở sách ra là thấy trọn cuốn; khung hẹp thì thấy trọn từng trang, nút thu nhỏ lùi ra thấy cả hai
  le = { t: 5 * dpr, b: (4 + chan) * dpr }; const W0 = canh.width - (ben ? 248 : 8) * dpr, H0 = canh.height - le.t - le.b, cao = HC * 2 + NHT + 8, ca2 = Math.min(W0 / (WC * 2 + W + 20), H0 / cao);
  sPh = doc ? Math.min(W0 / (PWT + 24), H0 / cao) : ca2; sDong = Math.min(W0 / (WC + 100), H0 / (cao + 10)); sXoe = Math.min(W0 / 1900, H0 / 1830); zMin = Math.min(1, ca2 / sPh); phong(zd); bao(); day();
}

/* ---------- mặt giấy ---------- */
let mv, mn, choIn = [];                                                              // choIn: những trang còn chờ in ở nền
// hai mặt của một lần mở xếp chữ chung: in mặt nào trước cũng phải xếp cả cặp, và chỉ in khi hình của cả hai đã về
const capTrang = b => b ? [b - 1 | 1, (b - 1 | 1) + 1] : [0];
function* inTrang(b) {
  const i = b >> 1; mv ||= tao(CW * Q, CH * Q); mn ||= tao(CW * HQ, CH * HQ); const a = capTrang(b)[0]; a ? xepDoi(TRANG[a], TRANG[a + 1]) : xepTrang(TRANG[0]);
  yield* veTrang(mv, TRANG[b], { phai: !!(b & 1), nhan: TAI[i] != null ? [MUC[TAI[i]], TAI[i]] : null }); yield; const anh = k3.nap(mv); yield; veNoi(mn, TRANG[b]); if (trang[b].tam) k3.gl.deleteTexture(trang[b].anh); trang[b] = { anh, noi: k3.nap(mn, { xam: true }) }; yield; dungHoat(b);
}
const khungKe = () => new Promise(x => { requestAnimationFrame(x); setTimeout(x, 300); });
// chỉ in khi sổ đang đứng yên và không có ngón tay nào chạm, để không làm khựng lúc lật
const ranh = () => new Promise(r => { const t = () => yen() && !cc && !ngon.size && (sao.d ? sao.e > .99 : sao.e < .01) ? (window.requestIdleCallback ? requestIdleCallback(() => r(), { timeout: 300 }) : setTimeout(r, 24)) : setTimeout(t, 60); t(); });
async function inNen(tai) {
  let du = false; tai().then(() => du = true); const san = b => du || capTrang(b).flatMap(p => TRANG[p]?.m || []).every(m => !m.s || (m.k === 'hoat' ? kho.to1 && kho['da-' + (m.s === 'chao' ? 'thuky' : m.s)] && (m.s !== 'kurotsuki' || kho.vfx) : kho[m.s]));
  while (choIn.length) { const ds = choIn.filter(b => san(b)).sort((a, b) => Math.abs(a - k * 2 + 1.5) - Math.abs(b - k * 2 + 1.5)); if (!ds.length) { await new Promise(r => setTimeout(r, 60)); continue; } const b = ds[0]; await ranh(); let han = performance.now() + 9; for (const _ of inTrang(b)) if (performance.now() > han) { await ranh(); han = performance.now() + 9; } choIn = choIn.filter(x => x !== b); moiIn = 1; day(); }
  mv = mn = null;
}
let noi = null; const nhac = h => { const m = h?.m; if (noi?.m === m) return; if (!m) noi = null; else { const [w, c] = coHinh(m), x = m.x * TS / CW, y = (m.y * TS + NH) / CH; noi = { b: h.b, m, v: [x - w * TS / CW / 2, y - c * TS / CH / 2, x + w * TS / CW / 2, y + c * TS / CH / 2] }; } day(); };          // món đang trỏ vào thì sáng lên
// email và số điện thoại: luôn copy sẵn, vì máy tính có thể không có app mail hay gọi điện
const nhan = c => { const g = $('#goi-y'); goiCu = g.textContent = c; g.classList.add('hien'); clearTimeout(henGoi); henGoi = setTimeout(() => g.classList.remove('hien'), 3200); };
const lienHe = async m => { const [v, t] = m.chep; try { await navigator.clipboard.writeText(v); nhan(`${chuTA('đã copy')} ${t}: ${v}`); } catch { nhan(v); } if (m.url.startsWith('mailto') || matchMedia('(pointer:coarse)').matches) location.href = m.url; };
const lamGi = m => { if (m.chep) return lienHe(m); if (m.k === 'hoat') { const h = [...hoat.values()].find(x => x.m === m); if (!h) return; h.dung = !h.dung; h.moi = 1; day(); } else if (m.mo) moChiTiet(m.mo, m.tep); else if (m.url) window.open(m.url, '_blank', 'noopener'); else if (m.toi) toi(m.toi, 't'); };

/* ---------- chạm: bắn tia từ mắt vào cuốn sổ ---------- */
function ban(e) {
  const r = canh.getBoundingClientRect(), n = N3, X = ((e.clientX - r.left) * dpr - n.px) / n.s, Y = ((e.clientY - r.top) * dpr - n.py) / n.s, o = n.E, d = n.ve([X, Y, -MAT]); let gan = 1e9, ra = null;
  const xet = (P, D, y0, y1, f) => { for (const s of [1, -1]) for (let i = 0; i < NP - 1; i++) { const j = i * 4, x0 = P[j] + P[j + 2] * D * s, z0 = P[j + 1] + P[j + 3] * D * s, x1 = P[j + 4] + P[j + 6] * D * s, z1 = P[j + 5] + P[j + 7] * D * s, ex = x1 - x0, ez = z1 - z0, m = d[0] * ez - d[2] * ex; if (Math.abs(m) < 1e-6) continue; const t = ((x0 - o[0]) * ez - (z0 - o[2]) * ex) / m, q = Math.abs(ex) > Math.abs(ez) ? (o[0] + t * d[0] - x0) / ex : (o[2] + t * d[2] - z0) / ez; if (t < .2 || t > gan || q < 0 || q > 1) continue; const y = o[1] + t * d[1]; if (y < y0 || y > y1) continue; const h = f(s, (i + q) / (NP - 1), y); if (h) { gan = t; ra = h; } } };
  const uonBia = P => (B.vong > .5 && uon(P, B.vong), P);
  xet(uonBia(phangP([HB, 0], B.be, WC)), DB, -HC, HC, (s, u) => ({ bia: 1, x: HB + 400, u })); xet(uonBia(phangP(B.Hf, B.fi, WC)), DB, -HC, HC, (s, u) => ({ bia: 1, truoc: 1, x: B.A > .5 ? -400 : 400, u }));
  for (const { P, D, i } of B.to) xet(P, D, -HT - NHT, HT, (s, u, y) => { const tu = CAT + u * (1 - CAT), b = i * 2 + (s < 0 ? 1 : 0), u2 = s > 0 ? tu : 1 - tu; if (y < -HT) { const x = tu * CW; return TAI[i] != null && x > viNhan(TAI[i]) && x < viNhan(TAI[i]) + NW ? { nhan: i, to: i } : null; } if (b >= TRANG.length) return { bia: 1, to: i, x: 500, u }; const X2 = u2 * CW / TS, Y2 = (y + HT) / (2 * HT) * CB / TS; return { b, to: i, x: X2, y: Y2, m: trung(b, X2, Y2) }; });
  return ra;
}
const trung = (b, x, y) => TRANG[b].m.findLast(m => { if (!(m.mo || m.url || m.toi != null || (m.k === 'hoat' && !itDong.matches))) return false; const [w, h] = coHinh(m), a = -(m.r || 0) * PI / 180, dx = x - m.x, dy = y - m.y; return Math.abs(dx * cos(a) - dy * sin(a)) < w / 2 && Math.abs(dx * sin(a) + dy * cos(a)) < h / 2; });
const gocKeo = e => { const r = canh.getBoundingClientRect(), x = ((e.clientX - r.left) * dpr - N3.px) / N3.s + N3.c[0]; return Math.acos(kep(cc?.i === 0 ? (x - tron(HB, -HB, lat[0].a)) / WC : x / (PWT + 30), -1, 1)) / PI; };
// toàn cảnh tự xoay chậm; chạm vào thì theo tay, buông ra một lát lại tự xoay tiếp
let hen = 0; const dungXoay = () => { clearTimeout(hen); sao.auto = false; sao.dan = 0; }, henXoay = () => { clearTimeout(hen); hen = setTimeout(() => { if (sao.d && !cc && !itDong.matches) { sao.auto = true; day(); } }, 2600); };
const mepLat = h => !!h && h.nhan == null && (h.b == null ? h.u > .84 : h.b & 1 ? h.x < 120 : h.x > RONG - 120);      // mép giấy và mép bìa là chỗ nắm để lật
// cảm ứng: nhấn giữ một ngón rồi kéo thì xoay sổ, chụm hai ngón thì phóng to thu nhỏ
const ngon = new Map(); let chum = null, henGiu = 0; const cach = () => { const [a, b] = [...ngon.values()]; return hypot(a.x - b.x, a.y - b.y); };
const giuXoay = c => { henGiu = setTimeout(() => { if (cc !== c || c.di || sao.d || sao.e > .02 || goc.giu) return; c.truoc = c.kieu; c.kieu = 'xoay'; c.cuon = false; goc.giu = 1; goc.vy = goc.vp = 0; navigator.vibrate?.(12); bao(); day(); }, 330); };
canh.addEventListener('contextmenu', e => { if (NHE) e.preventDefault(); });
canh.addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch') { if (e.isPrimary) { ngon.clear(); chum = null; if (cc) { cc = null; keo = null; } } canh.setPointerCapture(e.pointerId); ngon.set(e.pointerId, { x: e.clientX, y: e.clientY }); clearTimeout(henGiu); if (ngon.size === 2) { keo = null; cc = null; canh.classList.remove('keo'); const [a, b] = [...ngon.values()], y = kep((a.y + b.y) / 2 / innerHeight, 0, 1); chum = { d: Math.max(30, cach()), z: zd, x: kep((a.x + b.x) / innerWidth - 1, -1, 1), y }; day(); return; } if (ngon.size > 2) return; }
  if (e.button || cc || !N3) return; canh.setPointerCapture(e.pointerId); const c = cc = { x: e.clientX, y: e.clientY, di: false, td: e.timeStamp, t0: e.timeStamp, x0: e.clientX, y0: e.clientY, vx: 0, vy: 0 }; if (sao.d || goc.giu) { c.kieu = 'xoay'; goc.vy = goc.vp = 0; day(); return; } if (!phang()) { c.kieu = 'ngoai'; c.dangVe = true; return; }
  const h = c.h = ban(e); c.mep = mepLat(h); if (!h) c.kieu = 'ngoai'; else if (h.nhan != null) c.kieu = 'nhan'; else if (h.b == null) { c.kieu = 'lat'; c.i = !k ? 0 : h.x > 0 ? k : k - 1; } else { const p = !(h.b & 1); Object.assign(c, { kieu: 'lat', i: p ? k : k - 1 }); }
  if (e.pointerType === 'touch') giuXoay(c);
});
canh.addEventListener('pointermove', e => {
  const c = cc; if (ngon.has(e.pointerId)) { ngon.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (chum) { if (ngon.size > 1) { phong(chum.z * cach() / chum.d); if (zd > 1.01 && chum.z < 1.05) { chuot.tx = chum.x; cuonToi(tamCuon(sPh * zd) * chum.y); } } return; } } if (e.pointerType === 'mouse') { chuot.tx = kep(e.clientX / innerWidth * 2 - 1, -1, 1); chuot.ty = kep(e.clientY / innerHeight * 2 - 1, -1, 1); day(); }
  if (!c) { if (e.pointerType === 'mouse' && N3) { const h = ban(e), tay = h && (h.nhan != null || h.m) && phang(); nhac(h?.m && phang() ? h : null); canh.style.cursor = sao.d ? (h?.b != null ? 'pointer' : 'grab') : phang() && (tay || mepLat(h)) ? 'pointer' : 'grab'; } return; }
  if (!c.di) { if (hypot(e.clientX - c.x, e.clientY - c.y) < (e.pointerType === 'touch' ? 9 : 6)) return; c.di = true; clearTimeout(henGiu);
    if (c.truoc && (e.getCoalescedEvents?.()[0] || e).timeStamp - c.td < 330) { c.kieu = c.truoc; goc.giu = 0; bao(); }      // máy đang bận nên hẹn giờ chạy trước ngón tay: thật ra là vuốt, không phải nhấn giữ
    c.cuon = k > 0 && c.kieu !== 'xoay' && Math.abs(e.clientY - c.y) > Math.abs(e.clientX - c.x) * 1.15 && tamCuon(sPh * zd) > 2; canh.classList.add('keo'); nhac(null); if (c.kieu === 'xoay') dungXoay();
    else if (e.pointerType === 'mouse' && !c.mep && !(c.cuon && zd < 1.01) && !sao.d && sao.e < .02) { c.kieu = 'xoay'; c.cuon = false; if (!goc.giu) { goc.giu = 1; goc.vy = goc.vp = 0; bao(); } } }
  const dt = Math.max(4, e.timeStamp - c.t0), dx = e.clientX - c.x0, dy = e.clientY - c.y0; if (c.cuon && zd < 1.01) { cuonToi(cuD - dy * dpr); cu = cuD; } else if (e.pointerType !== 'mouse' && zd > 1.01 && !sao.d) { c.re = true; chuot.tx = kep(chuot.tx - dx * 2.4 / innerWidth / (zd - 1), -1, 1); cuonToi(cuD - dy * dpr); day(); } else if (c.kieu === 'xoay') { const m = 2.6 * PI / Math.min(innerWidth, 1300); goc.y += dx * m; goc.p = kep(goc.p + dy * m * .8, -1.35, 1.35); c.vx = tron(c.vx, dx * m / dt * 1000, .5); c.vy = tron(c.vy, dy * m * .8 / dt * 1000, .5); day(); }
  else if (c.kieu === 'lat' && c.i >= 0 && c.i <= N && !(doc && k > 1)) { const a = gocKeo(e); keo = { i: c.i, a }; c.va = (a - (c.a0 ?? a)) / dt; c.a0 = a; day(); } c.t0 = e.timeStamp; c.x0 = e.clientX; c.y0 = e.clientY;
});
const tha = e => {
  clearTimeout(henGiu); if (ngon.delete(e.pointerId) && chum) { if (ngon.size < 2) chum = null; return; }
  const c = cc; if (!c) return; cc = null; canh.classList.remove('keo'); if (c.re || c.cuon) return; const kx = e.clientX - c.x, dung = e.timeStamp - c.t0 > 90;
  if (keo) { const { i, a } = keo, k0 = k; keo = null; const cham = doc || e.pointerType === 'touch'; if (cham && kx > 50 && i === k) { day(); lui(); return; } if (cham && !doc && k && kx < -50 && i === k - 1) { day(); tiep(); return; } const mo = cham && Math.abs(kx) > 50 ? kx < 0 : Math.abs(c.va || 0) > .0011 && !dung ? c.va > 0 : a > .5; if (i === 0 && !mo) { if (k) toi(0); else day(); return; } lat[i].d = mo ? 1 : 0; lat[i].g = lat[i].a; if (mo !== i < k) { tieng(i ? 'giay' : 'mo'); } k = mo ? i + 1 : i; if (mo !== i < k0) cuD = 0; mat = mo && k > 1 ? 't' : 'p'; bao(); day(); return; }
  if (c.kieu === 'xoay') { if (c.di) { const m = sao.d ? 1 : .5; goc.vy = dung ? 0 : kep(c.vx, -9, 9) * m; goc.vp = dung ? 0 : kep(c.vy, -5, 5) * m * m; day(); } else if (e.type === 'pointerup') { if (!sao.d) { ngayLai(); bao(); day(); return; } const h = ban(e); if (h?.b != null) gapSao((h.b + 1 >> 1) + 1); } henXoay(); return; }
  if (c.di) { if ((doc || e.pointerType === 'touch') && c.kieu !== 'ngoai' && Math.abs(kx) > 36) kx < 0 ? tiep() : lui(); return; } if (e.type !== 'pointerup') return; if (c.dangVe && !k && !goc.giu) { tiep(); return; } if (c.kieu === 'nhan') { const n = c.h.nhan + 2; toi(k === n ? n - 1 : n, 't'); } else if (c.h?.m && yen()) lamGi(c.h.m); else if (c.kieu === 'lat' && (c.mep || k === 0 || c.h.bia)) c.i >= k ? tiep() : lui();
};
canh.addEventListener('pointerup', tha); canh.addEventListener('pointercancel', tha); canh.addEventListener('pointerleave', () => { if (!cc) nhac(null); });
let gom = 0, khoa = 0, nghi = 0, luc = -1e4; canh.addEventListener('wheel', e => { e.preventDefault(); const t = e.timeStamp, d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (sao.d) { dungXoay(); henXoay(); goc.vy = kep(goc.vy + d * .01, -7, 7); bao(); day(); return; } if (t < khoa) { khoa = Math.min(Math.max(khoa, t + 180), luc + 1400); return; } const het = tamCuon(sPh * zd); if (k && het > 2 && (d > 0 ? cuD < het - 1 : cuD > 1)) { cuonToi(cuD + d * dpr); gom = 0; nghi = t + 300; return; } if (t < nghi) { nghi = t + 160; return; } gom += d;      // cuộn hết trang, ngừng tay rồi cuộn tiếp mới lật
  if (Math.abs(gom) > 50) { gom > 0 ? tiep() : lui(); gom = 0; khoa = t + 520; luc = t; } }, { passive: false });
addEventListener('keydown', e => { if (!document.body.classList.contains('xong') || dangMo()) return; if (e.key === ' ' && e.target === canh && !sao.d) { const h = dangXem()[0]; if (h) { lamGi(h.m); e.preventDefault(); } return; } const x = { ArrowRight: 1, ArrowLeft: -1 }[e.key], y = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (sao.d) { if (x || y) { dungXoay(); henXoay(); if (x) goc.vy = x * 2.6; else goc.vp = y * 1.8; bao(); day(); } else if (e.key === 'Escape') toi(k); else return; } else if (e.key === 'Escape' && goc.giu) thoi(); else if (x) x > 0 ? tiep() : lui(); else if (y && k) cuonToi(cuD + y * 140 * dpr); else return; e.preventDefault(); });

/* ---------- hàng nút ---------- */
$('#truoc').onclick = lui; $('#sau').onclick = tiep; const thoi = () => { if (sao.d) gapSao(k); else if (goc.giu) { ngayLai(); bao(); day(); } }; $('#lat').onclick = thoi;
$('#xoe').onclick = () => { if (sao.d) gapSao(k); else batSao(); };
const phong = v => { zd = kep(v, zMin, 2.2); $('#nho').disabled = zd <= zMin + .001; $('#to').disabled = zd >= 2.2; day(); }; $('#to').onclick = () => phong(zd < 1 ? 1 : zd + .3); $('#nho').onclick = () => phong(zd > 1.01 ? Math.max(1, zd - .3) : zMin); phong(1); $('#thang').onclick = () => { phong(1); ngayLai(); thoi(); };
$('#dong').onclick = () => toi(k ? 0 : 1); document.querySelectorAll('[data-mo]').forEach(b => b.onclick = () => moChiTiet(b.dataset.mo));
document.querySelectorAll('.control-rail button').forEach(b => b.addEventListener('pointerdown', () => tieng('nut')));

// đổi ngôn ngữ thì tải lại, nên nhớ trang đang xem để lật về đúng chỗ
dichTrang(); $('#ngon span').textContent = TA ? 'Tiếng Việt' : 'English'; $('#ngon').dataset.ngan = TA ? 'VI' : 'EN'; $('#ngon').title = TA ? 'Xem bản tiếng Việt' : 'Read in English';
$('#ngon').onclick = () => { try { sessionStorage.setItem('so-trang-dang-xem', k); } catch {} doiNgonNgu(); };

/* ---------- tiếng giấy: tạo tại chỗ, không cần tệp âm thanh ---------- */
let am = null, coTieng = true; try { coTieng = localStorage.getItem('so-dung-tieng') !== 'tat'; } catch {}
const veTieng = () => { $('#tieng').title = chuTA(coTieng ? 'Đang bật tiếng' : 'Đang tắt tiếng'); $('#tieng').setAttribute('aria-pressed', coTieng); }; veTieng();
$('#tieng').onclick = () => { coTieng = !coTieng; try { localStorage.setItem('so-dung-tieng', coTieng ? 'bat' : 'tat'); } catch {} veTieng(); tieng('nut'); };
function tieng(k2, manh) { try { phatTieng(k2, manh); } catch (e) { console.warn('không phát được tiếng', e); } }      // lỗi âm thanh không được làm sổ đứng hình
function phatTieng(k2, manh = 2) {
  if (!coTieng || !navigator.userActivation?.hasBeenActive) return; am ??= new AudioContext(); if (am.state === 'suspended') am.resume();
  const t = am.currentTime, on = (dai, f0, f1, q, to2, len, tre = 0) => { const n = Math.round(am.sampleRate * dai), b = am.createBuffer(1, n, am.sampleRate), d = b.getChannelData(0); let v = 0; for (let i = 0; i < n; i++) { v = v * .4 + (Math.random() * 2 - 1) * .6; d[i] = v * (Math.random() < .06 ? 1.8 : 1); } const s = am.createBufferSource(), l = am.createBiquadFilter(), a = am.createGain(); s.buffer = b; l.type = 'bandpass'; l.Q.value = q; l.frequency.setValueAtTime(f0, t + tre); l.frequency.exponentialRampToValueAtTime(f1, t + tre + dai); a.gain.setValueAtTime(.0001, t + tre); a.gain.exponentialRampToValueAtTime(to2, t + tre + dai * len); a.gain.exponentialRampToValueAtTime(.0001, t + tre + dai); s.connect(l).connect(a).connect(am.destination); s.start(t + tre); };
  const tram = (f, dai, to2, tre = 0) => { const o = am.createOscillator(), a = am.createGain(); o.frequency.setValueAtTime(f, t + tre); o.frequency.exponentialRampToValueAtTime(f * .5, t + tre + dai); a.gain.setValueAtTime(to2, t + tre); a.gain.exponentialRampToValueAtTime(.0001, t + tre + dai); o.connect(a).connect(am.destination); o.start(t + tre); o.stop(t + tre + dai); };
  if (k2 === 'mo') { tram(900, .03, .16); on(.03, 4200, 2600, 3, .2, .1); on(.62, 260, 720, 1.1, .1, .5, .28); return; }                              // bật cúc, da cọ khi nhấc bìa
  if (k2 === 'cham') { const m = Math.min(1, manh / 3.4); tram(92, .2, .42 * m); tram(150, .09, .2 * m); on(.12, 700, 220, .7, .24 * m, .06); return; }                    // bìa chạm bàn
  if (k2 === 'cai') { tram(700, .035, .2); on(.03, 3800, 2400, 3, .2, .1); return; }
  if (k2 === 'giay') { on(.42, 1500, 4200, .7, .16, .35); on(.12, 2600, 900, .8, .12, .1, .46); } else if (k2 === 'bia') { on(.6, 700, 260, 1, .1, .4); } else if (k2 === 'dan') { on(.07, 1800, 700, .9, .16, .1); tram(190, .07, .1); } else { on(.03, 3200, 2000, 2, .07, .1); tram(520, .035, .035); }
}

// tia sáng khi bấm, theo ClickSpark của React Bits (MIT + Commons Clause)
function tia(x, y, n = 8) {
  if (itDong.matches) return; const c = tao(96, 96), w = c.getContext('2d'), t0 = performance.now(), mau = ['#ffe2a0', '#f3b765', '#fff6e0'], ds = Array.from({ length: n }, (_, i) => ({ a: i / n * PI * 2 + (Math.random() - .5) * .4, r: 34 * (1 + (Math.random() - .5) * .3), c: mau[i % 3] })); c.className = 'tia'; c.style.cssText = `left:${x - 48}px;top:${y - 48}px`; document.body.append(c);
  const f = t => { const p = (t - t0) / 460; if (p >= 1) { c.remove(); return; } const e = 1 - (1 - Math.max(0, p)) ** 3; w.clearRect(0, 0, 96, 96); w.lineCap = 'round'; w.lineWidth = 2.2; w.globalAlpha = p < .55 ? 1 : 1 - (p - .55) / .45; for (const s of ds) { const d = 8 + s.r * e, l = 11 * (1 - p) ** 1.6; w.strokeStyle = s.c; w.beginPath(); w.moveTo(48 + Math.cos(s.a) * d, 48 + Math.sin(s.a) * d); w.lineTo(48 + Math.cos(s.a) * Math.min(47, d + l), 48 + Math.sin(s.a) * Math.min(47, d + l)); w.stroke(); } requestAnimationFrame(f); }; requestAnimationFrame(f);
}
document.addEventListener('click', e => { if (!e.target.closest('button') || !e.clientX) return; tia(e.clientX, e.clientY); });


/* ---------- vật liệu: cắt ghép từ ảnh vẽ, rồi đưa lên card đồ hoạ ---------- */
const ve2 = (w, h, f) => { const c = tao(w, h), x = c.getContext('2d'); f(x, c); return c; };
function dungVatLieu() {
  const b = kho.bia, bw = b.width, bh = b.height, da = kho.da;
  const bongVai = c => { const x = c.getContext('2d'), q = x.createLinearGradient(0, 0, 170, 0); x.globalCompositeOperation = 'source-atop'; for (const [u, o] of [[0, .3], [.2, .06], [.36, 0], [.52, .1], [.67, .58], [.72, .5], [.84, .16], [1, 0]]) q.addColorStop(u, `rgba(18,7,2,${o})`); x.fillStyle = q; x.fillRect(0, 0, 170, c.height); x.globalCompositeOperation = 'source-over'; return c; };
  // mép tranh bìa vốn lởm chởm: lấp chỗ khuyết bằng chính màu ở cạnh đó rồi cắt theo một đường bo gọn, viền khối đi đúng theo đường này
  const gon = c => ve2(bw, bh, x => { x.drawImage(c, 0, 0); x.globalCompositeOperation = 'destination-over'; for (const [u, v] of [[7, 0], [-9, 0], [0, 7], [0, -7], [-9, 9], [-9, -9], [0, 14], [0, -14]]) x.drawImage(c, u, v); x.fillStyle = '#36251d'; x.fillRect(0, 0, bw, bh); x.globalCompositeOperation = 'destination-in'; x.beginPath(); x.roundRect(-60, VB.y0, VB.x1 + 60, VB.y1 - VB.y0, VB.r); x.fill(); }), trong = gon(kho.trong); { const x = trong.getContext('2d'), q = x.createLinearGradient(0, 0, 130, 0); q.addColorStop(0, 'rgba(30,15,5,.26)'); q.addColorStop(.4, 'rgba(30,15,5,.09)'); q.addColorStop(1, 'rgba(30,15,5,0)'); x.globalCompositeOperation = 'source-atop'; x.fillStyle = q; x.fillRect(0, 0, 130, bh); }
  A3.bia = k3.nap(bongVai(gon(veBia(TEN)))); A3.lungSau = k3.nap(bongVai(gon(kho.lung))); A3.noiBia = k3.nap(kho['noi-bia'], { xam: true }); A3.noiLung = k3.nap(kho['noi-lung'], { xam: true }); A3.trongSau = k3.nap(trong);
  // mặt trong bìa trước: một nhãn sách dán giữa trang
  A3.trongTruoc = k3.nap(ve2(950, 1320, x => { x.save(); x.translate(950, 0); x.scale(-1, 1); x.drawImage(trong, 0, 0); x.restore(); x.translate(480, 560); x.rotate(-.01); x.shadowColor = 'rgba(50,28,10,.45)'; x.shadowBlur = 12; x.shadowOffsetY = 4; veNhanSach(x, TEN); }));
  // lòng gáy: giấy lót chạy liền từ bìa này qua bìa kia như sách thật, sâu vào trong thì tối dần
  A3.gayTrong = k3.nap(ve2(128, bh, x => { x.drawImage(trong, 140, 0, 20, bh, 0, 0, 64, bh); x.translate(128, 0); x.scale(-1, 1); x.drawImage(trong, 140, 0, 20, bh, 0, 0, 64, bh); x.setTransform(1, 0, 0, 1, 0, 0); const q = x.createLinearGradient(0, 0, 128, 0); for (const [u, o] of [[0, 0], [.14, .1], [.3, .55], [.5, .75], [.7, .55], [.86, .1], [1, 0]]) q.addColorStop(u, `rgba(30,15,5,${o})`); x.globalCompositeOperation = 'source-atop'; x.fillStyle = q; x.fillRect(0, 0, 128, bh); }));
  // gáy da: tranh và độ cao vẽ sẵn (noi-bia.py), ở đây dập thêm tên sách. Sổ đóng thì dập lệch về bìa trước để đứng thẳng vẫn đọc được
  const gayDap = lech => k3.nap(ve2(730, 2300, x => { x.drawImage(kho.gay, 0, 0); x.translate(365 + lech, 1150); x.rotate(PI / 2); x.textAlign = 'center'; x.textBaseline = 'middle'; for (const [t, f, y] of [['Portfolio', '400 96px "Alfa Slab One"', -26], [TEN, '700 50px Bitter', 52]]) { x.font = f; x.fillStyle = 'rgba(20,8,2,.75)'; x.fillText(t, -2, y + 3); x.fillStyle = 'rgba(255,214,150,.35)'; x.fillText(t, 1.5, y - 2); x.fillStyle = '#cf9f4e'; x.fillText(t, 0, y); } })); A3.gayNgoai = gayDap(0); A3.gayDong = gayDap(130);
  A3.noiGay = k3.nap(kho['noi-gay'], { xam: true });
  A3.da = k3.nap(ve2(128, 512, x => { x.drawImage(da, 0, 0, da.width, da.height / 2, 0, 0, 128, 512); }), { lap: true });
  let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; A3.canhGiay = k3.nap(ve2(64, 256, x => { x.fillStyle = '#e9d9b4'; x.fillRect(0, 0, 64, 256); for (let i = 0; i < 64; i += 4) { x.fillStyle = `rgba(${r() < .5 ? '96,70,38' : '255,248,226'},${.2 + r() * .5})`; x.fillRect(i, 0, 1.6 + r(), 256); } for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(110,78,40,${r() * .2})`; x.fillRect(0, r() * 256, 64, 2 + r() * 14); } }), { lap: true });
  A3.giay = k3.nap(ve2(CW, CB, x => { x.translate(CW, 0); x.scale(-1, 1); hinhTo(x, false); x.clip(); x.drawImage(kho.to0, 0, 0, CW, CB); }));
  A3.vienBia = k3.vien(bw, bh, VB); A3.vienGay = k3.vien(W, bh, { y0: VB.y0, y1: VB.y1 }); A3.vienTo = k3.vien(CW, CB, TO);
}

/* ---------- mở màn ---------- */
const hamAm = () => { if (coTieng && !am) try { am = new AudioContext(); } catch {} };      // dựng bộ âm thanh lúc rảnh, để cú bấm đầu tiên không phải chờ
(async () => {
  if (!k3) { document.body.classList.add('xong', 'khong-gl'); $('#goi-y').textContent = chuTA('Trình duyệt này không dựng được cuốn sổ. Mời anh/chị mở các project ở hàng nút phía trên.'); return; }
  canh.addEventListener('webglcontextlost', e => e.preventDefault()); canh.addEventListener('webglcontextrestored', () => location.reload());
  const T = 'Portfolio Đã ở Lệch ụẫ Xin chào anh/chị ĐÃ DUYỆT HÓA ĐƠN'; const tai = ds => Promise.all([...new Set(ds)].filter(x => !kho[x]).map(x => nap(x).catch(() => console.warn('thiếu hình', x))));
  await Promise.all([document.fonts.load('400 40px "Alfa Slab One"', T), document.fonts.load('600 40px Bitter', T), document.fonts.load('700 40px Bitter', T), tai(['bia', 'lung', 'noi-bia', 'noi-lung', 'gay', 'noi-gay', 'trong', 'da', 'to0', 'to1', 'to2', 'to3'])]);
  // bìa hiện trước, in hai lần mở đầu tiên rồi cho mở sổ ngay; các trang sau in dần ở nền
  dungVatLieu(); for (let b = 0; b < TRANG.length; b++) { const c = tao(CW * .4, CH * .4), i = b >> 1; [...veTrang(c, { giay: TRANG[b].giay, m: [] }, { phai: !!(b & 1), nhan: TAI[i] != null ? [MUC[TAI[i]], TAI[i]] : null, q: .4 })]; trang[b] = { anh: k3.nap(c), tam: 1 }; }      // giấy trắng có sẵn nhãn màu, trong lúc chờ in chữ
  khungSo(); new ResizeObserver(doKhung).observe(canh.parentElement); doKhung(); veHet(); document.body.classList.add('thay');
  const DAU = 3, hinhCua = ds => ds.flatMap(t => t.m).filter(m => m.s && m.k !== 'hoat').map(m => m.s);
  await tai(['da-thuky', ...hinhCua(TRANG.slice(0, DAU))]); for (let b = 0; b < DAU; b++) { for (const _ of inTrang(b)); await khungKe(); }
  choIn = TRANG.map((_, b) => b).slice(DAU);
  // vẽ nháp vài tư thế (bị khung thật đè lên ngay) để lần mở đầu không khựng
  for (const [a, e] of [[1, 1], [1, 0]]) { sao.e = e; lat[0].a = a; goc.y = e * 2; k3.ve(lapVat(), phepNhin()); goc.y = 0; sao.e = 0; lat[0].a = 0; veHet(); await khungKe(); } hamAm(); await khungKe(); document.body.classList.add('xong'); bao(); day();
  try { const cu = +sessionStorage.getItem('so-trang-dang-xem'); sessionStorage.removeItem('so-trang-dang-xem'); if (cu) toi(cu); } catch {}
  inNen(() => tai(['da-trainai', 'da-rofa', 'da-projtt', 'da-vanphongai', 'da-kurotsuki', ...hinhCua(TRANG), 'vfx']));
})();
