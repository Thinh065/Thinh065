// Tiếng Việt là bản gốc. Bản tiếng Anh tra theo đúng câu tiếng Việt trong en.js; câu nào chưa có thì giữ nguyên.
// Đổi ngôn ngữ thì tải lại trang: chữ được in một lần lên mặt giấy.
import { EN } from './en.js';
const doc = () => { const q = new URLSearchParams(globalThis.location?.search).get('lang'); if (q === 'en' || q === 'vi') return q; try { return localStorage.getItem('so-ngon-ngu') === 'en' ? 'en' : 'vi'; } catch { return 'vi'; } };
export const TA = doc() === 'en';
export const dich = s => TA ? EN[s] ?? s : s;
// dịch tại chỗ mọi chuỗi trong dữ liệu (mảng và đối tượng lồng nhau)
export const dichHet = o => { if (TA) for (const k in o) { const v = o[k]; if (typeof v === 'string') o[k] = dich(v); else if (v && typeof v === 'object') dichHet(v); } return o; };
export const doiNgonNgu = () => { const moi = TA ? 'vi' : 'en'; try { localStorage.setItem('so-ngon-ngu', moi); } catch {} const u = new URL(location.href); u.searchParams.set('lang', moi); location.replace(u); };
// chữ có sẵn trong index.html
export function dichTrang() {
  if (!TA) return; document.documentElement.lang = 'en'; document.title = dich(document.title);
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while (n = w.nextNode()) { const s = n.nodeValue.trim(); if (s && EN[s]) n.nodeValue = n.nodeValue.replace(s, EN[s]); }
  document.querySelectorAll('[aria-label],[title],meta[name=description]').forEach(e => { for (const a of ['aria-label', 'title', 'content']) { const v = e.getAttribute(a); if (v && EN[v]) e.setAttribute(a, EN[v]); } });
}
