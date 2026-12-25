// Sáu mô hình đặc cho sáu dự án: nặn từ khối bo góc, đứng yên trong phòng, có bóng đổ và nhận nắng, đèn theo giờ.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { taoMeo } from './meo3d.js';
import { taoMeoDi } from './meodi.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const V = (...a) => new T.Vector3(...a), PI = Math.PI, TAU = PI * 2;
// loại: n nhựa bóng nhẹ, k kim loại, s tự sáng, g giấy và vải
const khoi = (g, mau, loai = 'n') => ({ g, mau, loai });
const dat = (m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => { m.g.applyMatrix4(new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), V(s, s, s))); return m; };
const nhom = (ds, ...v) => { ds.forEach(m => dat(m, ...v)); return ds; };
const hop = (w, h, d, r, mau, loai, n = 4) => khoi(new RoundedBoxGeometry(w, h, d, n, Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001)), mau, loai);
const cau = (r, mau, loai, sx = 1, sy = 1, sz = 1) => khoi(new T.SphereGeometry(r, 28, 20).scale(sx, sy, sz), mau, loai);
const tru = (r0, r1, h, mau, loai, n = 40) => khoi(new T.CylinderGeometry(r0, r1, h, n), mau, loai);
const vong = (R, r, mau, loai, cung = TAU, n = 56) => khoi(new T.TorusGeometry(R, r, 14, n, cung), mau, loai);
const ong = (ps, r, mau, loai, n = 40) => khoi(new T.TubeGeometry(new T.CatmullRomCurve3(ps.map(p => V(...p))), n, r, 10), mau, loai);
const nhong = (r, dai, mau, loai) => khoi(new T.CapsuleGeometry(r, dai, 8, 20), mau, loai);
const day = (sh, d, b, mau, loai) => khoi(new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 4, curveSegments: 20 }).translate(0, 0, -d / 2), mau, loai);
const de = (r, mau) => [dat(tru(r, r * 1.04, .07, '#2c2f33', 'k'), 0, .035), dat(tru(r * .9, r * .93, .035, mau, 'n'), 0, .083)]; // đế tròn
const bongThoai = (w, h, r, duoi) => { const s = new T.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); if (duoi < 0) { s.lineTo(-x + r + .02, -y - .24); s.lineTo(-x + r + .30, -y); } s.lineTo(x - r - (duoi > 0 ? .30 : 0), -y); if (duoi > 0) { s.lineTo(x - r - .02, -y - .22); s.lineTo(x - r, -y); } s.absarc(x - r, -y + r, r, -PI / 2, 0); s.absarc(x - r, y - r, r, 0, PI / 2); s.absarc(-x + r, y - r, r, PI / 2, PI); s.absarc(-x + r, -y + r, r, PI, PI * 1.5); return s; };
const banhRang = (r, d, mau) => { const s = new T.Shape(), n = 9; for (let i = 0; i < n; i++) { const a = i / n * TAU, w = TAU / n, P = (q, k) => [Math.cos(a + w * q) * k, Math.sin(a + w * q) * k]; if (!i) s.moveTo(...P(0, r * .78)); s.lineTo(...P(.22, r * .78)); s.lineTo(...P(.31, r)); s.lineTo(...P(.62, r)); s.lineTo(...P(.72, r * .78)); s.lineTo(...P(1, r * .78)); } const l = new T.Path(); l.absarc(0, 0, r * .36, 0, TAU, true); s.holes.push(l); return day(s, d, .025, mau, 'k'); };
const oVuong = (ds, s, bang, x0, y0, sau) => ds.flatMap((h, j) => [...h].flatMap((k, i) => k === '.' ? [] : [dat(hop(s * .97, s * .97, sau, s * .12, bang[k][0], bang[k][1], 2), x0 + i * s, y0 - j * s)]));

