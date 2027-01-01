// Khung chi tiết của một dự án: ảnh lớn, điểm chính, công nghệ, và đọc mã nguồn ngay trong trang (lấy trực tiếp từ kho GitHub công khai)
import { DU_AN } from './noi-dung.js';
import { dich } from './ngon-ngu.js';
const $ = s => document.querySelector(s), hop = $('#chi-tiet'), GH = 'https://github.com/Thinh065/', RAW = 'https://raw.githubusercontent.com/Thinh065/';
const an = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const dangMo = () => hop.open;
let id = null, lan = 0; const nhoTep = new Map();
const ngoai = (chu, url, lop = '') => `<a class="nut ${lop}" href="${an(url)}" target="_blank" rel="noopener">${an(chu)}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 11.5l7-7M6 4.5h5.5V10"/></svg></a>`;

const muc = (t, ds) => `<h3>${an(t)}</h3><ul>${ds.map(x => `<li>${an(x)}</li>`).join('')}</ul>`;
export function moChiTiet(i, tep) {
  const d = DU_AN[id = i]; if (!d) return; lan++;
  $('#ct-anh').innerHTML = `<img src="${import.meta.env.BASE_URL}hinh/${d.anh}.webp" alt="${dich('Giao diện')} ${an(d.ten)}">${d.them ? `<img class="ct-them" src="${import.meta.env.BASE_URL}hinh/${d.them}.webp" alt="${dich('Vài hiệu ứng đang chạy')}" loading="lazy">` : ''}`;
  $('#ct-chu').innerHTML = `<h2 id="ct-ten">${an(d.ten)}</h2><p class="ct-loai">${an(d.loai)}</p><p>${an(d.chu)}</p>${muc('Workflow', d.ky2?.cach || d.cach)}${muc('Challenges & Solutions', d.ky2?.kho || d.kho)}${d.ky2?.ket ? `<h3>${an(d.ky2.ket[0])}</h3><p>${an(d.ky2.ket[1])}</p>` : ''}${d.ky2?.kien ? muc('Architecture', d.ky2.kien) : ''}<p class="ct-nghe"><b>Tech stack</b> ${an(d.ky.replace(/\n/g, ', '))}</p>
    <div class="ct-nut">${d.git ? ngoai('GitHub repo', GH + d.git, 'chinh') : ''}${d.web ? ngoai(d.web[0], d.web[1], d.git ? '' : 'chinh') : ''}</div>${d.ghi ? `<p class="ct-ghi">${an(d.ghi)}</p>` : ''}`;
  $('#ct-tep').hidden = !d.tep; $('#ct-ds').innerHTML = (d.tep || []).map(([t, c], n) => `<button type="button" data-tep="${n}"><b>${an(c)}</b><span>${an(t)}</span></button>`).join('');
  veAnh(); if (!hop.open) hop.showModal(); hop.scrollTop = 0; $('#ct-cuon').scrollTop = 0; if (tep != null) moTep(tep);
}
const veAnh = () => { $('#ct-ma').hidden = true; $('#ct-anh').hidden = false; $('#ct-ds').querySelectorAll('button').forEach(b => b.removeAttribute('aria-current')); };

// tô màu tối giản: chú thích, chuỗi, từ khoá
const TU = 'async await function const let var return if else elif for while of in import from export default class def self try except catch finally raise throw new None True False null undefined true false with as not and or is lambda yield static public private void int float string bool using namespace extends func signal onready break continue switch case typeof interface type'.split(' ');
function toMau(ma, tep) {
  const py = /\.(py|gd)$/.test(tep), re = new RegExp([py ? '("""[\\s\\S]*?"""|#[^\\n]*)' : '(/\\*[\\s\\S]*?\\*/|(?<![:"\'`\\w])//[^\\n]*)', '("(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'' + (py ? '' : '|`(?:\\\\.|[^`\\\\])*`') + ')', `\\b(${TU.join('|')})\\b`, '\\b(\\d[\\d_.]*)\\b'].join('|'), 'g'); let ra = '', cu = 0;
  for (const m of ma.matchAll(re)) { ra += an(ma.slice(cu, m.index)); const l = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'k' : 'n'; ra += an(m[0]).split('\n').map(x => `<i class="${l}">${x}</i>`).join('\n'); cu = m.index + m[0].length; } return ra + an(ma.slice(cu));
}
async function moTep(n) {
  const d = DU_AN[id], [t, c] = d.tep[n], l = ++lan, url = `${GH}${d.git}/blob/main/${t}`; $('#ct-ds').querySelectorAll('button').forEach((b, i) => i === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  $('#ct-anh').hidden = true; $('#ct-ma').hidden = false; $('#ma-dau').innerHTML = `<button type="button" id="ma-ve">${dich('Về ảnh')}</button><span>${an(t)}</span>${ngoai(dich('Mở trên GitHub'), url)}`; $('#ma-ve').onclick = veAnh; const o = $('#ma-than'); o.innerHTML = `<p>${dich('Đang load code từ GitHub…')}</p>`; o.scrollTop = 0; $('#ct-ma').scrollIntoView({ block: 'nearest' });
  try { const k = d.git + t; if (!nhoTep.has(k)) { const r = await fetch(`${RAW}${d.git}/main/${t}`); if (!r.ok) throw 0; nhoTep.set(k, (await r.text()).replace(/^\ufeff/, '').replace(/\r/g, '').replace(/\n$/, '')); } if (l !== lan) return; const ma = nhoTep.get(k), so = ma.split('\n').length; o.innerHTML = `<pre class="so" aria-hidden="true">${Array.from({ length: so }, (_, i) => i + 1).join('\n')}</pre><pre class="ma" tabindex="0" aria-label="${dich('Code của')} ${an(t)}">${toMau(ma, t)}</pre>`; }
  catch { if (l === lan) o.innerHTML = `<p>${dich('Chưa load được file này. Mời anh/chị mở trên GitHub bằng nút ở trên.')}</p>`; }
}
$('#ct-ds').onclick = e => { const b = e.target.closest('button'); if (b) moTep(+b.dataset.tep); };
$('#ct-dong').onclick = () => hop.close(); hop.addEventListener('click', e => { if (e.target === hop) hop.close(); });
