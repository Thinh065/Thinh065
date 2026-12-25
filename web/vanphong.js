// VĂN PHÒNG AI: cảnh 3D trang chủ. Hình khối và ánh sáng tính sẵn từ Blender, khu vườn dựng bằng mã.
// Chỉ đọc tệp trong /vendor/van-phong-3d/, không gọi mạng ngoài.
// Tệp này được gói từ kho Thinh065/Thinh065, thư mục web/ (vanphong.js, phong.js, vuon.js, art.js); sửa ở đó rồi gói lại.
import * as T from 'three';
import { CHUNG, CODE, code, cv, fill, rr, txt } from './art.js';
import { U, D, V, clamp, parts, cuDong, napPhong, canvasTex, loadTex } from './phong.js';
import { CHO as P } from './cho.js';
const GOC = '/vendor/van-phong-3d/', BAN = { agy1: 'thuky', agy2: 'projtt', agy3: 'trainai', agy4: 'kurotsuki' }, TAT = { hub: 'vanphongai', ...BAN };
const chuTo = (nen, chu, mau) => () => cv(980, 700, (g, w, h) => { fill(g, nen, 0, 0, w, h); chu.forEach((s, i) => txt(g, s, 70, 190 + i * 130, 112, i === chu.length - 1 ? mau : '#fff', 800)); for (let i = 0; i < 3; i++) rr(g, [mau, '#ffffff', '#ffffff66'][i], 70 + i * 190, 560, 160, 56, 28); });
const VE = {
  ...CHUNG,
  thuky: () => code(['  const run = await harness.start(plan);', '+ for (const task of plan.tasks) {', '+   lanes.set(task.id, await worktree(task));', '+ }', '  await Promise.all(lanes.map(runWorker));', '', '  // mỗi thợ chỉ sửa phần việc của mình', '- merge(all);', '+ if (checks.every(ok)) merge(lane);'], 'Bàn 01, chia việc'),
  projtt: () => code(['  kiểm tra máy chủ', '+ đạt  chỉ mở trên 127.0.0.1', '+ đạt  chặn trang lạ gửi lệnh', '+ đạt  không lộ khóa trong nhật ký', '', '  kiểm tra giao diện', '+ đạt  đổi màu sáng và tối', '+ đạt  đọc được trên màn hình nhỏ'], 'Bàn 02, kiểm tra'),
  trainai: () => code(['  export function review(lane) {', '    const diff = git(lane.dir, "diff");', '+   const outside = files(diff).filter(', '+     f => !owned(f, lane.task));', '+   if (outside.length) return reject(lane);', '    return approve(lane);', '  }'], 'Bàn 03, duyệt bản sửa'),
  kurotsuki: () => code(['  .pin-badge {', '    display: inline-flex;', '+   border-radius: 8px;', '+   box-shadow: var(--shadow-card);', '-   border: 1px solid #ccc;', '  }'], 'Bàn 04, giao diện'),
  chat: () => cv(520, 880, (g, w, h) => { fill(g, '#fbf6ee', 0, 0, w, h); fill(g, '#b8432a', 0, 0, w, 92); txt(g, 'Nhóm làm việc', 32, 58, 34, '#fff', 700); [[0, 'Kế hoạch có 3 phần'], [1, 'Mình nhận phần 1'], [1, 'Mình nhận phần 2'], [0, 'Xong thì gửi duyệt'], [1, 'Đạt hết kiểm tra'], [0, 'Gộp được rồi']].forEach(([me, s], i) => { const x = me ? 130 : 28, y = 130 + i * 118; rr(g, me ? '#e9dccb' : '#fff', x, y, 362, 88, 24); txt(g, s, x + 26, y + 54, 30, '#2a2320', 500); }); }),
  p_school: () => cv(500, 700, (g, w, h) => { fill(g, '#8f2f1c', 0, 0, w, h); ['Đạt', 'kiểm tra', 'mới gộp'].forEach((s, i) => txt(g, s, 44, 150 + i * 100, 88, i > 1 ? '#f2c14e' : '#fff', 800)); g.strokeStyle = '#fff'; g.lineWidth = 34; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(130, 540); g.lineTo(220, 620); g.lineTo(380, 450); g.stroke(); }),
  p_rag: chuTo('#1f6b50', ['Mỗi thợ', 'một nhánh', 'riêng'], '#f2c14e'),
  marquee: () => cv(1024, 236, (g, w, h) => { fill(g, '#3a2470', 0, 0, w, h); txt(g, 'Giờ nghỉ', w / 2, 164, 142, '#ffd98a', 800, 'center'); }),
};

