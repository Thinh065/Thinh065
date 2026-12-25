// Sáu dự án thành sáu mô hình 3D đặt ngay trong phòng: nhãn, bảng chi tiết và phần bấm chọn.
import * as T from 'three';
import { P, EXP, DIEM } from './data.js';
import { I } from './icons.js';
import { taoMoHinh } from './mohinh.js';
export const COT = [['thuky', 'trainai', 'kurotsuki'], ['vanphongai', 'projtt', 'rofa']], DA = COT.flat();
const V = (...a) => new T.Vector3(...a), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
// g: chỗ đặt chân, c: tâm mô hình (để đặt nhãn và vùng bấm), s: cỡ, q: hướng mặt; tuong: đứng trên đỉnh tường, ngay phía trên bàn của dự án
const CHO = { thuky: { g: [-2.85, 4.70, 3.23], s: 1.12, tuong: 1, q: -58 }, trainai: { g: [-5.60, 1.70, 3.23], s: 1.15, tuong: 1, q: -36 }, kurotsuki: { g: [-5.60, -3.20, 3.23], s: 1.08, tuong: 1, q: -36 }, vanphongai: { g: [.84, -.62, .77], s: .76 }, projtt: { g: [3.55, 4.70, 3.23], s: 1.15, tuong: 1, q: -58 }, rofa: { g: [3.34, -3.42, .45], s: .88 } };
for (const id in CHO) { const o = CHO[id], h = { vanphongai: 1.36, thuky: 1.55, trainai: 1.3, projtt: 1.5, kurotsuki: 1.7, rofa: 1.25 }[id] * o.s; o.c = [o.g[0], o.g[1], o.g[2] + h / 2]; o.r = h / 2; }

