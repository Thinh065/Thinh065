import { I } from './icons.js';
import { bindMotion } from './vpa.js';
import { nuoiMeo } from './meo.js';
import { U, D, V, clamp, parts, look, cuDong, napPhong, canvasTex, loadTex } from './phong.js';
import { taoMay } from './may.js';
// Văn phòng 3D: hình khối và ánh sáng tính sẵn từ Blender (tools/), ở đây chỉ hiển thị và cho thao tác.
import * as T from 'three';
import { P, ORDER, FACE, EXP } from './data.js';
import { BUOI, TEN, GOC, buoiCua, gioNay, troi } from './gio.js';
import { ART, CODE } from './art.js';
const $ = s => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const box = $('#room'), phone = () => innerWidth < 820;
// máy yếu hoặc điện thoại: ít hạt, ít cây cỏ, ánh sáng nửa cỡ
const nhe = !window.__full && (phone() || (navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4 || !!navigator.connection?.saveData);
let R; try { R = new T.WebGLRenderer({ antialias: true, alpha: true, stencil: true, powerPreference: 'high-performance' }); } catch { R = { domElement: document.createElement('canvas'), info: { render: {} }, setPixelRatio() {}, setSize() {}, render() {}, hong: true }; } // không có WebGL thì vẫn xem được danh sách dự án
R.toneMapping = T.AgXToneMapping; R.toneMappingExposure = 1.12; R.sortObjects = true; box.append(R.domElement);
const scene = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, .08, 170); cam.up.set(0, 0, 1);

// ---------- máy quay
const ROOM = [[-5.6, -5.1, -.2], [5.6, 4.7, 3.2]], HOME = { t: V(0, -.3, .9), az: -47, el: 32, d: 18 }, now = { t: HOME.t.clone(), az: -24, el: 22, d: 24 }, want = { t: HOME.t.clone(), az: -47, el: 32, d: 18 };
let colT = 0, colN = 0, area = [0, 0, 1, 1], ra = 1, place = null, close = false, W = 1, H = 1, dirty = 2, speed = 5;
let corners = [0, 1].flatMap(i => [0, 1].flatMap(j => [0, 1].map(k => V(ROOM[i][0], ROOM[j][1], ROOM[k][2])))).filter(p => !(p.z > 1 && (p.x > 0 && p.y < 0)));
const put = s => { const c = Math.cos(s.el * D); cam.position.set(s.t.x + s.d * c * Math.cos(s.az * D), s.t.y + s.d * c * Math.sin(s.az * D), s.t.z + s.d * Math.sin(s.el * D)); cam.lookAt(s.t); cam.updateMatrixWorld(); };
function fitHome() { HOME.el = sd?.hien ? 28 : HOME.el === 28 ? 32 : HOME.el;  // lùi vừa đủ để thấy trọn căn phòng, canh giữa khung
  const s = { ...HOME, t: V(0, -.3, .9), d: 18 }, v = V();
  for (let i = 0; i < 14; i++) { put(s); let a = [9, 9, -9, -9]; for (const c of corners) { v.copy(c).project(cam); a = [Math.min(a[0], v.x), Math.min(a[1], v.y), Math.max(a[2], v.x), Math.max(a[3], v.y)]; } const [x0, y0, x1, y1] = area, cx = (a[0] + a[2] - x0 - x1) / 2, cy = (a[1] + a[3] - y0 - y1) / 2, h = Math.tan(cam.fov * D / 2) * s.d; s.t.add(V().setFromMatrixColumn(cam.matrixWorld, 0).multiplyScalar(cx * h * cam.aspect)).add(V().setFromMatrixColumn(cam.matrixWorld, 1).multiplyScalar(cy * h)); s.d *= Math.max((a[2] - a[0]) / (x1 - x0), (a[3] - a[1]) / (y1 - y0)); }
  HOME.t.copy(s.t); HOME.d = s.d;
}
const aim = (s, v = 3.2) => { want.t.copy(s.t); want.az = s.az; want.el = s.el; want.d = s.d; speed = v; dirty = 2; };
const spot = id => { const [t, az, el, d] = P[id].at; return { t: V(...t), az, el, d: d * Math.max(1, 1.12 / ra) }; };
const quads = {}; const screenSpot = id => { const q = quads[P[id].screen], n = q.n, h = Math.tan(cam.fov * D / 2); const d = Math.max(q.h / 2 / h, q.w / 2 / h / ra) * 1.2; return { t: q.c.clone().setZ(q.c.z + Math.max(0, d * h - q.h / 2 - .13)), az: Math.atan2(n.y, n.x) / D, el: Math.asin(clamp(n.z, -1, 1)) / D + 1, d }; };

