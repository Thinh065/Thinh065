// Văn phòng 3D: hình khối và ánh sáng tính sẵn từ Blender (tools/), ở đây chỉ hiển thị và cho thao tác.
import * as T from 'three';
import { P, ORDER, FACE } from './data.js';
import { ART, CODE, view, word, arcade } from './art.js';
const $ = s => document.querySelector(s), D = Math.PI / 180, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), V = (...a) => new T.Vector3(...a), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const box = $('#room'), phone = () => innerWidth < 820, U = { uDay: { value: null }, uDark: { value: null }, uN: { value: 0 }, uA: { value: V(-99, -99, -99) }, uB: { value: V(99, 99, 99) }, uF: { value: new T.Vector4(0, 0, 0, 0) }, uGrain: { value: null }, uT: { value: 0 } };
const R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); R.toneMapping = T.AgXToneMapping; R.toneMappingExposure = 1.12; R.sortObjects = true; box.append(R.domElement);
const scene = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, .08, 90); cam.up.set(0, 0, 1);
const EN = `uniform float uN; uniform vec3 uA, uB; uniform vec4 uF; void cut(vec3 p){ if (any(lessThan(p, uA)) || any(greaterThan(p, uB))) discard; } float dimAt(vec2 p){ return mix(1., .42, uF.w * smoothstep(uF.z, uF.z + 1.7, distance(p, uF.xy))); }`;
const vs = `in vec4 pf; in vec4 nm; in vec4 cl; in vec2 lm; in vec2 gr; uniform vec3 lo; uniform float span; out vec3 vP, vN, vC; out vec2 vL, vG; flat out int vM;
void main(){ vec4 w = modelMatrix * vec4(lo + pf.xyz * span, 1.); vP = w.xyz; vN = mat3(modelMatrix) * nm.xyz; vC = pow(cl.rgb, vec3(2.2)); vM = int(cl.a * 255. + .5); vL = lm; vG = gr / 1024.; gl_Position = projectionMatrix * viewMatrix * w; }`;
const fs = `precision highp float; in vec3 vP, vN, vC; in vec2 vL, vG; flat in int vM; uniform sampler2D uDay, uDark, uGrain; ${EN}
vec3 env(vec3 r, float gloss){ float up = smoothstep(-.25, .55, r.z), win = smoothstep(.35, .75, r.y) * smoothstep(-.1, .25, r.z) * smoothstep(.9, .5, r.z); vec3 d = mix(vec3(.42, .36, .29), vec3(.86, .93, 1.), up) + win * vec3(.7, .8, .9) + pow(max(dot(r, normalize(vec3(.62, -.42, .82))), 0.), mix(12., 90., gloss)) * vec3(3.2, 2.9, 2.4) * (.25 + gloss);
 vec3 n = mix(vec3(.05, .04, .04), vec3(.07, .1, .19), up) + pow(max(dot(r, normalize(vec3(.1, -.05, 1.))), 0.), mix(6., 40., gloss)) * vec3(1.1, .72, .4) * (.3 + gloss); return mix(d, n, uN); }
void main(){ cut(vP); vec3 a = vC, N = normalize(vN), E = normalize(cameraPosition - vP); if (dot(N, E) < 0. && vM == 7) N = -N; vec3 d = texture(uDay, vL).rgb, k = texture(uDark, vL).rgb, I = mix(d * d * DAYMAX, k * k * NIGHTMAX * 1.35 + vec3(.022, .028, .042), uN);
 if (vM == 4) { float g = texture(uGrain, vG * vec2(.55, 4.6)).r, h = texture(uGrain, vG * vec2(1.7, 17.)).g; a *= .74 + .36 * g + .16 * h; }
 if (vM == 5) a *= .95 + .1 * texture(uGrain, vG * 9.).b;
 float spec = vM == 1 ? .4 : vM == 2 ? 1. : vM == 3 ? 1. : vM == 4 ? .5 : vM == 7 ? .3 : 0., gl = vM == 2 ? 1. : vM == 3 ? .8 : vM == 4 ? .35 : .2, ao = clamp(dot(I, vec3(.33)) * mix(1.5, 3.5, uN), 0., 1.), f = pow(1. - max(dot(N, E), 0.), 5.); vec3 r = reflect(-E, N), c;
 if (vM == 6) c = a * mix(1.15, 3.4, uN); else { c = a * I; vec3 e = env(r, gl) * ao; if (vM == 3) c = c * .45 + a * e * .8; else c += e * spec * (.035 + .55 * f); if (vM == 5) c += a * I * .35 * pow(1. - max(dot(N, E), 0.), 3.); }
 gl_FragColor = vec4(c * dimAt(vP.xy), 1.); 
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
const mk = (day, dark, meta) => new T.ShaderMaterial({ glslVersion: null, vertexShader: vs.replaceAll('in vec4 pf', 'attribute vec4 pf').replaceAll('in vec4 nm', 'attribute vec4 nm').replaceAll('in vec4 cl', 'attribute vec4 cl').replace('in vec2 lm', 'attribute vec2 lm').replace('in vec2 gr', 'attribute vec2 gr'), fragmentShader: fs.replace('DAYMAX', meta.max[0].toFixed(4)).replace('NIGHTMAX', meta.max[1].toFixed(4)), side: T.DoubleSide, uniforms: { ...U, uDay: { value: day }, uDark: { value: dark }, lo: { value: V(...meta.lo) }, span: { value: meta.span } } });
const qv = `out vec2 vU; out vec3 vP; void main(){ vU = uv; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
// màn hình và tranh: glow = tự phát sáng, còn lại nhận ánh sáng phòng
const quadMat = (map, day, night, tone = false) => new T.ShaderMaterial({ vertexShader: qv, fragmentShader: `in vec2 vU; in vec3 vP; uniform sampler2D map; uniform float kd, kn; ${EN} void main(){ cut(vP); vec4 t = texture(map, vU); gl_FragColor = vec4(t.rgb * mix(kd, kn, uN) * mix(1., dimAt(vP.xy), .8), 1.);\n#include <colorspace_fragment>\n}`, uniforms: { ...U, map: { value: map }, kd: { value: day }, kn: { value: night } }, toneMapped: false });
const canvasTex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const loadTex = (u, srgb) => new Promise((ok, no) => new T.TextureLoader().load(u, t => { if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; ok(t); }, undefined, no));
function grain() { const n = 256, d = new Uint8Array(n * n * 4), g = (N, sx, sy) => { const a = Array.from({ length: N * N }, Math.random); return (x, y) => { x = x / n * N * sx % N; y = y / n * N * sy % N; const i = x | 0, j = y | 0, f = x - i, h = y - j, q = (u, v) => a[(v % N) * N + u % N]; return (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - h) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * h; }; }, a = g(16, 1, 1), b = g(64, 1, 1); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = (y * n + x) * 4, s = Math.sin((a(x, y) * 3.2 + y / n * 6) * 6.283) * .5 + .5; d[k] = 255 * (.35 * a(x, y) + .3 * b(x, y) + .35 * s); d[k + 1] = 255 * b((x / 4) | 0, y); d[k + 2] = 255 * Math.random(); d[k + 3] = 255; } const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; }

