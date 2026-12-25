// Mèo pixel của trang (meo.js) dựng thành khối vuông trên bàn tròn: gõ laptop theo đúng 24 khung, rê chuột vào thì vẫy tay thả tim.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { meo, MEO } from './meo.js';
const O = .058, { w: W, h: H, n: N, ms } = MEO, DAY = 31; // O: cạnh một ô, DAY: hàng cuối chạm mặt bàn
const LAPTOP = new Set([0x46505f, 0x5d6979, 0xe2603a, 0xffe3d2, 0xd8d2c6, 0x8d877b]);
export function taoMeo({ cha, chat, vien, bong }) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true }), geo = new RoundedBoxGeometry(O * .992, O * .992, 1, 1, .0045); geo.setAttribute('color', new T.BufferAttribute(new Float32Array(geo.attributes.position.count * 3).fill(1), 3));
  const im = new T.InstancedMesh(geo, chat, W * H), v = new T.InstancedMesh(geo, vien, W * H), n = new T.Group(); im.castShadow = im.receiveShadow = bong; im.frustumCulled = v.frustumCulled = false; v.instanceMatrix = im.instanceMatrix; v.visible = false; v.renderOrder = 4; n.add(im, v); n.position.set(.03, .062, .02); n.rotation.x = -.24; n.scale.setScalar(.94); cha.add(n); // ngả nhẹ về sau cho mặt mèo hướng lên người xem
  const X = new T.Matrix4(), c = new T.Color(), mau = {}, nap = {}; let cu = '';
  const lay = k => { if (!mau[k]) { c.set(k); const l = .30 * c.r + .59 * c.g + .11 * c.b, q = l > .06 ? 1.38 : 1.15, m = v => Math.min(1, Math.max(.004, l + (v - l) * q)) * (l > .06 ? .96 : 1.25); mau[k] = new T.Color(m(c.r), m(c.g), m(c.b)); } return mau[k]; };
  // một khung: [ma trận, màu] cho từng ô; càng vào trong thân càng dày nên hình phồng như thú bông
  const khung = (viec, f) => { const key = viec + f; if (nap[key]) return nap[key]; meo(g, viec, f, false); const p = g.getImageData(0, 0, W, H).data, dac = (x, y) => y > DAY ? true : x >= 0 && y >= 0 && x < W && p[(y * W + x) * 4 + 3] > 250, o = [];
    for (let y = 0; y <= DAY; y++) for (let x = 0; x < W; x++) { if (!dac(x, y)) continue; const i = (y * W + x) * 4, k = p[i] << 16 | p[i + 1] << 8 | p[i + 2]; let d = 1; for (; d < 6; d++) { let het = false; for (let a = -d; a <= d && !het; a++) het = !dac(x + a, y - d) || !dac(x + a, y + d) || !dac(x - d, y + a) || !dac(x + d, y + a); if (het) break; }
      const lap = viec === 'code' && LAPTOP.has(k); o.push([(x - 23.5) * O, (DAY + .5 - y) * O, lap ? .13 + (y > 29 ? .04 : 0) : 0, .09 + .32 * Math.sqrt(1 - (1 - (d - 1) / 5) ** 2), lay(k)]); }
    return nap[key] = o; };
  return { vien: v, buoc(e, h, calm) { const viec = h > .45 ? 'chao' : 'code', f = calm ? (viec === 'chao' ? 10 : 20) : Math.floor(e * 1000 / ms) % N; if (cu === viec + f) return; cu = viec + f; const o = khung(viec, f); o.forEach(([x, y, z, day, m], i) => { im.setMatrixAt(i, X.makeScale(1, 1, day).setPosition(x, y, z)); im.setColorAt(i, m); }); im.count = v.count = o.length; im.instanceMatrix.needsUpdate = im.instanceColor.needsUpdate = true; } };
}
