// Lấy từ ui-shell.js của VanPhongAI: viền sáng theo chuột, dock phóng to theo chuột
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