// ---------- chữ và nút
const home = $('#home'), info = $('#info'), nav = $('#list');
document.querySelectorAll('[data-i]').forEach(e => { e.outerHTML = e.className ? `<span class="${e.className}">${I[e.dataset.i]}</span>` : I[e.dataset.i]; });
const TONE = { vanphongai: 'terra-c', thuky: 'blue-c', trainai: 'sage-c', projtt: 'plum-c', kurotsuki: 'amber-c', rofa: 'teal-c' }, dock = $('#dock'), pins = $('#pins'), PIN = {};
const row = (id, p) => `<li><button data-id="${id}" class="${TONE[id]}"><i>${I[id]}</i><span><b>${p.name}</b><small>${p.kind}</small></span><i>${I.next}</i></button></li>`;
nav.innerHTML = row('rofa', { name: `${EXP.name} <em>${EXP.time}</em>`, kind: EXP.kind }) + ORDER.map(id => row(id, P[id])).join('');
const tile = (attr, icon, label, c = '') => `<button class="rb-dock-item ${c}" ${attr} aria-label="${label}">${icon}<span class="rb-dock-tip">${label}</span><span class="rb-dock-dot"></span></button>`, sep = c => `<span class="rb-dock-sep ${c}"></span>`;
dock.innerHTML = tile('data-back', I.home, 'Toàn phòng') + tile('data-tour', I.play, 'Đi một vòng', 'pc') + tile('data-sodo', I.sodo, 'Hiện hoặc ẩn hình dự án') + sep('') + ORDER.map(id => tile(`data-id="${id}"`, I[id], P[id].name, TONE[id])).join('') + sep('pc') + tile('data-cam="left"', I.left, 'Xoay trái', 'pc') + tile('data-cam="right"', I.right, 'Xoay phải', 'pc') + tile('data-cam="out"', I.minus, 'Thu nhỏ', 'pc') + tile('data-cam="in"', I.plus, 'Phóng to', 'pc') + sep('pc') + tile('data-cat', I.cat, 'Gọi mèo pixel', 'pc');
pins.innerHTML = ORDER.map((id, i) => `<div class="${TONE[id]}"><button data-id="${id}" class="pin-badge${i ? '' : ' hub-pin'}"><i class="dot"></i>Bàn 0${i + 1} · ${P[id].desk}${i ? '' : ' <span class="pin-sub">Vào xem →</span>'}</button></div>`).join(''); ORDER.forEach((id, i) => { PIN[id] = pins.children[i]; });
let sd = null; const HINT = [$('#hint').textContent, 'Kéo để xoay phòng, rê vào một hình để xem chi tiết']; let tham = null; const chan = id => { // chỗ mèo đặt chân
  if (phone()) return null; if (sd?.hien && !place) { const v = sd.cho(id); return [v[0], v[1] - (id ? 50 : 0)]; } if (id) { const m = /translate\(([-\d.]+)px, ?([-\d.]+)px/.exec(PIN[id].style.transform); return m && [+m[1], +m[2] - (id === ORDER[0] ? 32 : 28)]; }
  if (innerHeight <= 820) return null; const r = $('#side').getBoundingClientRect(); return [r.right - 76, r.top];
}, mieo = nuoiMeo($('#cat'), chan, id => { tham = id; }); bindMotion();
let tour = 0; const stopTour = () => { if (!tour) return; clearInterval(tour); tour = 0; document.body.classList.remove('tour'); };
const startTour = () => { let i = 0; document.body.classList.add('tour'); go(ORDER[0]); tour = setInterval(() => { if (++i < 5) { go(ORDER[i]); return; } stopTour(); go(null); }, 5200); };
const mark = () => { dock.querySelectorAll('[data-id], [data-back]').forEach(e => e.classList.toggle('on', 'back' in e.dataset ? !place && !exp() : e.dataset.id === (exp() ? 'rofa' : place))); dock.querySelector('[data-sodo]').classList.toggle('on', !!sd?.hien); sd?.ghim(exp() ? 'rofa' : null); };
const exp = () => document.body.classList.contains('exp');
function moRofa(push) { // kinh nghiệm đi làm: mở bảng, căn phòng giữ toàn cảnh
  place = null; close = false; home.hidden = true; info.hidden = false; document.body.dataset.at = ''; document.body.classList.add('exp'); info.classList.remove(...Object.values(TONE)); info.classList.add(TONE.rofa);
  info.innerHTML = `<div class="bar"><button class="btn-subtle" data-back>${I.back}Toàn phòng</button><span class="tag neutral">Kinh nghiệm</span></div><div class="shot"><img src="shots/rofa.webp" alt="Giao diện trang chủ ROFA" width="1280" height="800"></div><div><h2><i>${I.rofa}</i>${EXP.name}</h2><p class="kind">${EXP.kind}, ${EXP.time}</p></div><p class="here">Vị trí: ${EXP.role}</p><p>${EXP.text}</p><div class="chips">${EXP.tech.split(', ').map(t => `<span class="tag neutral">${t}</span>`).join('')}</div><div class="studio-actions"><a class="btn-primary" href="${EXP.go}">${I.screen}Mở web ROFA</a><button class="btn-secondary" data-thu>${I.thu}Xem thư mời</button></div><p class="khoa">${I.lock}${EXP.lock}</p>`; info.scrollTop = 0;
  size(); aim(HOME); mark(); mieo.vao('rofa'); if (push) history.replaceState(null, '', '#rofa');
}
function soDo(mo) { // hiện hoặc ẩn sáu hình dự án quanh căn phòng
  if (mo === sd.hien) return; sd.bat(mo); document.body.classList.toggle('may', mo); $('#home [data-sodo]').lastChild.textContent = mo ? 'Chỉ xem văn phòng' : 'Hiện hình dự án'; hint.hidden = !!place; hint.textContent = HINT[+mo]; dirty = 2; size(); mark(); mieo.vao(exp() ? 'rofa' : place);
}
const bieu = u => u.includes('github.com') ? I.code : I.play; // nút dẫn tới mã nguồn hay tới trang chạy thử
function go(id, push = true) {
  if (id === 'rofa') { moRofa(push); return; } document.body.classList.remove('exp');
  place = id; close = false; home.hidden = !!id; info.hidden = !id; document.body.dataset.at = id || ''; hint.hidden = !!id || !sd?.hien; if (ready) size();
  if (id) { const p = P[id], i = ORDER.indexOf(id); const nx = ORDER[(i + 1) % 5], pv = ORDER[(i + 4) % 5]; info.classList.remove(...Object.values(TONE)); info.classList.add(TONE[id]); info.innerHTML = `<div class="bar"><button class="btn-subtle" data-back>${I.back}Toàn phòng</button><button class="btn-subtle stop" data-tour>${I.stop}Dừng</button><span class="tag neutral">Bàn ${i + 1} / 5</span></div><div class="smooth-meter thin"><i class="terra"></i></div><button class="shot" data-screen aria-label="Lại gần màn hình"><img src="shots/${id}.webp" alt="Giao diện ${p.name}" width="1280" height="800"></button><div><h2><i>${I[id]}</i>${p.name}</h2><p class="kind">${p.kind}</p></div><p>${p.text}</p><p class="here">${p.here}</p><div class="chips">${p.tech.split(', ').map(t => `<span class="tag neutral">${t}</span>`).join('')}</div><div class="studio-actions"><a class="btn-primary" href="${p.go[1]}">${bieu(p.go[1])}${p.go[0]}</a><button class="btn-secondary scr" data-screen>${I.screen}<span>Xem màn hình</span></button>${p.more ? `<a class="btn-secondary" href="${p.more[1]}">${bieu(p.more[1])}${p.more[0]}</a>` : ''}</div><div class="pn"><button class="ghost-trigger" data-id="${pv}">${I.back}${P[pv].name}</button><button class="ghost-trigger" data-id="${nx}">${P[nx].name}${I.next}</button></div>`; info.scrollTop = 0; aim(spot(id)); const b = p.box; focus = [(b[0][0] + b[1][0]) / 2, (b[0][1] + b[1][1]) / 2, Math.hypot(b[1][0] - b[0][0], b[1][1] - b[0][1]) / 2 + .1]; }
  else aim(HOME); mark(); mieo.vao(place); if (push) history.replaceState(null, '', id ? '#' + id : location.pathname + location.search);
}
let focus = [0, 0, 3], hover = null; const hint = $('#hint');
const toScreen = () => { close = !close; const b = info.querySelector('.scr span'); if (b) b.textContent = close ? 'Lùi ra' : 'Xem màn hình'; aim(close ? screenSpot(place) : spot(place), 3.6); };
document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if ('tour' in b.dataset) { tour ? stopTour() : startTour(); return; } if ('buoi' in b.dataset) { doiBuoi(b.dataset.buoi); return; } if ('nut' in b.dataset) return; if ('thu' in b.dataset) { $('#thu').showModal(); return; } if (b.closest('#thu')) { $('#thu').close(); return; } stopTour(); const k = b.dataset.cam; if ('sodo' in b.dataset) { if (place || exp()) { go(null); soDo(true); } else soDo(!sd.hien); return; } if (k) { hint.hidden = true; speed = 6; dirty = 2; if (k === 'in' || k === 'out') zoom(k === 'in' ? .78 : 1.28); else { want.az += k === 'left' ? -18 : 18; limit(); } } else if ('cat' in b.dataset) { if (place || exp()) go(null); hop = clock; } else if (b.dataset.id) go(b.dataset.id); else if ('back' in b.dataset) { if (sd?.hien && dock.contains(b)) soDo(false); go(null); } else if ('screen' in b.dataset) { if (sd?.hien) soDo(false); toScreen(); } });
for (const z of [nav, pins, dock]) { z.addEventListener('pointerover', e => { hover = e.target.closest('button')?.dataset.id || null; sd?.ro(hover); if (hover === 'rofa') hover = null; dirty = 2; }); z.addEventListener('pointerleave', () => { hover = null; sd?.ro(null); dirty = 2; }); }
// sáng, trưa, chiều, tối: mặc định theo giờ trên máy người xem, bấm nút để xem buổi khác
let buoi = '', night = false, dich = GOC; const mau = [], chup = window.__full; try { buoi = sessionStorage.getItem('buoi') || ''; if (!BUOI[buoi]) buoi = ''; } catch {}
const paintMode = () => { const h = document.documentElement, g = gioNay(), nay = buoi || buoiCua(g), gio = `${String(g | 0).padStart(2, '0')}:${String(new Date().getMinutes()).padStart(2, '0')}`; night = chup ? matchMedia('(prefers-color-scheme: dark)').matches : (dich = troi(buoi ? BUOI[buoi][1] : g))[0] >= .5; if (chup) dich = [+night, ...GOC.slice(1)]; $('#gio').textContent = buoi ? 'Theo giờ' : gio; document.querySelectorAll('[data-buoi]').forEach(b => { b.classList.toggle('active', b.dataset.buoi === buoi); b.classList.toggle('nay', !buoi && b.dataset.buoi === nay); b.setAttribute('aria-pressed', b.dataset.buoi === buoi); }); h.dataset.buoi = nay; const m = night ? 'night' : 'day'; if (h.dataset.mode === m) return; h.dataset.mode = m; h.dataset.world = night ? 'claude-dark' : 'folvra'; $('meta[name=theme-color]').content = night ? '#171716' : '#f2ece1'; dispatchEvent(new Event('vp-world-change')); };
const toMau = q => { dich.forEach((v, i) => { mau[i] = q === 1 ? v : mau[i] + (v - mau[i]) * q; }); U.uN.value = mau[0]; TEN.forEach((n, i) => U[n].value.set(mau[i * 3 + 1], mau[i * 3 + 2], mau[i * 3 + 3])); };
const doiBuoi = b => { buoi = b; paintMode(); dirty = 2; try { sessionStorage.setItem('buoi', b); } catch {} }; paintMode(); toMau(1); setInterval(paintMode, 15000);