export function mountStudioDiorama(container, { onProject } = {}) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, nhe = innerWidth < 820, root = document.documentElement;
  let R; try { R = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch { return () => {}; }
  R.toneMapping = T.AgXToneMapping; R.toneMappingExposure = 1.12; const el = R.domElement; el.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;cursor:grab'; container.append(el);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(33, 1, .08, 170); cam.up.set(0, 0, 1);
  const HOME = { t: V(0, -.3, .9), az: -47, el: 31, d: 18 }, now = { t: V(0, -.3, .9), az: -30, el: 24, d: 26 }, want = { t: V(0, -.3, .9), az: -47, el: 31, d: 18 };
  const goc = [0, 1].flatMap(i => [0, 1].flatMap(j => [0, 1].map(k => V([-5.6, 5.6][i], [-5.1, 4.7][j], [-.2, 3.2][k])))).filter(p => !(p.z > 1 && p.x > 0 && p.y < 0));
  let W = 1, H = 1, ratio = 2, raf = 0, song = true, ready = false, dem = root.dataset.world === 'claude-dark', hover = null, dirty = 3, san = {}, game, gt, speed = 4;
  const put = s => { const c = Math.cos(s.el * D); cam.position.set(s.t.x + s.d * c * Math.cos(s.az * D), s.t.y + s.d * c * Math.sin(s.az * D), s.t.z + s.d * Math.sin(s.el * D)); cam.lookAt(s.t); cam.updateMatrixWorld(); };
  function size() { // chừa chỗ cho hai bảng hai bên, canh căn phòng vào phần trống ở giữa
    W = container.clientWidth || innerWidth; H = container.clientHeight || innerHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, ratio)); R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
    const nhung = root.classList.contains('is-embedded'), le = nhung || W <= 1120 ? .94 : Math.max(.5, 1 - 640 / W), tren = nhung ? .92 : .8, duoi = nhung ? -.9 : W <= 1120 ? -.1 : -.84;
    const s = { ...HOME, t: V(0, -.3, .9), d: 18 }, v = V();
    for (let i = 0; i < 14; i++) { put(s); let a = [9, 9, -9, -9]; for (const c of goc) { v.copy(c).project(cam); a = [Math.min(a[0], v.x), Math.min(a[1], v.y), Math.max(a[2], v.x), Math.max(a[3], v.y)]; } const h = Math.tan(cam.fov * D / 2) * s.d; s.t.add(V().setFromMatrixColumn(cam.matrixWorld, 0).multiplyScalar((a[0] + a[2]) / 2 * h * cam.aspect)).add(V().setFromMatrixColumn(cam.matrixWorld, 1).multiplyScalar((a[1] + a[3] - tren - duoi) / 2 * h)); s.d *= Math.max((a[2] - a[0]) / (2 * le), (a[3] - a[1]) / (tren - duoi)); }
    const k = want.d / HOME.d; HOME.t.copy(s.t); HOME.d = s.d; want.t.copy(s.t); want.d = s.d * (ready ? k : 1); dirty = 3;
  }
  // kéo để xoay, cuộn để phóng, bấm đúp để về góc đầu
  const tay = new Map(); let khoang = 0;
  const xoay = (dx, dy) => { want.az = clamp(want.az - dx, -88, -2); want.el = clamp(want.el + dy, 8, 82); dirty = 3; }, phong = k => { want.d = clamp(want.d * k, HOME.d * .42, HOME.d * 1.35); speed = 8; dirty = 3; };
  const xuong = e => { if (e.button) return; el.setPointerCapture(e.pointerId); tay.set(e.pointerId, [e.clientX, e.clientY]); khoang = 0; el.style.cursor = 'grabbing'; };
  const dich = e => { const p = tay.get(e.pointerId); if (!p) return; speed = 12; if (tay.size === 1) xoay((e.clientX - p[0]) * .28, (e.clientY - p[1]) * .22); tay.set(e.pointerId, [e.clientX, e.clientY]); if (tay.size === 2) { const [a, b] = [...tay.values()], l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (khoang) phong(khoang / l); khoang = l; } };
  const len = e => { tay.delete(e.pointerId); khoang = 0; if (!tay.size) el.style.cursor = 'grab'; }, cuon = e => { e.preventDefault(); phong(Math.exp(clamp(e.deltaY * (e.deltaMode ? 30 : 1), -160, 160) * .0016)); }, ve = () => { speed = 4; Object.assign(want, { az: HOME.az, el: HOME.el, d: HOME.d }); dirty = 3; };
  el.addEventListener('pointerdown', xuong); el.addEventListener('pointermove', dich); el.addEventListener('pointerup', len); el.addEventListener('pointercancel', len); el.addEventListener('wheel', cuon, { passive: false }); el.addEventListener('dblclick', ve);
  // rê vào nhãn nào thì người ở bàn đó ngẩng lên và chữ trên sàn sáng lên
  const re = e => { const k = e.target.closest?.('[id^="pin-"]')?.id.split('-')[1]; const h = TAT[k] || null; if (h !== hover) { hover = h; dirty = 3; } }; document.addEventListener('pointerover', re);
  const mau = new MutationObserver(() => { dem = root.dataset.world === 'claude-dark'; dirty = 40; }); mau.observe(root, { attributes: true, attributeFilter: ['data-world', 'class'] });
  const ro = new ResizeObserver(size); ro.observe(container); U.uN.value = +dem; size();
  const nhin = id => !!hover && P[hover].people.includes(id), diem = {}, v = V(); let cu = performance.now(), t = 0, cham = 0, dem60 = 0, tong = 0;
  const frame = ms => {
    if (!song) return; raf = requestAnimationFrame(frame); const raw = (ms - cu) / 1000; cu = ms; if (raw <= 0 || document.hidden) return; const dt = Math.min(.05, raw); t += dt; tong += raw;
    if (++dem60 === 60) { if (tong / 60 > .021 && ratio > 1 && ++cham > 1) { ratio = Math.max(1, ratio - .35); cham = 0; R.setPixelRatio(Math.min(devicePixelRatio || 1, ratio)); R.setSize(W, H, false); } dem60 = tong = 0; }
    const k = 1 - Math.exp(-dt * speed), q = 1 - Math.exp(-dt * 5); now.t.lerp(want.t, k); now.az += (want.az - now.az) * k; now.el += (want.el - now.el) * k; now.d *= Math.exp(Math.log(want.d / now.d) * k); put(now);
    if (Math.abs(want.d - now.d) > .01 || Math.abs(want.az - now.az) > .02 || Math.abs(want.el - now.el) > .02) dirty = 3;
    U.uN.value += (+dem - U.uN.value) * q; for (const id in san) { const u = san[id].material.uniforms.on; u.value += ((hover === id ? 1 : 0) - u.value) * q; }
    if (!calm || dirty > 0) { if (!calm) U.uT.value = t; cuDong(calm ? 1 : t, dt, cam, nhin); if (game.draw(calm ? 1 : t)) gt.needsUpdate = true; R.render(scene, cam); dirty--; }
    if (onProject) { const r = container.getBoundingClientRect(); for (const id in TAT) { v.set(...P[TAT[id]].pin).project(cam); diem[id] = { x: r.left + (v.x + 1) / 2 * W, y: r.top + (1 - v.y) / 2 * H }; } onProject(diem); }
  };
  (async () => {
    const anh = await loadTex(GOC + 'man-hinh.webp', true), kq = await napPhong({ R, scene, goc: GOC, nhe, man: n => n === 'code2' ? anh : canvasTex((VE[n] || CODE[n])()), chu: { vanphongai: 'Hội đồng', thuky: 'Bàn 01', projtt: 'Bàn 02', trainai: 'Bàn 03', kurotsuki: 'Bàn 04' }, cho: Object.fromEntries(Object.values(TAT).map(id => [id, P[id].floor])) });
    if (!song) return; ({ san, game, gt } = kq); if (calm) Object.assign(now, { ...HOME, t: HOME.t.clone() }); put(now); cuDong(0, 1, cam); await R.compileAsync(scene, cam).catch(() => {}); ready = true; cu = performance.now(); container.dataset.ready = '1'; raf = requestAnimationFrame(frame);
  })().catch(e => { console.error('Không mở được cảnh 3D:', e); });
  return () => { song = false; cancelAnimationFrame(raf); mau.disconnect(); ro.disconnect(); document.removeEventListener('pointerover', re); scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); R.dispose(); el.remove(); };
}