// ---------- máy quay
const ROOM = [[-5.6, -5.1, -.2], [5.6, 4.7, 3.2]], HOME = { t: V(0, -.3, .9), az: -47, el: 32, d: 18 }, now = { t: HOME.t.clone(), az: -24, el: 22, d: 24 }, want = { t: HOME.t.clone(), az: -47, el: 32, d: 18 };
let area = [0, 0, 1, 1], ra = 1, place = null, close = false, W = 1, H = 1, dirty = 2, speed = 5;
let corners = [0, 1].flatMap(i => [0, 1].flatMap(j => [0, 1].map(k => V(ROOM[i][0], ROOM[j][1], ROOM[k][2])))).filter(p => !(p.z > 1 && (p.x > 0 && p.y < 0)));
const put = s => { const c = Math.cos(s.el * D); cam.position.set(s.t.x + s.d * c * Math.cos(s.az * D), s.t.y + s.d * c * Math.sin(s.az * D), s.t.z + s.d * Math.sin(s.el * D)); cam.lookAt(s.t); cam.updateMatrixWorld(); };
function fitHome() {  // lùi vừa đủ để thấy trọn căn phòng, canh giữa khung
  const s = { ...HOME, t: V(0, -.3, .9), d: 18 }, v = V();
  for (let i = 0; i < 14; i++) { put(s); let a = [9, 9, -9, -9]; for (const c of corners) { v.copy(c).project(cam); a = [Math.min(a[0], v.x), Math.min(a[1], v.y), Math.max(a[2], v.x), Math.max(a[3], v.y)]; } const [x0, y0, x1, y1] = area, cx = (a[0] + a[2] - x0 - x1) / 2, cy = (a[1] + a[3] - y0 - y1) / 2, h = Math.tan(cam.fov * D / 2) * s.d; s.t.add(V().setFromMatrixColumn(cam.matrixWorld, 0).multiplyScalar(cx * h * cam.aspect)).add(V().setFromMatrixColumn(cam.matrixWorld, 1).multiplyScalar(cy * h)); s.d *= Math.max((a[2] - a[0]) / (x1 - x0), (a[3] - a[1]) / (y1 - y0)); }
  HOME.t.copy(s.t); HOME.d = s.d;
}
const aim = (s, v = 3.2) => { want.t.copy(s.t); want.az = s.az; want.el = s.el; want.d = s.d; speed = v; dirty = 2; };
const spot = id => { const [t, az, el, d] = P[id].at; return { t: V(...t), az, el, d: d * Math.max(1, 1.12 / ra) }; };
const quads = {}; const screenSpot = id => { const q = quads[P[id].screen], n = q.n, h = Math.tan(cam.fov * D / 2); const d = Math.max(q.h / 2 / h, q.w / 2 / h / ra) * 1.2; return { t: q.c.clone().setZ(q.c.z + Math.max(0, d * h - q.h / 2 - .13)), az: Math.atan2(n.y, n.x) / D, el: Math.asin(clamp(n.z, -1, 1)) / D + 1, d }; };