// mỗi mô hình đứng trên mặt y = 0, mặt trước hướng +z; phần cử động để riêng trong dong: [tên kiểu, tâm, khối]
const HINH = {
  vanphongai: () => ({ tinh: de(.50, '#e8a13a'), dong: [] }), // con mèo ở meo3d.js, đây chỉ là đế
  thuky: () => {
    const cong = m => { const p = m.g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + .05 * Math.pow(p.getX(i) * 1.5, 2) + .06 * Math.max(0, p.getY(i) - .15)); m.g.computeVertexNormals(); return m; }, giay = (w, h, d, mau) => cong(khoi(new T.BoxGeometry(w, h, d, 14, 18, 1), mau, 'g')), vach = (w, h, x, y, mau) => { const m = khoi(new T.BoxGeometry(w, h, .012, 10, 1, 1), mau, 'g'); dat(m, x, y, .026); return cong(m); };
    const to = [giay(1.0, 1.34, .035, '#fbf9f3'), vach(.44, .085, -.20, .52, '#2f78c0'), vach(.20, .20, .32, .49, '#dfeaf5'), ...[.33, .24, .15].map((y, i) => vach([.78, .70, .78][i], .032, [0, -.04, 0][i], y, '#9aa7b5')), ...[.02, -.10, -.22, -.34].map((y, i) => vach(.80, i ? .012 : .07, 0, y, i ? '#b9c6d3' : '#a9cbe9')), ...[-.40, -.13, .14, .40].map(x => vach(.012, .40, x, -.16, '#b9c6d3')), vach(.26, .045, -.27, -.47, '#2f78c0')];
    return { tinh: [...nhom([hop(1.12, 1.30, .07, .035, '#2f78c0'), dat(hop(.42, .14, .07, .03, '#2f78c0'), -.30, .68)], .13, .78, -.17, -.05, 0, -.11), ...nhom(to, -.05, .80, 0, -.05, 0, .045), dat(ong([[0, 0, 0], [0, .30, 0], [.10, .30, 0], [.10, -.04, 0], [.03, -.04, 0], [.03, .22, 0]], .014, '#c3c8ce', 'k', 60), -.40, 1.24, .06, -.05, 0, .045), dat(hop(.95, .13, .44, .05, '#6b4a35'), 0, .065, -.03)],
      dong: [['dong', [.30, .36, .12], [dat(tru(.17, .19, .09, '#cf3b2c'), 0, 0, 0, PI / 2), dat(tru(.055, .10, .22, '#8a4a2a'), 0, 0, .15, PI / 2), dat(cau(.085, '#8a4a2a'), 0, 0, .29)]]] }; },
  trainai: () => {
    const cao = u => .17 * Math.pow(Math.sin(PI * Math.min(1, u * .9 + .1)), .75) + .035, trang = (g, y0, y1, u0, u1, k, mau, dac) => { const s = new T.Shape(), n = 24; for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n; i ? s.lineTo(u * .78, cao(u) + k) : s.moveTo(u * .78, cao(u) + k); } for (let i = n; i >= 0; i--) { const u = u0 + (u1 - u0) * i / n; s.lineTo(u * .78, dac ? .0 : cao(u) + k - .012); } const e = new T.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }); e.rotateX(-PI / 2).rotateX(PI / 2); if (g < 0) { e.scale(-1, 1, 1); const p = e.attributes.position, m = e.attributes.normal; for (let i = 0; i < p.count; i += 3) for (const a of [p, m]) { const t = [a.getX(i), a.getY(i), a.getZ(i)]; a.setXYZ(i, a.getX(i + 1), a.getY(i + 1), a.getZ(i + 1)); a.setXYZ(i + 1, ...t); } } e.translate(0, 0, y0); return khoi(e, mau, 'g'); }, o = [];
    for (const g of [-1, 1]) { o.push(dat(hop(.86, .045, 1.14, .02, '#2c8a5b'), g * .43, -.02, 0), trang(g, -.52, .52, 0, 1, 0, '#fbf8ef', true)); for (let i = 0; i < 6; i++) { const z = -.36 + i * .135; o.push(trang(g, z - .018, z + .018, .16, [.86, .80, .86, .70, .84, .52][i], .010, g > 0 && i === 2 ? '#e2a02c' : '#8fa79a')); } }
    const sach = nhom(o, 0, .60, .02, .98);
    return { tinh: [...sach, dat(hop(.95, .12, .44, .05, '#6b4a35'), 0, .06, -.03), dat(hop(.60, .50, .07, .03, '#8a6247'), 0, .32, -.13, -.45)],
      dong: [['noi', [.16, .98, .42], nhom([vong(.25, .038, '#e2a02c', 'k'), khoi(new T.CircleGeometry(.235, 40), '#dff3ff', 'v'), dat(nhong(.042, .30, '#3a2a2b'), .30, -.30, 0, 0, 0, PI / 4)], 0, 0, 0, -.12, .1)]] }; },
  projtt: () => {
    const sau = '#7a4fc0', truoc = '#f4effc';
    return { tinh: [dat(day(bongThoai(1.18, .74, .24, -1), .26, .05, sau, 'n'), -.10, 1.02, -.14), dat(hop(.95, .12, .44, .05, '#6b4a35'), 0, .06, -.03), dat(tru(.03, .03, .55, '#8d9096', 'k'), -.34, .38, -.14), dat(tru(.03, .03, .25, '#8d9096', 'k'), .30, .20, .10)],
      dong: [['cham', [-.10, 1.03, .06], [-.30, 0, .30].map(x => dat(cau(.092, '#ffffff', 'n', 1, 1, .55), x, 0, 0))], ['noi', [.28, .50, .16], [day(bongThoai(.90, .50, .17, 1), .20, .045, truoc, 'n'), dat(hop(.50, .055, .03, .014, '#e0528a'), -.10, .11, .155), dat(hop(.62, .042, .03, .014, '#9b86c4'), -.04, .0, .155), dat(hop(.38, .042, .03, .014, '#9b86c4'), -.16, -.11, .155)]]] }; },
  kurotsuki: () => {
    const s = .092, o = []; for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const x = i * s, y = j * s, r = Math.hypot(x, y), k = Math.hypot(x - .36, y - .19); if (r < .73 && k > .60) { const z = .16 + .18 * (1 - r); o.push(dat(hop(s * .97, s * .97, z, s * .13, r > .66 ? '#c98a1c' : k < .69 ? '#ffe08a' : (i * 7 + j * 13) % 9 === 0 ? '#ffd35c' : '#f0b130', 'n', 2), x, y)); } }
    const kiem = oVuong(['.......oo', '......owo', '.....owo.', 'd...owo..', 'dd.owo...', '.ddwo....', '..dd.....', '.b.dd....', 'b........'], .078, { o: ['#9fb4cc', 'k'], w: ['#eef5fb', 'n'], d: ['#6a4bc4', 'n'], b: ['#8a4a2a', 'n'] }, -.31, .33, .11), sao = (k, m) => oVuong(['.#.', '#o#', '.#.'], k, { '#': [m, 's'], o: ['#ffffff', 's'] }, -k, k, k);
    return { tinh: [...nhom(o, -.06, .92, 0), ...nhom(kiem, .20, .84, .20), dat(hop(.95, .12, .44, .05, '#6b4a35'), 0, .06, -.03), dat(hop(.16, .18, .16, .03, '#8a6247'), -.06, .18, 0)], dong: [['noi', [.72, 1.50, .06], sao(.068, '#9a7bf0')], ['noi', [-.72, 1.40, 0], sao(.052, '#b79bff')], ['noi', [.82, .52, .06], sao(.05, '#b79bff')]] }; },
  rofa: () => {
    const o = [hop(1.36, .92, .10, .05, '#f7faf9'), dat(hop(1.36, .15, .115, .05, '#1c8587'), 0, .385), ...['#e2574a', '#f2b33d', '#58b368'].map((m, i) => dat(cau(.026, m), -.58 + i * .085, .385, .055)), dat(hop(.70, .06, .02, .01, '#d9efed'), .10, .385, .055), dat(hop(1.22, .34, .03, .012, '#12494c'), 0, .105, .045), dat(hop(.46, .055, .02, .008, '#ffffff'), -.30, .16, .064), dat(hop(.32, .04, .02, .008, '#9fd6d2'), -.37, .08, .064), dat(hop(.20, .065, .02, .02, '#e08a2b'), -.43, -.01, .064), ...[0, 1, 2].flatMap(i => [dat(hop(.37, .17, .03, .012, ['#cfe6e3', '#bfe0dc', '#cfe6e3'][i]), -.425 + i * .425, -.18, .045), dat(hop(.30, .032, .02, .008, '#8fb5b2'), -.45 + i * .425, -.32, .05), dat(hop(.20, .032, .02, .008, '#b9d1cf'), -.50 + i * .425, -.375, .05)])];
    return { tinh: [...de(.42, '#1c8587'), dat(tru(.05, .07, .20, '#8d9096', 'k'), 0, .18), ...nhom(o, 0, .74, 0, -.06)], dong: [['quay', [.60, .42, .16], [banhRang(.27, .10, '#e08a2b')]], ['quay2', [.86, .20, .16], [banhRang(.17, .09, '#9aa5a8')]]] }; },
};
const gop = ds => { const o = {}; for (const { g, mau, loai } of ds) { const h = g.index ? g.toNonIndexed() : g; for (const k in h.attributes) if (!['position', 'normal'].includes(k)) h.deleteAttribute(k); const c = new T.Color(mau).offsetHSL(0, .10, -.035), n = h.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); h.setAttribute('color', new T.BufferAttribute(a, 3)); (o[loai] ||= []).push(h); } return Object.entries(o).map(([k, v]) => [k, mergeGeometries(v)]); };

