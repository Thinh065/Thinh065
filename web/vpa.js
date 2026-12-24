// Lấy từ ui-shell.js của VanPhongAI: Mèo Cà Vạt, viền sáng theo chuột, dock phóng to theo chuột
function isReducedMotion() {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function catColors(dark) {
  return {
    ink: dark ? '#2d1c12' : '#3d2618',
    furTop: '#f8be68',
    furMid: '#e99238',
    furLow: '#c96b1f',
    stripe: 'rgba(176, 86, 22, 0.72)',
    earInnerTop: '#f8b5a7',
    earInnerLow: '#e48779',
    creamTop: '#fffaf1',
    creamLow: '#f2e0c6',
    blush: 'rgba(236, 118, 102, 0.38)',
    eye: '#211713',
    eyeGlow: 'rgba(188, 114, 46, 0.46)',
    nose: '#df7166',
    whisker: dark ? 'rgba(220, 200, 178, 0.72)' : 'rgba(92, 62, 40, 0.62)',
    collar: '#ffffff',
    collarShade: '#ddd0bd',
    tieKnot: '#9e2b18',
    tieTop: '#dd4a2f',
    tieLow: '#ad2e19',
    tieSheen: 'rgba(255, 243, 228, 0.34)',
    bgA: dark ? '#352b23' : '#fff8ec',
    bgB: dark ? '#221c18' : '#efe0c6',
    shadow: dark ? 'rgba(0, 0, 0, 0.42)' : 'rgba(34, 22, 12, 0.14)',
  };
}

// Vẽ đầu Mèo Cà Vạt với hệ tọa độ gốc tâm (0, 0), bề ngang chuẩn ~45 đơn vị
function paintCatHead(g, c, blink, happy, earTwitch) {
  // Tai trái & tai phải
  const drawEar = (side) => {
    g.save();
    g.scale(side, 1);
    if (side === 1 && earTwitch) g.rotate(earTwitch);
    g.beginPath();
    g.moveTo(-19.2, -3.5);
    g.bezierCurveTo(-22.2, -13.5, -21.8, -22.2, -18.5, -24.0);
    g.bezierCurveTo(-15.0, -25.6, -8.5, -19.2, -6.2, -15.6);
    g.closePath();
    const eg = g.createLinearGradient(-20, -24, -10, -4);
    eg.addColorStop(0, c.furTop);
    eg.addColorStop(1, c.furMid);
    g.fillStyle = eg;
    g.fill();
    g.lineWidth = 2.2;
    g.lineJoin = 'round';
    g.strokeStyle = c.ink;
    g.stroke();

    // Tai trong hồng đào
    g.beginPath();
    g.moveTo(-16.6, -7.2);
    g.bezierCurveTo(-18.6, -13.5, -18.4, -19.0, -16.8, -20.2);
    g.bezierCurveTo(-14.6, -21.2, -10.5, -16.8, -9.2, -14.0);
    g.closePath();
    const ig = g.createLinearGradient(-17, -20, -11, -7);
    ig.addColorStop(0, c.earInnerTop);
    ig.addColorStop(1, c.earInnerLow);
    g.fillStyle = ig;
    g.fill();
    g.restore();
  };
  drawEar(1);
  drawEar(-1);

  // Khối đầu bầu bĩnh mềm mại
  const headPath = () => {
    g.beginPath();
    g.moveTo(-11.0, -17.2);
    g.bezierCurveTo(-4.0, -19.2, 4.0, -19.2, 11.0, -17.2);
    g.bezierCurveTo(21.0, -14.2, 23.6, -4.5, 22.8, 3.8);
    g.bezierCurveTo(22.0, 12.6, 13.8, 17.8, 0.0, 17.8);
    g.bezierCurveTo(-13.8, 17.8, -22.0, 12.6, -22.8, 3.8);
    g.bezierCurveTo(-23.6, -4.5, -21.0, -14.2, -11.0, -17.2);
    g.closePath();
  };

  headPath();
  const hg = g.createRadialGradient(-5, -10, 3, 0, 2, 27);
  hg.addColorStop(0, c.furTop);
  hg.addColorStop(0.58, c.furMid);
  hg.addColorStop(1, c.furLow);
  g.fillStyle = hg;
  g.fill();

  // Lớp mảng màu bên trong đầu (clip sạch theo viền đầu)
  g.save();
  headPath();
  g.clip();

  // Ánh sáng đỉnh đầu
  g.beginPath();
  g.ellipse(-4, -14, 12, 4.5, -0.15, 0, Math.PI * 2);
  g.fillStyle = 'rgba(255, 248, 228, 0.36)';
  g.fill();

  // Mảng mõm & má kem mềm
  const mg = g.createLinearGradient(0, 1, 0, 18);
  mg.addColorStop(0, c.creamTop);
  mg.addColorStop(1, c.creamLow);
  g.fillStyle = mg;
  g.beginPath();
  g.ellipse(0, 10.6, 15.8, 9.6, 0, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.ellipse(-6.2, 8.6, 7.2, 5.8, -0.15, 0, Math.PI * 2);
  g.ellipse(6.2, 8.6, 7.2, 5.8, 0.15, 0, Math.PI * 2);
  g.fill();

  // 3 vằn trán mèo mướp vàng đặc trưng
  g.fillStyle = c.stripe;
  const drawPill = (x, y, rx, ry, rot) => {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.beginPath();
    g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  };
  drawPill(0, -14.8, 2.0, 4.4, 0);
  drawPill(-5.6, -13.8, 1.7, 3.8, -0.22);
  drawPill(5.6, -13.8, 1.7, 3.8, 0.22);

  // 2 vằn má nhỏ hai bên
  drawPill(-20.2, 0.4, 3.8, 1.3, 0.14);
  drawPill(-19.8, 4.4, 3.2, 1.2, -0.06);
  drawPill(20.2, 0.4, 3.8, 1.3, -0.14);
  drawPill(19.8, 4.4, 3.2, 1.2, 0.06);

  // Má hồng ấm
  g.fillStyle = c.blush;
  g.beginPath();
  g.ellipse(-13.8, 6.2, 4.2, 2.5, 0.08, 0, Math.PI * 2);
  g.ellipse(13.8, 6.2, 4.2, 2.5, -0.08, 0, Math.PI * 2);
  g.fill();

  g.restore();

  // Viền đầu espresso mịn
  headPath();
  g.lineWidth = 2.2;
  g.lineJoin = 'round';
  g.strokeStyle = c.ink;
  g.stroke();

  // Đôi mắt long lanh có 2 đốm sáng + chớp mắt mượt
  const drawEye = (ex) => {
    const ey = 0.6;
    if (happy || blink > 0.62) {
      g.beginPath();
      g.moveTo(ex - 3.6, ey + 0.8);
      g.quadraticCurveTo(ex, ey - (happy ? 3.4 : 2.1), ex + 3.6, ey + 0.8);
      g.lineWidth = 2.1;
      g.lineCap = 'round';
      g.strokeStyle = c.ink;
      g.stroke();
      return;
    }
    const openScale = Math.max(0.18, 1 - blink * 1.15);
    g.save();
    g.translate(ex, ey);
    g.scale(1, openScale);

    g.beginPath();
    g.ellipse(0, 0, 3.65, 4.35, 0, 0, Math.PI * 2);
    g.fillStyle = c.eye;
    g.fill();

    // Ánh hổ phách nhẹ phía dưới tròng mắt
    g.beginPath();
    g.ellipse(0, 1.8, 2.3, 1.35, 0, 0, Math.PI * 2);
    g.fillStyle = c.eyeGlow;
    g.fill();

    // Đốm sáng chính & phụ
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(-1.25, -1.55, 1.48, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.arc(1.25, 1.45, 0.68, 0, Math.PI * 2);
    g.fill();
    g.restore();
  };
  drawEye(-9.1);
  drawEye(9.1);

  // Mũi tam giác hồng san hô + bóng nhỏ
  g.beginPath();
  g.moveTo(-2.4, 4.5);
  g.quadraticCurveTo(0, 3.7, 2.4, 4.5);
  g.quadraticCurveTo(2.2, 6.2, 0, 7.2);
  g.quadraticCurveTo(-2.2, 6.2, -2.4, 4.5);
  g.closePath();
  g.fillStyle = c.nose;
  g.fill();
  g.fillStyle = 'rgba(255, 255, 255, 0.45)';
  g.beginPath();
  g.ellipse(-0.6, 5.0, 0.85, 0.45, -0.2, 0, Math.PI * 2);
  g.fill();

  // Miệng mèo :3 thanh mảnh
  g.beginPath();
  g.moveTo(0, 7.2);
  g.lineTo(0, 8.9);
  g.moveTo(0, 8.9);
  g.quadraticCurveTo(-2.5, 11.4, -5.2, 9.2);
  g.moveTo(0, 8.9);
  g.quadraticCurveTo(2.5, 11.4, 5.2, 9.2);
  g.lineWidth = 1.55;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.strokeStyle = c.ink;
  g.stroke();

  // Râu mèo thanh thoát
  g.lineWidth = 1.2;
  g.lineCap = 'round';
  g.strokeStyle = c.whisker;
  for (const side of [-1, 1]) {
    g.beginPath();
    g.moveTo(side * 16.5, 5.2);
    g.quadraticCurveTo(side * 22.0, 4.0, side * 26.5, 3.8);
    g.moveTo(side * 16.2, 8.2);
    g.quadraticCurveTo(side * 21.8, 8.4, side * 26.2, 9.4);
    g.stroke();
  }
}

// Vẽ cổ áo sơ mi trắng + cà vạt lụa đỏ đất nung
function paintCollarAndTie(g, c, x, y, tieScale, swayX) {
  g.save();
  g.translate(x, y);
  g.scale(tieScale, tieScale);

  // Cổ áo sơ mi V trái & phải
  const drawFlap = (side) => {
    g.beginPath();
    g.moveTo(side * 1.2, 1.0);
    g.lineTo(side * 10.2, -3.4);
    g.lineTo(side * 12.2, 2.2);
    g.lineTo(side * 5.8, 6.2);
    g.closePath();
    g.fillStyle = c.collar;
    g.fill();
    g.lineWidth = 1.4;
    g.lineJoin = 'round';
    g.strokeStyle = c.collarShade;
    g.stroke();
  };
  drawFlap(-1);
  drawFlap(1);

  // Thân cà vạt lụa hình thoi thon gọn
  const sx = swayX || 0;
  g.beginPath();
  g.moveTo(-2.4, 3.6);
  g.lineTo(2.4, 3.6);
  g.lineTo(4.6 + sx, 14.2);
  g.lineTo(sx, 18.8);
  g.lineTo(-4.6 + sx, 14.2);
  g.closePath();
  const tg = g.createLinearGradient(-4, 4, 4, 18);
  tg.addColorStop(0, c.tieTop);
  tg.addColorStop(1, c.tieLow);
  g.fillStyle = tg;
  g.fill();

  // Đường ánh lụa chéo tinh tế trên cà vạt
  g.save();
  g.clip();
  g.strokeStyle = c.tieSheen;
  g.lineWidth = 1.7;
  g.beginPath();
  g.moveTo(-5, 9.5);
  g.lineTo(5, 5.8);
  g.moveTo(-5, 14.6);
  g.lineTo(5, 10.9);
  g.stroke();
  g.restore();

  g.lineWidth = 1.4;
  g.lineJoin = 'round';
  g.strokeStyle = c.ink;
  g.stroke();

  // Nút thắt cà vạt
  g.beginPath();
  g.moveTo(-3.4, 0.2);
  g.quadraticCurveTo(0, -0.7, 3.4, 0.2);
  g.lineTo(2.4, 4.4);
  g.lineTo(-2.4, 4.4);
  g.closePath();
  g.fillStyle = c.tieKnot;
  g.fill();
  g.lineWidth = 1.4;
  g.strokeStyle = c.ink;
  g.stroke();

  g.restore();
}

export function mountPerchedCat(canvas) {
  if (!canvas) return () => {};
  if (canvas._vpCatCleanup) {
    try { canvas._vpCatCleanup(); } catch {}
  }

  const LOG_W = 112;
  const LOG_H = 84;
  const g = canvas.getContext('2d');
  if (!g) return () => {};

  let hover = false;
  let raf = 0;
  let startTs = performance.now();
  const reduced = isReducedMotion();

  const syncBacking = () => {
    const dpr = Math.min(3, Math.max(1.5, window.devicePixelRatio || 2));
    const bw = Math.round(LOG_W * dpr);
    const bh = Math.round(LOG_H * dpr);
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
  };

  const drawFrame = (now) => {
    syncBacking();
    const dark = document.documentElement.getAttribute('data-world') === 'claude-dark';
    const c = catColors(dark);
    const sec = reduced ? 0 : (now - startTs) / 1000;

    // Chu kỳ chớp mắt tự nhiên (mỗi ~4.6 giây chớp nhẹ 160ms)
    const cycle = sec % 4.6;
    let blink = 0;
    if (!reduced && cycle > 4.38 && cycle < 4.56) {
      blink = Math.sin(((cycle - 4.38) / 0.18) * Math.PI);
    }
    const breath = reduced ? 0 : Math.sin(sec * 2.2) * 0.75;
    const sway = reduced ? 0 : Math.sin(sec * 2.0) * 4.4;
    const swayY = reduced ? 0 : Math.cos(sec * 2.0) * 1.6;
    const headTilt = reduced ? 0 : Math.sin(sec * 1.1) * 0.028;
    const earCycle = sec % 7.2;
    const earTwitch = (!reduced && earCycle > 6.7 && earCycle < 7.0)
      ? Math.sin(((earCycle - 6.7) / 0.3) * Math.PI) * 0.11
      : 0;

    g.clearRect(0, 0, LOG_W, LOG_H);

    // 1. Bóng tiếp xúc mềm trên mép thẻ
    g.fillStyle = c.shadow;
    g.beginPath();
    g.ellipse(51, 74.5, 31, 4.8, 0, 0, Math.PI * 2);
    g.fill();

    // 2. Đuôi cong chữ S uốn mềm liền mạch với hông (không bao giờ đứt rời)
    const tailRootX = 71;
    const tailRootY = 64.5;
    const cp1x = 90 + sway * 0.35;
    const cp1y = 65.5;
    const cp2x = 102 + sway * 0.85;
    const cp2y = 43.0 - Math.abs(sway) * 0.25;
    const tipX = 91.5 + sway;
    const tipY = 24.5 + swayY;

    const strokeTail = (w, style) => {
      g.beginPath();
      g.moveTo(tailRootX, tailRootY);
      g.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, tipX, tipY);
      g.lineWidth = w;
      g.lineCap = 'round';
      g.strokeStyle = style;
      g.stroke();
    };
    strokeTail(13.2, c.ink);
    const tailGrad = g.createLinearGradient(tailRootX, tailRootY, tipX, tipY);
    tailGrad.addColorStop(0, c.furLow);
    tailGrad.addColorStop(0.55, c.furMid);
    tailGrad.addColorStop(0.86, c.furTop);
    tailGrad.addColorStop(1, c.creamTop);
    strokeTail(9.0, tailGrad);

    // Đầu chóp đuôi kem mịn
    g.beginPath();
    g.arc(tipX, tipY, 4.3, 0, Math.PI * 2);
    g.fillStyle = c.creamTop;
    g.fill();

    // 3. Thân mèo ngồi bầu bĩnh ấm áp
    const bodyPath = () => {
      g.beginPath();
      g.moveTo(31, 46 + breath * 0.5);
      g.bezierCurveTo(23.5, 53, 22.5, 68.5, 30.5, 73.5);
      g.lineTo(69.5, 73.5);
      g.bezierCurveTo(77.5, 68.5, 76.5, 53, 69, 46 + breath * 0.5);
      g.closePath();
    };
    bodyPath();
    const bg = g.createRadialGradient(46, 52, 4, 50, 62, 30);
    bg.addColorStop(0, c.furTop);
    bg.addColorStop(0.62, c.furMid);
    bg.addColorStop(1, c.furLow);
    g.fillStyle = bg;
    g.fill();

    // Yếm ngực trắng kem
    g.save();
    bodyPath();
    g.clip();
    g.beginPath();
    g.ellipse(50, 63, 14.5, 16.5, 0, 0, Math.PI * 2);
    const cg = g.createLinearGradient(50, 47, 50, 74);
    cg.addColorStop(0, c.creamTop);
    cg.addColorStop(1, c.creamLow);
    g.fillStyle = cg;
    g.fill();
    g.restore();

    bodyPath();
    g.lineWidth = 2.2;
    g.lineJoin = 'round';
    g.strokeStyle = c.ink;
    g.stroke();

    // 4. Cổ áo sơ mi trắng + cà vạt lụa đỏ đất nung
    paintCollarAndTie(g, c, 50, 50.8 + breath * 0.6, 1.0, sway * 0.14);

    // 5. Đầu Mèo Cà Vạt biểu cảm
    g.save();
    g.translate(50, 31.5 + breath);
    g.rotate(headTilt);
    paintCatHead(g, c, blink, hover, earTwitch);
    g.restore();

    // 6. Hai bàn chân kem mũm mĩm gác nhẹ lên mép thẻ
    const drawPaw = (px) => {
      g.save();
      g.translate(px, 73.8);
      g.beginPath();
      g.ellipse(0, 0, 8.6, 5.6, 0, 0, Math.PI * 2);
      const pg = g.createLinearGradient(0, -5, 0, 6);
      pg.addColorStop(0, c.creamTop);
      pg.addColorStop(1, c.creamLow);
      g.fillStyle = pg;
      g.fill();
      g.lineWidth = 2.0;
      g.strokeStyle = c.ink;
      g.stroke();

      // Hai đường khe ngón chân xinh
      g.beginPath();
      g.moveTo(-2.6, 2.2);
      g.lineTo(-2.6, 5.1);
      g.moveTo(2.6, 2.2);
      g.lineTo(2.6, 5.1);
      g.lineWidth = 1.3;
      g.lineCap = 'round';
      g.strokeStyle = c.ink;
      g.stroke();
      g.restore();
    };
    drawPaw(35.5);
    drawPaw(64.5);
  };

  const loop = (now) => {
    if (!canvas.isConnected) {
      raf = 0;
      return;
    }
    if (!document.hidden) drawFrame(now);
    if (!reduced) raf = requestAnimationFrame(loop);
  };

  drawFrame(startTs);
  if (!reduced) raf = requestAnimationFrame(loop);

  const onEnter = () => { hover = true; if (reduced) drawFrame(performance.now()); };
  const onLeave = () => { hover = false; if (reduced) drawFrame(performance.now()); };
  const onTheme = () => drawFrame(performance.now());
  canvas.addEventListener('pointerenter', onEnter);
  canvas.addEventListener('pointerleave', onLeave);
  window.addEventListener('vp-world-change', onTheme);

  const cleanup = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    canvas.removeEventListener('pointerenter', onEnter);
    canvas.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('vp-world-change', onTheme);
  };
  canvas._vpCatCleanup = cleanup;
  return cleanup;
}

export function bindMotion() {
  // 1. ReactBits SpotlightCard 80px quadratic proximity
  const PROXIMITY = 80;
  window.addEventListener('pointermove', (e) => {
    for (const card of document.querySelectorAll('.rb-spotlight')) {
      const r = card.getBoundingClientRect();
      const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right);
      const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
      const dist = Math.hypot(dx, dy);
      if (dist <= PROXIMITY) {
        const t = 1 - dist / PROXIMITY;
        card.style.setProperty('--mx', Math.round(e.clientX - r.left) + 'px');
        card.style.setProperty('--my', Math.round(e.clientY - r.top) + 'px');
        card.style.setProperty('--spot-alpha', (t * t).toFixed(3));
      } else {
        card.style.setProperty('--spot-alpha', '0');
      }
    }
  });

  // 2. ReactBits Dock magnification physics
  for (const dock of document.querySelectorAll('.rb-dock')) {
    const items = Array.from(dock.querySelectorAll('.rb-dock-item'));
    dock.addEventListener('pointermove', (e) => {
      for (const item of items) {
        const r = item.getBoundingClientRect();
        const cx = r.left + r.width * 0.5;
        const d = Math.abs(e.clientX - cx);
        const ratio = Math.max(0, 1 - d / 170);
        const smooth = ratio * ratio * (3 - 2 * ratio);
        const sz = 46 + smooth * 18;
        item.style.setProperty('--dock-sz', sz.toFixed(1) + 'px');
      }
    });
    dock.addEventListener('pointerleave', () => {
      for (const item of items) item.style.setProperty('--dock-sz', '46px');
    });
  }
}