// ---------- chữ và nút
const home = $('#home'), info = $('#info'), nav = $('#list');
nav.innerHTML = ORDER.map(id => `<li><button data-id="${id}"><b>${P[id].name}</b><span>${P[id].kind}</span></button></li>`).join('');
function go(id, push = true) {
  place = id; close = false; home.hidden = !!id; info.hidden = !id; document.body.dataset.at = id || ''; hint.hidden = true;
  if (id) { const p = P[id], i = ORDER.indexOf(id); info.innerHTML = `<button class="back" data-back>Về toàn phòng</button><h2>${p.name}</h2><p class="kind">${p.kind}</p><p>${p.text}</p><p>${p.here}</p><p class="tech">${p.tech}</p><p class="go"><a class="main" href="${p.go[1]}">${p.go[0]}</a><button data-screen>Xem màn hình</button>${p.more ? `<a href="${p.more[1]}">${p.more[0]}</a>` : ''}</p><button class="next" data-id="${ORDER[(i + 1) % 5]}">Sang bàn ${P[ORDER[(i + 1) % 5]].name}</button>`; info.scrollTop = 0; aim(spot(id)); const b = p.box; focus = [(b[0][0] + b[1][0]) / 2, (b[0][1] + b[1][1]) / 2, Math.hypot(b[1][0] - b[0][0], b[1][1] - b[0][1]) / 2 + .1]; }
  else aim(HOME); if (push) history.replaceState(null, '', id ? '#' + id : location.pathname + location.search);
}
let focus = [0, 0, 3], hover = null; const hint = $('#hint');
const toScreen = () => { close = !close; const b = info.querySelector('[data-screen]'); if (b) b.textContent = close ? 'Lùi ra' : 'Xem màn hình'; aim(close ? screenSpot(place) : spot(place), 3.6); };
document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.id) go(b.dataset.id); else if ('back' in b.dataset) go(null); else if ('screen' in b.dataset) toScreen(); else if (b.id === 'lamp') lamp(); });
nav.addEventListener('pointerover', e => { hover = e.target.closest('button')?.dataset.id || null; dirty = 2; }); nav.addEventListener('pointerleave', () => { hover = null; dirty = 2; });
let night = matchMedia('(prefers-color-scheme: dark)').matches; try { const s = localStorage.getItem('den'); if (s) night = s === 'toi'; } catch {}
const paintMode = () => { document.documentElement.dataset.mode = night ? 'night' : 'day'; $('#lamp').textContent = night ? 'Ban ngày' : 'Ban đêm'; $('meta[name=theme-color]').content = night ? '#10191b' : '#c9dbd8'; };
function lamp() { night = !night; paintMode(); dirty = 2; try { localStorage.setItem('den', night ? 'toi' : 'sang'); } catch {} } paintMode(); U.uN.value = +night;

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
const zoom = (k, e) => { const d0 = want.d; want.d = clamp(want.d * k, 1.1, HOME.d * 1.25); const q = 1 - want.d / d0; if (e && q > 0) { const r = cast(e), v = V(); if (r.intersectPlane(new T.Plane(V(0, 0, 1), -.8), v)) want.t.lerp(v, clamp(q, 0, 1)); } else if (q < 0 && !place) want.t.lerp(HOME.t, clamp(-q * .9, 0, 1)); if (close) { close = false; const b = info.querySelector('[data-screen]'); if (b) b.textContent = 'Xem màn hình'; } limit(); dirty = 2; };
el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) moved = 0; pinch = 0; el.classList.add('grab'); speed = 14; });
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
addEventListener('keydown', e => { if (e.key === 'Escape') { if (close) toScreen(); else if (place) go(null); return; } if (e.target.closest?.('a,button') && !e.key.startsWith('Arrow')) return; const k = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key]; speed = 7; if (k) { want.az += k[0]; want.el += k[1]; limit(); dirty = 2; e.preventDefault(); } else if (e.key === '+' || e.key === '=') zoom(.85); else if (e.key === '-') zoom(1.18); });
function size() { W = box.clientWidth; H = box.clientHeight; R.setPixelRatio(Math.min(devicePixelRatio, ratio)); R.setSize(W, H); cam.aspect = W / H; const col = phone() ? 0 : $('#home').offsetWidth || $('#info').offsetWidth, top = phone() ? 0 : 60; ra = (W - col) / (H - top); if (col) cam.setViewOffset(W, H, -col / 2, -top / 2, W, H); else cam.clearViewOffset(); const px = x => x / W * 2 - 1, py = y => 1 - y / H * 2; area = window.__full ? [-.95, -.88, .95, .985] : phone() ? [-.94, -.86, .94, .94] : [px(col - 26), py(H - 34), px(W - 26), py(58)]; cam.updateProjectionMatrix(); fitHome(); aim(place ? (close ? screenSpot(place) : spot(place)) : HOME, 8); }
let thru = 0, ratio = 2, clock = 0, hop = -9; new ResizeObserver(() => ready && size()).observe(box); let ready = false;