export function taoMay({ scene, cam, R, hop: h0, tone, nhe, calm, U }) {
  const mh = taoMoHinh({ scene, R, U, CHO, DA, nhe }), K = DA.map(() => 0), Hv = DA.map(() => 0);

  // nhãn gắn trên đầu từng hình; phần chi tiết hiện ở góc trái dưới
  const chung = {}; for (const id of DA) for (const t of (P[id] || EXP).tech.split(', ')) (chung[t] ||= []).push(id);
  h0.innerHTML = `<div class="mh-toi"><b>Trần Nhật Thịnh</b><span>Ứng dụng AI và fullstack web</span><button class="di" data-tour>${I.play}Đi một vòng văn phòng</button></div>` + DA.map(id => { const d = P[id] || EXP; return `<div class="mh ${tone[id]}" data-may="${id}"><button class="mh-hinh" data-id="${id}" tabindex="-1" aria-hidden="true"></button><button class="mh-ten" data-id="${id}"><b>${d.name}</b><small>${d.ngan || d.kind}</small></button><div class="mh-them"><b>${d.name}</b><em>${d.kind}${id === 'rofa' ? ', ' + EXP.time : ''}</em><ul>${DIEM[id].map(t => `<li>${t}</li>`).join('')}</ul><p>${d.tech.split(', ').map(t => chung[t].length > 1 ? `<button data-chung="${t}" aria-label="${t}, dùng chung trong ${chung[t].map(x => (P[x] || EXP).name).join(', ')}">${chung[t].map(x => `<u class="${tone[x]}"></u>`).join('')}${t}</button>` : `<span>${t}</span>`).join('')}</p></div></div>`; }).join('');
  const the = Object.fromEntries(DA.map((id, i) => [id, { c: i, el: h0.querySelectorAll('.mh')[i], o: h0.querySelectorAll('.mh-hinh')[i], ten: h0.querySelectorAll('.mh-ten')[i], x: 0, y: 0, d: 100 }])), toi = h0.querySelector('.mh-toi'); let W = 1, H = 1, bat = false, k = 0, o = null, re = null, ghim = null, loc = null, cho0 = 0;
  const doi = () => { const s = loc ? chung[loc] : re || ghim ? [re || ghim] : null; h0.classList.toggle('loc', !!s); for (const id of DA) { the[id].el.classList.toggle('sang', !!s?.includes(id)); the[id].el.classList.toggle('ra', loc ? o === id : re === id); } h0.querySelectorAll('[data-chung]').forEach(b => b.classList.toggle('on', b.dataset.chung === loc)); };
  const nhan = e => { const b = e.target.closest?.('[data-may]'), t = e.target.closest?.('[data-chung]'); if (!b) return; clearTimeout(cho0); loc = t?.dataset.chung || null; re = o = b.dataset.may; doi(); }, roi = ms => { clearTimeout(cho0); cho0 = setTimeout(() => { re = loc = null; doi(); }, ms); }; // chờ một nhịp để kịp đưa chuột tới phần chi tiết
  h0.addEventListener('pointerover', nhan); h0.addEventListener('pointerout', e => { if (!e.relatedTarget?.closest?.('#may [data-may]')) roi(e.target.closest('.mh-them') ? 250 : 1400); }); h0.addEventListener('focusin', nhan); h0.addEventListener('focusout', () => roi(200));
  const v = V();
  return {
    get hien() { return bat; }, g: mh.g, thaMeo: (...a) => mh.thaMeo(...a), get k() { return k; }, get re() { return re; }, chung,
    // vung: phần màn hình trống [x0, y0, x1, y1]; trả về khoảng dành cho căn phòng, chừa chỗ cho hình nổi trên đỉnh tường
    sap(w, h, [x0, y0, x1, y1]) { W = w; H = h; const nho = x1 - x0 < 640; h0.classList.toggle('nho', nho); h0.classList.toggle('gon', !nho && (h < 760 || w < 1280)); return [x0, y0 + (y1 - y0) * (nho ? .17 : .165), x1, y1]; },
    bat(on) { bat = on; h0.hidden = false; }, ghim(id) { ghim = id; doi(); }, ro(id) { clearTimeout(cho0); re = o = id; loc = null; doi(); }, tam: id => the[id],
    giam() { if (!R.shadowMap.autoUpdate) return false; R.shadowMap.autoUpdate = false; return true; },
    noi: CHO,
    cho(id) { const t = the[id]; if (id === 'rofa') return [t.x, t.ny + 50]; if (!t || !['kurotsuki', 'trainai', 'projtt'].includes(id)) return [toi.offsetLeft + 52, toi.offsetTop + toi.offsetHeight + 104 + (id ? 50 : 0)]; return [t.x + (id === 'kurotsuki' ? 28 : 0), t.ny]; },
    // an: đang đứng ở một bàn thì các mô hình thu lại cho thoáng
    buoc(t, dt, dem, an) {
      const dich = bat && !an ? 1 : 0; k = calm ? dich : clamp(k + Math.sign(dich - k) * dt / (dich ? 1.6 : .5), 0, 1); h0.classList.toggle('mo', k > .55 && !!dich);
      const sang = loc ? chung[loc] : re || ghim ? [re || ghim] : null, q = 1 - Math.exp(-dt * 7);
      DA.forEach((id, c) => { K[c] = calm ? k : clamp(k * 1.6 - c * .12, 0, 1); Hv[c] += ((sang ? (sang.includes(id) ? 1 : -1) : 0) - Hv[c]) * q; }); mh.buoc(t, K, Hv, dem, calm); const px = H / (2 * Math.tan(cam.fov * Math.PI / 360));
      if (dich) for (const id of DA) { const s = the[id], z = CHO[id], c = v.set(...z.c), d = c.distanceTo(cam.position), r = z.r * px / d; c.project(cam); const x = (c.x + 1) / 2 * W, y = (1 - c.y) / 2 * H, ny = y - r * 1.08; if (Math.abs(x - s.x) + Math.abs(y - s.y) + Math.abs(r - s.r) < .15) continue; Object.assign(s, { x, y, r, ny }); s.ten.style.transform = id === 'rofa' && !h0.classList.contains('nho') ? `translate(${(x + r * 1.15).toFixed(1)}px,${y.toFixed(1)}px) translate(0,-50%)` : `translate(${x.toFixed(1)}px,${ny.toFixed(1)}px) translate(-50%,-100%)`; s.o.style.transform = `translate(${(x - r).toFixed(1)}px,${(y - r).toFixed(1)}px)`; s.o.style.width = s.o.style.height = (r * 2).toFixed(1) + 'px'; }
    },
  };
}