// ---------- thao tác
const ray = new T.Raycaster(), el = R.domElement, pts = new Map(); let moved = 0, pinch = 0, mid = null, vaz = 0, vel = 0;
const boxes = Object.fromEntries(ORDER.map(id => [id, [P[id].box, P[id].more_box].filter(Boolean).map(b => new T.Box3(V(...b[0]), V(...b[1])))])), CATP = V(1.45, -3.3, .35), catBall = new T.Sphere(CATP, .52);
const cast = e => { const r = el.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); return ray.ray; };
function pick(e) {
  const r = cast(e), v = V(); let best = null, bd = 1e9; if (r.intersectSphere(catBall, v)) { best = 'cat'; bd = v.distanceTo(r.origin); }
  for (const id of ORDER) { for (const b of boxes[id]) if (r.intersectBox(b, v)) { const d = v.distanceTo(r.origin); if (d < bd && !(place === id && best)) { bd = d; best = id; } } const f = P[id].plane; if (f) { const h = ray.intersectObject(f, false)[0]; if (h && h.distance < bd) { bd = h.distance; best = id; } } }
  if (place) { const q = quads[P[place].screen]?.mesh, h = q && ray.intersectObject(q, false)[0]; if (h) return 'screen'; } return best;
}
const limit = () => { const tight = place && !close; want.az = clamp(want.az, tight ? Math.max(-86, P[place].at[1] - 48) : -88, tight ? Math.min(-4, P[place].at[1] + 48) : -2); if (close) return; want.el = clamp(want.el, 7, 84); want.d = clamp(want.d, 1.1, HOME.d * 1.25); want.t.set(clamp(want.t.x, -5.1, 5.1), clamp(want.t.y, -4.6, 4.2), clamp(want.t.z, .1, 2.6)); };
const pan = (dx, dy) => { const h = 2 * Math.tan(cam.fov * D / 2) * now.d / H; want.t.add(V().setFromMatrixColumn(cam.matrixWorld, 0).multiplyScalar(-dx * h)).add(V().setFromMatrixColumn(cam.matrixWorld, 1).multiplyScalar(dy * h)); };
const zoom = (k, e) => { const d0 = want.d; want.d = clamp(want.d * k, 1.1, HOME.d * 1.25); const q = 1 - want.d / d0; if (e && q > 0) { const r = cast(e), v = V(); if (r.intersectPlane(new T.Plane(V(0, 0, 1), -.8), v)) want.t.lerp(v, clamp(q, 0, 1)); } else if (q < 0 && !place) want.t.lerp(HOME.t, clamp(-q * .9, 0, 1)); if (close) { close = false; const b = info.querySelector('.scr span'); if (b) b.textContent = 'Xem màn hình'; } limit(); dirty = 2; };
el.addEventListener('pointerdown', e => { stopTour(); el.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) moved = 0; pinch = 0; el.classList.add('grab'); speed = 14; });
el.addEventListener('pointermove', e => {
  const p = pts.get(e.pointerId); if (!p) { const h = pick(e); el.style.cursor = h ? 'pointer' : 'grab'; const n = ORDER.includes(h) && h !== place ? h : null; if (n !== hover) { hover = n; dirty = 2; } return; }
  const dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.abs(dx) + Math.abs(dy); p[0] = e.clientX; p[1] = e.clientY; if (moved > 6) hint.hidden = true;
  if (pts.size === 1) { if (e.buttons & 2 || e.shiftKey) pan(dx, dy); else if (!close) { want.az -= dx * .26; want.el += dy * .2; } }
  else { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (pinch) { zoom(pinch / d, { clientX: m[0], clientY: m[1] }); pan(m[0] - mid[0], m[1] - mid[1]); } pinch = d; mid = m; }
  limit(); dirty = 2;
});
const up = e => { if (!pts.delete(e.pointerId)) return; pinch = 0; if (pts.size) return; el.classList.remove('grab'); if (moved > 6 || e.type === 'pointercancel') return; const h = pick(e); if (h === 'cat') hop = clock; else if (h === 'screen') toScreen(); else if (h && h !== place) go(h); dirty = 2; };
el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', () => { if (hover) { hover = null; dirty = 2; } }); el.addEventListener('contextmenu', e => e.preventDefault());
el.addEventListener('wheel', e => { e.preventDefault(); hint.hidden = true; speed = 9; zoom(Math.exp(clamp(e.deltaY * (e.deltaMode ? 30 : 1), -160, 160) * .0016), e); }, { passive: false });
addEventListener('keydown', e => { if ($('#thu').open) return; if (e.key === 'Escape') { if (close) toScreen(); else if (place || exp()) go(null); return; } if (e.target.closest?.('a,button') && !e.key.startsWith('Arrow')) return; const k = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key]; speed = 7; if (k) { want.az += k[0]; want.el += k[1]; limit(); dirty = 2; e.preventDefault(); } else if (e.key === '+' || e.key === '=') zoom(.85); else if (e.key === '-') zoom(1.18); });
function size() { W = box.clientWidth; H = box.clientHeight; R.setPixelRatio(Math.min(devicePixelRatio, ratio)); R.setSize(W, H); cam.aspect = W / H; const rong = !!sd?.hien && !place && !exp(); document.body.classList.toggle('rong', rong); const col = colT = phone() || window.__full || rong ? 0 : $('#side').offsetWidth + 20, top = phone() ? 0 : 60; ra = (W - col) / (H - top); if (col) cam.setViewOffset(W, H, -col / 2, -top / 2, W, H); else cam.clearViewOffset(); const px = x => x / W * 2 - 1, py = y => 1 - y / H * 2; area = window.__full ? window.__full.area || [-.95, -.88, .95, .985] : phone() ? [-.94, -.66, .94, .9] : [px(col + 8), py(H - 106), px(W - 20), py(60)]; if (sd?.hien && !window.__full) { const v = sd.sap(W, H, phone() ? [6, 58, W - 6, H - 78] : [col + 34, 64, W - 34, H - 104]); area = [px(v[0]), py(v[3]), px(v[2]), py(v[1])]; } cam.updateProjectionMatrix(); fitHome(); aim(place ? (close ? screenSpot(place) : spot(place)) : HOME, 8); }
let thru = 0, ratio = window.__full ? 3 : nhe ? 1.5 : 2, clock = 0, hop = -9; new ResizeObserver(() => ready && size()).observe(box); let ready = false;

