// Thanh nút kính lỏng. Viền kính bẻ cong hình phía sau theo định luật khúc xạ: bản đồ độ lệch tính từ mặt cong của viền, đưa vào bộ lọc SVG.
// Trình duyệt không hỗ trợ bộ lọc sau kính (Safari, Firefox) thì dùng kính mờ.
const NS = 'http://www.w3.org/2000/svg', thanh = document.querySelector('.control-rail'), lop = thanh.querySelector('.kinh'), giot = thanh.querySelector('.giot');
const duoc = /Chrom(e|ium)\//.test(navigator.userAgent), dung = matchMedia('(prefers-reduced-motion:reduce)'); let loc, cuKT = '';
// độ lệch ở điểm cách mép d, viền rộng b: mặt kính hình vòm, chiết suất 1,5
const lech = (d, b) => { if (d >= b || d < 0) return 0; const u = 1 - d / b, h = Math.pow(1 - u ** 4, .25), doc = Math.min(6, u ** 3 / Math.max(.05, (1 - u ** 4) ** .75)), a = Math.atan(doc), k = a - Math.asin(Math.sin(a) / 1.5); return Math.tan(k) * (h * .75 + .55); };
function banDo(w, h, r, b) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w; c.height = h; const o = x.createImageData(w, h), D = new Float32Array(w * h * 2); let max = .001;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const px = i + .5 - w / 2, py = j + .5 - h / 2, qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r), goc = qx > 0 && qy > 0, l = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)), d = r - (l + Math.min(Math.max(qx, qy), 0)), m = lech(d, b), nx = goc ? qx / l : qx > qy ? 1 : 0, ny = goc ? qy / l : qx > qy ? 0 : 1, k = (j * w + i) * 2; D[k] = -Math.sign(px) * nx * m; D[k + 1] = -Math.sign(py) * ny * m; max = Math.max(max, Math.abs(D[k]), Math.abs(D[k + 1])); }
  for (let k = 0; k < w * h; k++) { o.data[k * 4] = 127.5 + D[k * 2] / max * 127; o.data[k * 4 + 1] = 127.5 + D[k * 2 + 1] / max * 127; o.data[k * 4 + 2] = 128; o.data[k * 4 + 3] = 255; } x.putImageData(o, 0, 0); return c.toDataURL();
}
function dungLoc() {
  const w = thanh.offsetWidth, h = thanh.offsetHeight, kt = w + 'x' + h; if (!w || kt === cuKT) return; cuKT = kt; if (!duoc) { thanh.classList.add('mo'); return; }
  const r = Math.min(34, w / 2, h / 2), url = banDo(w, h, r, 24), s = 62;
  if (!loc) { loc = document.createElementNS(NS, 'svg'); loc.setAttribute('width', 0); loc.setAttribute('height', 0); loc.setAttribute('aria-hidden', 'true'); loc.style.position = 'absolute'; document.body.append(loc); }
  // ba lần bẻ hơi khác nhau cho ba màu: mép kính tách sắc nhẹ như kính thật
  const lan = (ten, k, m) => `<feDisplacementMap in="mo" in2="bd" scale="${k}" xChannelSelector="R" yChannelSelector="G" result="d${ten}"/><feColorMatrix in="d${ten}" values="${m}" result="${ten}"/>`;
  loc.innerHTML = `<filter id="kinh-long" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="1.1" result="mo"/><feImage href="${url}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="bd"/>${lan('do', s * 1.07, '1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0')}${lan('luc', s, '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0')}${lan('lam', s * .93, '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0')}<feBlend in="do" in2="luc" mode="screen" result="dl"/><feBlend in="dl" in2="lam" mode="screen" result="ba"/><feColorMatrix in="ba" type="saturate" values="1.35"/></filter>`;
  lop.style.backdropFilter = 'url(#kinh-long) brightness(.62)';
}
// giọt kính: nằm ở nút đang chọn, chảy tới nút đang trỏ
let dich = null; function veGiot(n) { const b = n || thanh.querySelector('#xoe[aria-pressed=true]') || thanh.querySelector('#lat'); if (!b || (b === dich && !n)) { if (!b) return; } dich = b; const g = thanh.getBoundingClientRect(), r = b.getBoundingClientRect(), s = giot.style; s.width = r.width + 'px'; s.height = r.height + 'px'; s.transform = `translate(${r.left - g.left - thanh.clientLeft}px,${r.top - g.top - thanh.clientTop}px)`; }
thanh.addEventListener('pointerover', e => { const b = e.target.closest('.rail-btn'); if (b && !b.disabled && e.pointerType === 'mouse') veGiot(b); }); thanh.addEventListener('pointerleave', () => veGiot());
thanh.addEventListener('focusin', e => { if (e.target.matches('.rail-btn:focus-visible')) veGiot(e.target); }); thanh.addEventListener('focusout', () => veGiot(thanh.querySelector('.rail-btn:not(:disabled):hover')));
new MutationObserver(() => veGiot()).observe(thanh.querySelector('#xoe'), { attributes: true, attributeFilter: ['aria-pressed'] });
// vệt sáng trên viền quay về phía con trỏ
let hen = 0, mx = 0, my = 0; if (!dung.matches) addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mx = e.clientX; my = e.clientY; hen ||= requestAnimationFrame(() => { hen = 0; const r = thanh.getBoundingClientRect(), x = mx - r.left, y = my - r.top, a = Math.atan2(y - r.height / 2, x - r.width / 2) * 180 / Math.PI + 90; thanh.style.setProperty('--goc', a.toFixed(1) + 'deg'); thanh.style.setProperty('--sx', x.toFixed(0) + 'px'); thanh.style.setProperty('--sy', y.toFixed(0) + 'px'); thanh.style.setProperty('--gan', Math.max(0, 1 - Math.hypot(Math.max(0, -x, x - r.width), Math.max(0, -y, y - r.height)) / 260).toFixed(2)); }); }, { passive: true });
new ResizeObserver(() => { dungLoc(); giot.style.transition = 'none'; veGiot(); requestAnimationFrame(() => giot.style.transition = ''); }).observe(thanh); document.fonts.ready.then(() => veGiot());