// ---------- cử động
const parts = {}, X = new T.Matrix4(), Y = new T.Matrix4(), Z = new T.Matrix4();
const turn = (name, rz, yaw, nod, roll = 0) => { const m = parts[name]; if (!m) return; const p = m.userData.pivot; X.makeRotationZ(yaw); Y.makeRotationAxis(V(Math.cos(rz), Math.sin(rz), 0), nod); Z.makeRotationAxis(V(Math.sin(rz), -Math.cos(rz), 0), roll); m.matrix.makeTranslation(p).multiply(X).multiply(Y).multiply(Z).multiply(new T.Matrix4().makeTranslation(-p.x, -p.y, -p.z)); };
const look = {}; function act(t, dt) {
  Object.entries(FACE).forEach(([id, deg], i) => {
    const rz = deg * D, p = parts[id + '_head'].userData.pivot, on = place && P[place].people.includes(id) && !close; let y = Math.sin(t * .5 + i * 1.9) * .16 + Math.sin(t * .23 + i) * .1, n = .1 + Math.sin(t * .8 + i * 2.1) * .035;
    if (on) { let a = Math.atan2(cam.position.y - p.y, cam.position.x - p.x) - (rz - Math.PI / 2); a = Math.atan2(Math.sin(a), Math.cos(a)); y = clamp(a, -1.15, 1.15); n = -.12; } if (id === 'claude' && !on) { y = Math.sin(t * .4) * .55; n = .12; }
    const s = look[id] ||= { y, n }, k = 1 - Math.exp(-dt * 4); s.y += (y - s.y) * k; s.n += (n - s.n) * k; turn(id + '_head', rz, s.y, s.n, on ? .06 : 0);
    for (const [q, w] of [['L', 0], ['R', 1]]) { const busy = Math.sin(t * .7 + i * 1.3) > -.35 && !on ? 1 : .15; if (id === 'claude') turn(id + '_arm' + q, rz, w ? Math.sin(t * 1.3) * .12 : 0, w ? -.12 + Math.sin(t * 1.9) * .1 : 0); else turn(id + '_arm' + q, rz, 0, Math.sin(t * 11 + i + w * 2.4) * .022 * busy); }
  });
  const h = t - hop, up = h < 1.15 ? Math.abs(Math.sin(h / 1.15 * Math.PI * 2)) * (h < .575 ? .55 : .24) : 0, a = .62; for (const [n, yaw, nod, roll] of [['cat_body', 0, 0, 0], ['cat_head', 0, 0, Math.sin(t * 1.1) * .035], ['cat_tail', 0, 0, Math.sin(t * 2.4) * .14]]) { turn(n, a, yaw, nod, roll); parts[n].matrix.elements[14] += up + (n === 'cat_head' ? Math.sin(t * 2.2) * .006 : 0); }
  const d = new Date(), m = d.getMinutes() + d.getSeconds() / 60; for (const [n, r] of [['clock_m', m / 60], ['clock_h', (d.getHours() % 12 + m / 60) / 12]]) { const o = parts[n], p = o.userData.pivot; o.matrix.makeTranslation(p).multiply(X.makeRotationAxis(V(0, -1, 0), -r * Math.PI * 2)).multiply(Y.makeTranslation(-p.x, -p.y, -p.z)); }
}