// ---------- cử động
const nhin = id => !close && !!(place || tham) && P[place || tham].people.includes(id), act = (t, dt) => cuDong(t, dt, cam, nhin, hop);
// ---------- tải và chạy
const step = $('#load'); async function start() {
  if (R.hong) throw Error('WebGL'); await Promise.race([document.fonts?.load?.('800 40px "Be Vietnam Pro"', 'Trợ lý').catch(() => {}), new Promise(r => setTimeout(r, 1800))]); const shots = ['thuky', 'trainai', 'projtt', 'vanphongai', 'kurotsuki'];
  const pic = {}, tranh = Promise.all(shots.map(async n => { pic[n] = await loadTex(`shots/${n}.webp`, true); })); await tranh;
  const { quads: q, san, game, gt } = await napPhong({ R, scene, nhe, tell: k => { step.textContent = `Đang mở cửa văn phòng ${Math.round(k * 100)}%`; }, man: n => pic[n] || (n === 'code2' ? pic.vanphongai : canvasTex((CODE[n] || ART[n])())), chu: Object.fromEntries(ORDER.map(id => [id, P[id].short || P[id].name])), cho: Object.fromEntries(ORDER.map(id => [id, P[id].floor])) });
  Object.assign(quads, q); for (const id of ORDER) P[id].plane = san[id]; window.__game = game; window.__gt = gt;
  sd = taoMay({ scene, cam, R, hop: $('#may'), tone: TONE, nhe, calm, U }); ready = true; const first = location.hash.slice(1); if (first === 'van-phong') size(); else soDo(true); act(0, 1); await R.compileAsync(scene, cam).catch(() => {}); R.render(scene, cam); if (calm) Object.assign(now, { ...HOME, t: HOME.t.clone() }); if (P[first] || first === 'rofa') go(first, false); document.body.classList.add('ready');
  let cham = performance.now(), khuat = false; for (const e of ['pointermove', 'pointerdown', 'wheel', 'keydown', 'touchmove']) addEventListener(e, () => { cham = performance.now(); }, { passive: true }); new IntersectionObserver(e => { khuat = !e[0].isIntersecting; }).observe(box); // cuộn khuất hoặc để yên thì vẽ ít lại cho đỡ tốn pin
  const pv3 = V(); let last = performance.now(), slow = 0, cnt = 0, acc = 0; const stat = window.__stat = { fps: 0, calls: 0 };
  const frame = ms => {
    if (window.__dung) return; requestAnimationFrame(frame); const nghi = ms - cham > 15000 && !tour && !(sd.k > 0 && sd.k < 1); if (khuat || ms - last < (nghi ? 30 : 11.5)) return; const raw = (ms - last) / 1000; last = ms; if (raw <= 0) return; const dt = Math.min(.05, raw); clock += dt; acc += raw; if (++cnt === 60) { stat.fps = Math.round(60 / acc); stat.calls = R.info.render.calls; if (!nghi && acc / 60 > .021 && ++slow > 1) { slow = 0; if (ratio > .75) { ratio = Math.max(.75, Math.min(devicePixelRatio, ratio) - .3); R.setPixelRatio(ratio); } else sd.giam(); } cnt = acc = 0; }
    const q0 = 1 - Math.exp(-dt * 4.5), k = 1 - Math.exp(-dt * speed); now.t.lerp(want.t, k); now.az += (want.az - now.az) * k; now.el += (want.el - now.el) * k; now.d *= Math.exp(Math.log(want.d / now.d) * k); thru += ((close ? 1 : 0) - thru) * (1 - Math.exp(-dt * (close ? 5 : 9))); cam.near = Math.max(.08, .08 + (now.d - .22) * thru); cam.updateProjectionMatrix(); if (Math.abs(colT - colN) > .4) colN += (colT - colN) * q0; else colN = colT; if (colN > 0) cam.setViewOffset(W, H, -colN / 2, -30, W, H); else cam.clearViewOffset(); put(now); // lại gần màn hình thì nhìn xuyên qua người đang ngồi
    const q = 1 - Math.exp(-dt * 5); toMau(1 - Math.exp(-dt * 2.6)); const f = U.uF.value; f.w += ((place && !close ? 1 : 0) - f.w) * q; if (place) f.set(f.x + (focus[0] - f.x) * q, f.y + (focus[1] - f.y) * q, f.z + (focus[2] - f.z) * q, f.w);
    for (const id of ORDER) { const u = P[id].plane.material.uniforms.on; u.value += ((hover === id || tham === id || sd.re === id ? 1 : 0) - u.value) * q; }
    if (!phone() && !place && !sd.hien) for (const id of ORDER) { const e = PIN[id], v = pv3.set(...P[id].pin).project(cam); e.style.transform = `translate(${((v.x + 1) / 2 * W).toFixed(1)}px,${((1 - v.y) / 2 * H).toFixed(1)}px)`; e.classList.toggle('on', hover === id || tham === id); } mieo.buoc(dt, hover);
    sd.buoc(clock, dt, U.uN.value, !!place); const mu = sd.k * .12; U.uMu.value += (mu - U.uMu.value) * q;
    if (!calm) U.uT.value = clock; if (!calm || dirty > 0) act(clock, dt); if (game.draw(clock)) gt.needsUpdate = true; R.render(scene, cam); dirty--;
  }; requestAnimationFrame(frame);
}
window.__chieu = p => { const v = V(...p).project(cam); return [(v.x + 1) / 2, (1 - v.y) / 2]; };
window.__shot = id => { soDo(false); sd.buoc(9, 9, U.uN.value, true); const C = { thuky: [[-4.6, 2.5, -.02], [-1.83, 4.8, 2.72]], projtt: [[2.35, 2.5, -.02], [5.2, 4.8, 2.72]], trainai: [[-5.7, -.2, -.02], [-3.85, 3.05, 2.72]], kurotsuki: [[-5.7, -4.85, -.02], [-3.2, -1.8, 2.72]], vanphongai: [[-1.75, -2.42, -.02], [2.82, 2.72, 2.75]] }[id]; U.uA.value.set(...C[0]); U.uB.value.set(...C[1]); parts.shadow.visible = parts.vuon.visible = false; ORDER.forEach(i => P[i].plane.visible = false); corners = [0, 1].flatMap(i => [0, 1].flatMap(j => [0, 1].map(k => V(C[i][0], C[j][1], C[k][2])))).filter(p => id === 'vanphongai' ? p.z < 1 : !(p.z > 1 && p.x === C[1][0] && p.y === C[0][1])); HOME.el = 26; fitHome(); aim(HOME, 60); }; // ảnh góc bàn cho README
window.__tham = (id, w, t = 3) => { // khung hình cho README: người ở bàn id ngẩng lên nhìn, tên trên sàn sáng dần
  window.__dung = true; const mix = {}; tham = null; act(3, 99); for (const k in look) mix[k] = { ...look[k] }; tham = id; act(3, 99); for (const k in look) for (const c of 'yn') look[k][c] = mix[k][c] + (look[k][c] - mix[k][c]) * w; if (!w) tham = null; act(3, 0);
  for (const i of ORDER) P[i].plane.material.uniforms.on.value = i === id ? w : 0; if (window.__game.draw(t)) window.__gt.needsUpdate = true; R.render(scene, cam); return R.domElement.toDataURL('image/png');
};
// đường mèo đi: [x, y, giây dừng, việc, hướng nhìn]
const LO = [[-1.35, -2.95, 2.4, 'vay', -50], [-2.5, -2.3], [-2.75, -.6], [-2.6, .9, 2.2, 'ngo', -20], [-1.9, 2.3], [-.5, 3.05], [1.4, 3.05], [2.35, 2.2], [3.15, 1.55, 2.4, 'nhay', -52], [3.55, .2], [3.35, -1.3], [2.3, -2.75], [1.42, -3.32, 3.0, 'ngoi', -47], [.2, -3.5]], O_MEO = [1.42, -3.32];
let meoDi = null; window.__phim = (t, dt, gio, vong, ca, az = 0, el = 0, tren) => { // quay phim cho README: cả phòng cử động theo giây t, trời theo giờ, mèo đi hết một vòng trong ca giây
  window.__dung = true; meoDi ||= sd.thaMeo(LO, O_MEO); for (const n of ['cat_body', 'cat_head', 'cat_tail']) parts[n].visible = false; dich = troi(gio); toMau(1); U.uT.value = t; meoDi.buoc(vong, ca); cuDong(t, dt, { position: meoDi.vt }, id => Math.hypot(parts[id + '_head'].userData.pivot.x - meoDi.vt.x, parts[id + '_head'].userData.pivot.y - meoDi.vt.y) < 1.75);
  put(tren ? { t: V(0, -.3, 0), az: -90, el: 89.9, d: 19 } : { ...HOME, az: HOME.az + az, el: HOME.el + el }); if (window.__game.draw(t)) window.__gt.needsUpdate = true; sd.buoc(t, dt, U.uN.value, false); R.render(scene, cam); return { nhan: Object.fromEntries(Object.keys(sd.noi).map(id => { const q = sd.noi[id], [x, y] = __chieu(q.c), r = q.r / Math.tan(cam.fov * D / 2) / V(...q.c).distanceTo(cam.position) / 2 * H; return [id, [x * W, y * H, r, y * H - r * 1.04]]; })), toi: U.uN.value, dai: meoDi.dai };
};
let meoVuon = {}; window.__vuon = (t, gio, c, lo = null, vong = 0, ca = 12) => { // quay một góc vườn (không có căn phòng) cho phần nền README; c: máy quay, lo: đường mèo đi dạo
  window.__dung = true; dich = troi(gio); toMau(1); U.uT.value = t; U.uMu.value = 0; const k = JSON.stringify(lo), m = lo && (meoVuon[k] ||= sd.thaMeo(lo, null, -.25)); m?.buoc(vong, ca); put({ t: V(...c.t), az: c.az, el: c.el, d: c.d }); sd.buoc(t, .05, U.uN.value, false);
  const g0 = sd.g; for (const o of scene.children) o.visible = o === parts.vuon || o === g0; for (const o of g0.children) if (!o.isLight && o !== nang0) o.visible = !!m && o === m.g; R.render(scene, cam);
}; const nang0 = null;
window.__meo = () => [meoDi.vt.x, meoDi.vt.y]; window.__go = go; window.__sd = () => sd; window.__sodo = soDo; window.__view = () => ({ az: now.az, el: now.el, d: now.d, t: now.t.toArray(), place, close, hop: clock - hop < 1.2 }); window.__at = (id, w) => { const v = id === 'cat' ? CATP.clone() : id === 'screen' ? quads[P[place].screen].c.clone() : w === 'floor' ? V(...P[id].floor[0], .02) : id === 'vanphongai' ? V(.75, -.55, .75) : V(...P[id].at[0]); v.project(cam); const r = el.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; };  start().catch(e => { console.error(e); document.body.classList.add('tinh'); step.textContent = 'Máy này không mở được cảnh 3D nên đang xem ảnh chụp. Danh sách dự án vẫn bấm được.'; });