export function taoMoHinh({ scene, R, U, CHO, DA, nhe }) {
  const g0 = new T.Group(), P = { vertexColors: true }, bong = !nhe; scene.add(g0);
  const env = new T.PMREMGenerator(R), phong = new RoomEnvironment(), et = env.fromScene(phong, .04).texture; env.dispose();
  const M = { n: new T.MeshStandardMaterial({ ...P, roughness: .40, envMap: et }), k: new T.MeshStandardMaterial({ ...P, roughness: .30, metalness: .82, envMap: et }), g: new T.MeshStandardMaterial({ ...P, roughness: .82, envMap: et }), s: new T.MeshBasicMaterial(P), v: new T.MeshStandardMaterial({ color: '#dff3ff', roughness: .05, transparent: true, opacity: .28, envMap: et, side: T.DoubleSide, depthWrite: false }) };
  for (const k of 'nkgs') Object.assign(M[k], { stencilWrite: true, stencilRef: 1, stencilZPass: T.ReplaceStencilOp }); // viền chỉ hiện ngoài mép mô hình
  const vien = c => new T.ShaderMaterial({ side: T.BackSide, transparent: true, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: T.NotEqualStencilFunc, uniforms: { k: { value: 0 }, c: { value: new T.Color(c) } }, vertexShader: `uniform float k; void main(){ vec4 p = vec4(position, 1.);
#ifdef USE_INSTANCING
 p = instanceMatrix * p;
#endif
 p.xyz += normal * .030 * k; gl_Position = projectionMatrix * modelViewMatrix * p; }`, fragmentShader: 'uniform vec3 c; uniform float k; void main(){ gl_FragColor = vec4(c, k);\n#include <colorspace_fragment>\n}', toneMapped: false });
  // nắng (ban đêm thành ánh trăng), ánh trời, đèn trong phòng: chỉ các mô hình này dùng, căn phòng đã tính sẵn ánh sáng
  const nang = new T.DirectionalLight(0xffffff, 1), huong = V(.62, -.42, .82).normalize(), troi = new T.HemisphereLight(0xffffff, 0xffffff, 1), den = new T.PointLight('#ffb46a', 0, 0, 1.4); troi.position.set(0, 0, 1); den.position.set(1.9, -2.2, 3.3); nang.position.copy(huong).multiplyScalar(16); g0.add(nang, nang.target, troi, den);
  if (bong) { R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; nang.castShadow = true; nang.shadow.mapSize.set(2048, 2048); Object.assign(nang.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 32 }); nang.shadow.bias = -.0006; nang.shadow.normalBias = .02; nang.shadow.radius = 2.2; nang.shadow.camera.up.set(0, 0, 1); }
  const hung = []; const nen = (geo, x, y, z, op) => { const m = new T.Mesh(geo, new T.ShadowMaterial({ opacity: op, transparent: true, depthWrite: false })); m.position.set(x, y, z); m.receiveShadow = true; m.renderOrder = 3; m.userData.op = op; g0.add(m); hung.push(m); return m; };
  if (bong) { nen(new T.CircleGeometry(1.20, 48), .84, -.62, .775, .34); nen(new T.CircleGeometry(.56, 40), CHO.rofa.g[0], CHO.rofa.g[1], .455, .34); }
  // bóng tiếp xúc dưới chân, có cả trên máy yếu
  const bt = new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { k: { value: 1 } }, vertexShader: 'out vec2 u; void main(){ u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'in vec2 u; uniform float k; void main(){ float d = clamp(1. - length(u), 0., 1.); gl_FragColor = vec4(.05, .03, .02, d * d * (3. - 2. * d) * .62 * k); }' });
  const ds = DA.map((id, c) => {
    const { g, s, q = -47 } = CHO[id], h = HINH[id](), n = new T.Group(), than = new T.Group(), vs = vien(getMau(id)), them = (cha, ds) => { for (const [k, geo] of gop(ds)) { const m = new T.Mesh(geo, M[k]); m.castShadow = bong && k !== 'v' && k !== 's'; m.receiveShadow = bong && k !== 's' && k !== 'v'; cha.add(m); if (k !== 'v') { const v = new T.Mesh(geo, vs); v.visible = false; v.renderOrder = 4; cha.add(v); (n.userData.vien ||= []).push(v); } } };
    n.position.set(...g); n.rotation.set(PI / 2, 0, 0); const xoay = new T.Group(); xoay.rotation.y = (q + 90) * PI / 180; xoay.add(than); n.add(xoay); them(than, h.tinh); const dong = h.dong.map(([kieu, t, k], i) => { const m = new T.Group(); m.position.set(...t); them(m, k); than.add(m); return { m, kieu, t, i }; });
    const cb = new T.Mesh(new T.PlaneGeometry(1, 1), bt); cb.position.set(g[0], g[1], g[2] + .006); cb.scale.setScalar(s * (CHO[id].tuong ? .9 : 1.5)); if (CHO[id].tuong) cb.visible = false; cb.renderOrder = 2; g0.add(cb); g0.add(n); const o = { n, than, dong, vs, cb, s, c }; if (id === 'vanphongai') { o.meo = taoMeo({ cha: than, chat: M.n, vien: vs, bong }); n.userData.vien.push(o.meo.vien); } return o;
  });
  const bat = x => x >= 1 ? 1 : x <= 0 ? 0 : 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2, m0 = V(), trang = V(.42, .55, 1.0);
  return {
    g: g0, thaMeo: (LO, om, z0) => taoMeoDi({ cha: g0, chat: M.n, bong, bt, nen: bong ? nen : null, LO, om, z0 }),
    buoc(t, K, Hv, dem, calm) {
      g0.visible = K.some(k => k > .001); if (!g0.visible) return; const n = dem, d = 1 - n, m1 = Math.min(1, Math.max(0, (n - .12) / .58)), ks = m1 * m1 * (3 - 2 * m1);
      const sun = U.uSun.value, am = U.uAmb.value, rm = U.uRm.value; m0.copy(sun).multiplyScalar(d * .92).addScaledVector(trang, n * .55); const l = Math.max(m0.x, m0.y, m0.z, .001); nang.color.setRGB(m0.x / l, m0.y / l, m0.z / l); nang.intensity = l; troi.color.setRGB(.80 * am.x * d + .16 * n, .92 * am.y * d + .20 * n, 1.05 * am.z * d + .42 * n); troi.groundColor.setRGB(.62 * rm.x * d + .30 * n, .50 * rm.y * d + .17 * n, .38 * rm.z * d + .10 * n); troi.intensity = 1.18; den.intensity = 17 * ks; for (const k of 'nkgv') M[k].envMapIntensity = (.30 * d + .15 * n) * (k === 'k' ? 2.2 : 1); for (const h of hung) h.material.opacity = h.userData.op * (d + .5 * n);
      ds.forEach((o, i) => { const k = bat(K[i]), h = Math.max(0, Hv[i]), y = h * (CHO[DA[i]].tuong ? .16 : .02) + (1 - k) * .25; o.n.visible = K[i] > .001; o.cb.material.uniforms.k.value = 1; o.cb.visible = o.n.visible && !CHO[DA[i]].tuong; o.than.position.y = y; o.than.scale.setScalar(Math.max(.001, o.s * k * (1 + (CHO[DA[i]].tuong ? .07 : .03) * h))); o.vs.uniforms.k.value = h; for (const v of o.n.userData.vien) v.visible = h > .02; const e = calm ? 0 : t; o.meo?.buoc(e, h, calm);
        for (const { m, kieu, t: p, i: j } of o.dong) { if (kieu === 'vong') m.rotation.set(.12, e * .35, .06); else if (kieu === 'quay') m.rotation.z = e * .5; else if (kieu === 'quay2') m.rotation.z = -e * .5 * 27 / 17 + .35; else if (kieu === 'noi') m.position.y = p[1] + Math.sin(e * 1.1 + j * 2 + i) * .022; else if (kieu === 'dong') { const u = (e * .22 + .5) % 1, z = u < .12 ? Math.sin(u / .12 * PI) : 0; m.position.z = p[2] + .02 + z * .16; } else if (kieu === 'cham') m.children.forEach(c => { c.position.y = 0; }); } });
    },
  };
  function getMau(id) { return { vanphongai: '#ff9a6b', thuky: '#5aa8f5', trainai: '#4fcf8f', projtt: '#b48cff', kurotsuki: '#ffc94d', rofa: '#3cc4c0' }[id]; }
}