// ---------- tải và chạy
const step = $('#load'); async function bytes(u, tell) { const r = await fetch(u); if (!r.ok) throw Error(u); const n = +r.headers.get('content-length') || 3.5e6, rd = r.body.getReader(), out = []; let g = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; out.push(value); g += value.length; tell(Math.min(1, g / n)); } return new Response(new Blob(out).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
async function start() {
  await document.fonts?.load?.('800 40px "Be Vietnam Pro"', 'Trợ lý').catch(() => {}); const shots = ['thuky', 'trainai', 'projtt', 'vanphongai', 'kurotsuki'];
  const [meta, buf, ad, an, fd, fn, ...pics] = await Promise.all([fetch('office.json').then(r => r.json()), bytes('office.mesh', k => { step.textContent = `Đang mở cửa văn phòng ${Math.round(k * 100)}%`; }), ...['atlas_d', 'atlas_n', 'floor_d', 'floor_n'].map(n => loadTex(`light/${n}.webp`)), ...shots.map(n => loadTex(`shots/${n}.webp`, true))]);
  U.uGrain.value = grain(); const n = meta.verts, ib = new T.InterleavedBuffer(new Uint16Array(buf, 0, n * 12), 12), at = (A, off, items, norm, S) => { const b = new T.InterleavedBuffer(new A(buf, 0, n * 24 / A.BYTES_PER_ELEMENT), 24 / A.BYTES_PER_ELEMENT); return new T.InterleavedBufferAttribute(b, items, off / A.BYTES_PER_ELEMENT, norm); };
  const A = { pf: at(Uint16Array, 0, 4, true), nm: at(Int8Array, 8, 4, true), cl: at(Uint8Array, 12, 4, true), lm: at(Uint16Array, 16, 2, true), gr: at(Int16Array, 20, 2, false) }, index = new T.BufferAttribute(new Uint32Array(buf, n * 24), 1), M = mk(ad, an, { ...meta, max: meta.max.atlas }), F = mk(fd, fn, { ...meta, max: meta.max.floor });
  for (const p of meta.parts) { const g = new T.BufferGeometry(); for (const k in A) g.setAttribute(k, A[k]); g.setAttribute('position', A.pf); g.setIndex(index); g.setDrawRange(p.start, p.count); const m = new T.Mesh(g, p.name === 'floor' ? F : M); m.frustumCulled = false; m.matrixAutoUpdate = false; m.userData.pivot = V(...p.pivot); parts[p.name] = m; scene.add(m); }
  const pic = Object.fromEntries(shots.map((s, i) => [s, pics[i]])), game = arcade(), gt = canvasTex(game.c); gt.magFilter = T.NearestFilter; const vd = {};
  for (const q of meta.quads) {
    const [a, b, c, d] = q.p.map(p => V(...p)), g = new T.BufferGeometry().setFromPoints([a, b, c, d]); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); let mat;
    if (q.name.startsWith('view')) { const [w, h] = q.name === 'view_back' ? [1360, 800] : [600, 800]; mat = new T.ShaderMaterial({ vertexShader: qv, fragmentShader: `in vec2 vU; in vec3 vP; uniform sampler2D a, b; ${EN} void main(){ cut(vP); gl_FragColor = vec4(mix(texture(a, vU).rgb, texture(b, vU).rgb * 1.1, uN) * mix(1., dimAt(vP.xy), .7), 1.);\n#include <colorspace_fragment>\n}`, uniforms: { ...U, a: { value: canvasTex(view(false, w, h)) }, b: { value: canvasTex(view(true, w, h)) } }, toneMapped: false }); }
    else if (q.name.startsWith('lid')) continue;
    else { const lit = !q.glow, t = q.name === 'arcade' ? gt : pic[q.name] || (q.name === 'code2' ? pic.vanphongai : canvasTex((CODE[q.name] || ART[q.name])())); mat = quadMat(t, lit ? .82 : .97, lit ? (q.name === 'board' ? .5 : .26) : .92); }
    const m = new T.Mesh(g, mat); mat.side = T.DoubleSide; scene.add(m); quads[q.name] = { mesh: m, c: a.clone().add(c).multiplyScalar(.5), n: b.clone().sub(a).cross(d.clone().sub(a)).normalize(), w: a.distanceTo(b), h: a.distanceTo(d) };
  }
  const sh = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, vertexShader: qv, uniforms: U, fragmentShader: `in vec2 vU; in vec3 vP; uniform float uN; uniform vec4 uF; float box(vec2 p, vec2 c, vec2 h){ vec2 q = abs(p - c) - h; return length(max(q, 0.)) + min(max(q.x, q.y), 0.); }
void main(){ float d = max(box(vP.xy, vec2(0., -.2), vec2(5.5, 4.75)), 0.), a = .34 * exp(-d * 2.6) + .16 * exp(-d * .75); float s = 0.; for (int i = 0; i < 7; i++) { float t = float(i) / 6.; s += smoothstep(.12 + t * .9, -.12 - t * .9, box(vP.xy, vec2(0., -.2) + vec2(-2.5, 1.63) * t, vec2(5.45, 4.7))); } a = max(a, a * .6 + .30 * smoothstep(0., 3.2, s) * exp(-d * .16)); gl_FragColor = vec4(mix(vec3(.05, .13, .15), vec3(0.), uN), a * mix(.85, 1., uN) * (1. - .5 * uF.w)); }` })); sh.position.z = -.24; sh.renderOrder = -1; scene.add(sh); parts.shadow = sh;
  // tên dự án sơn trên sàn, nhận đúng ánh sáng của sàn
  const f0 = meta.floor; for (const id of ORDER) { const [c, rz, h] = P[id].floor, w = h * 1.45 * 2048 / 420, g = new T.PlaneGeometry(w, h * 1.45), mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: qv, fragmentShader: `in vec2 vU; in vec3 vP; uniform sampler2D map, uDay, uDark; uniform float on; ${EN} void main(){ cut(vP); float a = texture(map, vU).a; vec2 q = (vP.xy - vec2(${f0[0].toFixed(3)}, ${f0[1].toFixed(3)})) / vec2(${f0[2].toFixed(3)}, ${f0[3].toFixed(3)}) * .996 + .002; vec3 d = texture(uDay, q).rgb, k = texture(uDark, q).rgb; vec3 c = mix(vec3(.030, .018, .012) * (.4 + d * d * ${meta.max.floor[0].toFixed(4)}), vec3(.95, .88, .78) * (.22 + k * k * ${meta.max.floor[1].toFixed(4)}), uN); c = mix(c, mix(vec3(.62, .06, .012), vec3(1.5, .42, .14), uN), on); gl_FragColor = vec4(c, a * .93 * mix(1., .35, uF.w));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`, uniforms: { ...U, uDay: { value: fd }, uDark: { value: fn }, map: { value: canvasTex(word(P[id].short || P[id].name, '#fff')) }, on: { value: 0 } } }); const m = new T.Mesh(g, mat); m.position.set(c[0], c[1], .012); m.rotation.z = rz * D; m.updateMatrixWorld(); m.renderOrder = 2; scene.add(m); P[id].plane = m; }
  ready = true; size(); act(0, 1); if (calm) Object.assign(now, { ...HOME, t: HOME.t.clone() }); const first = location.hash.slice(1); if (P[first]) go(first, false); document.body.classList.add('ready');
  let last = performance.now(), slow = 0, cnt = 0, acc = 0; const stat = window.__stat = { fps: 0, calls: 0 };
  const frame = ms => {
    requestAnimationFrame(frame); const raw = (ms - last) / 1000; last = ms; if (raw <= 0) return; const dt = Math.min(.05, raw); clock += dt; acc += raw; if (++cnt === 60) { stat.fps = Math.round(60 / acc); stat.calls = R.info.render.calls; if (acc / 60 > .021 && ratio > 1 && ++slow > 1) { ratio = Math.max(1, ratio - .35); slow = 0; R.setPixelRatio(Math.min(devicePixelRatio, ratio)); } cnt = acc = 0; }
    const k = 1 - Math.exp(-dt * speed); now.t.lerp(want.t, k); now.az += (want.az - now.az) * k; now.el += (want.el - now.el) * k; now.d *= Math.exp(Math.log(want.d / now.d) * k); thru += ((close ? 1 : 0) - thru) * (1 - Math.exp(-dt * (close ? 5 : 9))); cam.near = Math.max(.08, .08 + (now.d - .22) * thru); cam.updateProjectionMatrix(); put(now); // lại gần màn hình thì nhìn xuyên qua người đang ngồi
    const q = 1 - Math.exp(-dt * 5); U.uN.value += (+night - U.uN.value) * q; const f = U.uF.value; f.w += ((place && !close ? 1 : 0) - f.w) * q; if (place) f.set(f.x + (focus[0] - f.x) * q, f.y + (focus[1] - f.y) * q, f.z + (focus[2] - f.z) * q, f.w);
    for (const id of ORDER) { const u = P[id].plane.material.uniforms.on; u.value += ((hover === id ? 1 : 0) - u.value) * q; }
    if (!calm || dirty > 0) act(clock, dt); if (game.draw(clock)) gt.needsUpdate = true; R.render(scene, cam); dirty--;
  }; requestAnimationFrame(frame);
}
window.__shot = id => { const C = { thuky: [[-4.6, 2.5, -.02], [-1.83, 4.8, 2.72]], projtt: [[2.35, 2.5, -.02], [5.2, 4.8, 2.72]], trainai: [[-5.7, -.2, -.02], [-3.85, 3.05, 2.72]], kurotsuki: [[-5.7, -4.85, -.02], [-3.2, -1.8, 2.72]], vanphongai: [[-1.75, -2.42, -.02], [2.82, 2.72, 2.75]] }[id]; U.uA.value.set(...C[0]); U.uB.value.set(...C[1]); parts.shadow.visible = false; ORDER.forEach(i => P[i].plane.visible = false); corners = [0, 1].flatMap(i => [0, 1].flatMap(j => [0, 1].map(k => V(C[i][0], C[j][1], C[k][2])))).filter(p => id === 'vanphongai' ? p.z < 1 : !(p.z > 1 && p.x === C[1][0] && p.y === C[0][1])); HOME.el = 26; fitHome(); aim(HOME, 60); }; // ảnh góc bàn cho README
window.__go = go; window.__view = () => ({ az: now.az, el: now.el, d: now.d, t: now.t.toArray(), place, close, hop: clock - hop < 1.2 }); window.__at = (id, w) => { const v = id === 'cat' ? CATP.clone() : id === 'screen' ? quads[P[place].screen].c.clone() : w === 'floor' ? V(...P[id].floor[0], .02) : id === 'vanphongai' ? V(.75, -.55, .75) : V(...P[id].at[0]); v.project(cam); const r = el.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; };  start().catch(e => { console.error(e); step.textContent = 'Máy này không mở được cảnh 3D. Danh sách dự án vẫn xem được ở bên cạnh.'; });
