"""python the.py : vẽ thẻ README từ CSS của trang (docs/vpa.css), cắt phần chân thành nút riêng để chỉ nút mới có link."""
import base64, io, json, math, pathlib, re, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageFilter, _webp
from playwright.sync_api import sync_playwright
from noidung import DA, DAU, KN
R = pathlib.Path(__file__).parent.parent; O = R / 'assets/the'; O.mkdir(parents=True, exist_ok=True)
uri = lambda b, t='webp': f'data:image/{t};base64,' + base64.b64encode(b).decode()
def cut(f, w):  # bỏ viền trong suốt
    i = Image.open(R / f).convert('RGBA'); i = i.crop(i.split()[3].point(lambda a: 255 * (a > 12)).getbbox()) if 'phong' not in f else i; i.thumbnail((w, 9999), Image.LANCZOS); o = io.BytesIO(); i.save(o, 'webp', quality=92); return uri(o.getvalue())
DUONG = ('vanphongai', 'projtt', 'thuky', 'trainai', 'kurotsuki'); NGHE = dict(vanphongai='code', thuky='dau', trainai='doc', projtt='chat', kurotsuki='chem', rofa='xay')
class Phim:  # ghi WebP động từng khung một, khung giống khung trước thì chỉ kéo dài thời gian
    def __init__(s, size, q): s.e = _webp.WebPAnimEncoder(*size, 0, 0, False, 998, 1000, True, False); s.t = 0; s.q = q; s.key = None; s.n = 0
    def them(s, key, ve, ms):
        if key != s.key: s.e.add(ve().getim(), s.t, False, s.q, 90, 3); s.key = key; s.n += 1
        s.t += ms
    def luu(s, f): s.e.add(None, s.t, False, s.q, 90, 0); f.write_bytes(s.e.assemble('', '', '')); return s.n, s.t, f.stat().st_size // 1024
def vien(a, r, mau):  # viền kiểu nhãn dán quanh mèo
    b = Image.new('RGBA', (a.width + 2 * r, a.height + 2 * r)); b.paste(a, (r, r)); m = b.split()[3].point(lambda v: 255 * (v > 128)).filter(ImageFilter.MaxFilter(2 * r + 1)); o = Image.new('RGBA', b.size, mau + (0,)); o.putalpha(m); o.alpha_composite(b); return o
CSS = '''html,body{background:transparent!important;overflow:visible;height:auto}body{margin:0}svg{width:1em;height:1em}.w{position:relative;color:var(--ink);font-family:var(--font-sans);width:var(--W)}
.the{position:relative;overflow:hidden;background:var(--surface);border-radius:var(--R);box-shadow:inset 0 0 0 1px var(--border-strong)}.the:after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px var(--border-strong);pointer-events:none;z-index:9}
.nen{position:absolute;inset:0;background:radial-gradient(62% 90% at var(--x) 30%,var(--s),transparent 72%),radial-gradient(40% 60% at var(--x) 100%,var(--s),transparent 70%)}
.win{position:absolute;border-radius:12px;overflow:hidden;background:var(--surface);box-shadow:0 0 0 1px var(--border-strong),0 26px 50px -18px rgba(20,14,8,.38),0 8px 18px -8px rgba(20,14,8,.22)}.win b{display:flex;align-items:center;gap:6px;height:26px;padding:0 11px;background:var(--surface-2);border-bottom:1px solid var(--border)}.win b i{width:8px;height:8px;border-radius:50%;background:var(--surface-3);box-shadow:inset 0 0 0 1px var(--border)}.win b i:first-child{background:var(--f);box-shadow:none}.win b span{margin:0 auto;padding-right:36px;font:500 11.5px var(--font-sans);color:var(--ink-3)}.win img{display:block;width:100%}
.ban{position:absolute;filter:drop-shadow(0 16px 18px rgba(20,14,8,.28))}
.chu{position:absolute}.pin-badge{position:static;transform:none;display:inline-flex}.pin-badge .dot{background:var(--f)}h2{margin:0;font-family:var(--font-display);font-weight:600;letter-spacing:-.04em;line-height:1.04}.loai{color:var(--c);font-weight:600;letter-spacing:-.01em}.mt{color:var(--ink-2);text-wrap:pretty}.tags{display:flex;flex-wrap:wrap}.tag{background:var(--surface-2)}
.chan{position:absolute;left:0;right:0;bottom:0;display:flex;background:var(--surface);border-top:1px solid var(--border)}.o{position:relative;flex:1 1 0;display:flex;align-items:center;min-width:0}.o+.o:before{content:"";position:absolute;left:0;top:0;bottom:0;width:1px;background:var(--border)}.o .ic{display:grid;place-items:center;flex:none;border-radius:11px;background:var(--dock-tile);box-shadow:inset 0 0 0 1px var(--dock-tile-edge),inset 0 1px 0 var(--dock-tile-highlight),var(--dock-tile-shadow)}.o.chinh .ic{background:var(--btn-primary-bg);color:var(--btn-primary-ink);box-shadow:0 4px 10px -4px rgba(20,14,8,.4),inset 0 1px .5px rgba(255,255,255,.2)}.o b{display:block;font-weight:600;letter-spacing:-.015em}.o small{display:block;color:var(--ink-3)}.o .mui{margin-left:auto;color:var(--ink-3);display:grid}
.phong{position:absolute}.phong img{display:block;width:100%;height:100%}.mo{position:absolute;inset:50% 0 0;background:linear-gradient(transparent,color-mix(in srgb,var(--surface) 62%,transparent) 62%,color-mix(in srgb,var(--surface) 78%,transparent))}
.ten{position:absolute;transform:translate(-50%,-100%);text-align:center;white-space:nowrap;line-height:1.2;text-shadow:0 0 2px var(--surface),0 0 5px var(--surface),0 0 12px var(--surface)}.ten b{display:block;font:650 17px/1.2 var(--font-display);letter-spacing:-.02em}.ten.rofa{transform:translate(6px,-50%);text-align:left}.ten.sang b{color:var(--c)}.dt .ten b{font-size:11.5px}.dau .chu{text-shadow:0 0 3px var(--surface),0 0 14px var(--surface)}.dau .mt,.dau .kpi span{color:var(--ink)}.kpi{display:flex}.kpi strong{display:block;font-family:var(--font-display);font-weight:600;letter-spacing:-.045em;line-height:1.1}.kpi span{color:var(--ink-3)}#cat{position:absolute;z-index:3;left:auto;top:auto}

.pc{--W:846px;--R:22px}.pc .chan{height:76px}.pc .o{padding:0 22px;gap:14px}.pc .ic{width:44px;height:44px;font-size:20px}.pc .o b{font-size:16px}.pc .o small{font-size:13px;margin-top:1px}.pc .mui{font-size:18px}.pc h2{font-size:46px;margin-top:16px}.pc .loai{font-size:17px;margin-top:9px}.pc .mt{font-size:15.5px;line-height:1.55;margin-top:11px}.pc .tags{gap:6px;margin-top:17px}.pc .pin-badge{height:30px;font-size:13px}
.dt{--W:330px;--R:18px}.dt .chan{height:62px}.dt .o{padding:0 11px;gap:9px}.dt .ic{width:36px;height:36px;font-size:17px;border-radius:10px}.dt .o b{font-size:13.5px;line-height:1.2}.dt .o small,.dt .mui{display:none}.dt h2{font-size:33px;margin-top:11px}.dt .loai{font-size:15.5px;margin-top:6px}.dt .mt{font-size:15px;line-height:1.5;margin-top:9px}.dt .tags{gap:5px;margin-top:13px}.dt .win b{height:20px}.dt .win b i{width:6px;height:6px}.dt .win b span{font-size:10px}
.dau.dt .chan{height:92px}.dau.dt .o{flex-direction:column;justify-content:center;gap:8px;padding:0 5px;text-align:center}.dau.dt .o b{font-size:12.5px}'''
def ve(a):
    size, dark = a; n = 'toi' if dark else 'sang'; pc = size == 'pc'; ic = dict(re.findall(r"(\w+): s\('(.*?)'\)", (R / 'web/icons.js').read_text(encoding='utf8'))); ic['mui'] = ic['next']
    svg = lambda k: f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">{ic[k]}</svg>'
    o = lambda k, b, s, c='': f'<div class="o {c}"><span class="ic">{svg(k)}</span><span><b>{b}</b><small>{s}</small></span><span class="mui">{svg("mui")}</span></div>'
    js = (R / 'web/meo.js').read_text(encoding='utf8').replace("import CAT from './cat.txt';", f"const CAT = `{(R / 'web/cat.txt').read_text()}`;")
    js = js.replace('export ', '') + '''
const cv = document.createElement('canvas'); cv.width = MEO.w; cv.height = MEO.h; window.khung = (j, d) => Array.from({ length: MEO.n }, (_, f) => (meo(cv.getContext('2d'), j, f, d), cv.toDataURL()));'''
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome'); g = b.new_page(viewport=dict(width=900, height=1100), device_scale_factor=2 if pc else 3); g.goto('http://127.0.0.1:8803/vpa.css')
        def phim_dau(nhan, cat, o_cat):  # mèo rời mép bảng, ghé từng bàn làm việc rồi quay về
            z = 2 if pc else 3; w0 = g.locator('.w').bounding_box(); H = g.locator('.the').bounding_box()['height']; f = round((H - (76 if pc else 92)) * z); W = round(w0['width'] * z); ph = g.locator('.phong').bounding_box(); K = R / 'web/anh/khung'; nen = {}
            def canh(ten, pin):  # chụp thẻ với đúng khung hình phòng và nhãn đang sáng
                if (ten, pin) not in nen:
                    i = Image.open(K / f'{ten}-{size}-{n}.png'); o = io.BytesIO(); i.save(o, 'png', compress_level=1)
                    g.evaluate("async ([u, p]) => { const m = document.querySelector('.phong img'); m.src = u; await m.decode(); document.querySelectorAll('.phong .ten').forEach(e => e.classList.toggle('sang', e.dataset.id === p)); }", [uri(o.getvalue(), 'png'), pin])
                    nen[ten, pin] = Image.open(io.BytesIO(g.screenshot(clip=dict(x=w0['x'], y=w0['y'], width=w0['width'], height=f / z), omit_background=True))).convert('RGBA')
                return nen[ten, pin]
            cell = 7 if pc else 5; anh = {}
            def meo(job, k):
                if job not in anh: anh[job] = [Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA') for u in g.evaluate('([j, d]) => khung(j, d)', [job, dark])]
                return anh[job][k].resize((48 * cell, 34 * cell), Image.NEAREST)
            v = Phim((W, f), 80); mau = (246, 238, 222) if dark else (255, 253, 248); r = 4 if pc else 3
            def khung(phong, pin, job, k, x, y, ms, dan):
                def ve():
                    q = canh(phong, pin).copy(); a = meo(job, k); vt = [round(x - 24 * cell), round(y - 32 * cell)]
                    if dan: a = vien(a, r, mau); vt = [vt[0] - r, vt[1] - r]
                    a = a.crop((max(0, -vt[0]), max(0, -vt[1]), min(a.width, W - vt[0] - 4), min(a.height, f - vt[1]))); q.alpha_composite(a, (max(0, vt[0]), max(0, vt[1]))); return q
                v.them((phong, pin, job, k, x, y), ve, ms)
            nha = ((o_cat[0]) * z, o_cat[1] * z); cho = {id: (x * W, y * f) for id, (x, y) in chan.items()}
            def nhay(a, b, tu, den):
                xa = math.dist(a, b); N = 7 + round(xa / (260 * z))
                for k in range(N):
                    e = min(1, max(0, (k - .5) / (N - 2))); x = a[0] + (b[0] - a[0]) * e; y = a[1] + (b[1] - a[1]) * e; y = min(y, max(33 * cell, y - math.sin(math.pi * e) * (34 * z + xa * .14))); j = k / (N - 1); ten = ('nghi-0' if .3 < j < .7 or not (tu if j < .5 else den) else f'{tu}-{[75, 35][j > .15]}' if j < .5 else f'{den}-35')
                    khung(ten, tu if j < .2 else den if j > .85 else None, 'bay', 0 if k == 0 else 6 if k == N - 1 else 1 + k % 4, x, y, 55, 0 < k < N - 1 or bool(tu if k == 0 else den))
            for k in range(24): khung('nghi-0', None, 'chao', k, *nha, 100, False)
            c, tu = nha, None
            for id in DUONG:
                nhay(c, cho[id], tu, id)
                for k in range(24): khung(f'{id}-75' if k < 1 else f'{id}-{120 + k // 2 * 20 if k < 22 else 100}' if id == 'kurotsuki' else f'{id}-100', id, NGHE[id], k, *cho[id], 95, True)
                c, tu = cho[id], id
            nhay(c, nha, tu, None); print(size, n, 'phim', v.luu(O / f'dau-{size}-{n}.webp'), 'cảnh', len(nen))
        def chup(ten, cls, tone, H, foot, than, oc, job):
            chan = '<div class="chan">' + ''.join(oc) + '</div>' if oc else ''
            g.set_content(f'<html data-world="{"claude-dark" if dark else "folvra"}"><link rel="stylesheet" href="http://127.0.0.1:8803/vpa.css"><link rel="stylesheet" href="http://127.0.0.1:8803/style.css"><style>{CSS}</style><body><div class="w {size} {cls} {tone}"><div class="the" style="height:{H}px">{than}{chan}</div></div>', wait_until='networkidle')
            m, w0 = g.locator('#cat').bounding_box(), g.locator('.w').bounding_box(); g.add_script_tag(content='{' + js + '}'); kh = [Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA') for u in g.evaluate('([j, d]) => khung(j, d)', [job, dark])]
            if cls and 'nut' not in sys.argv: phim_dau(pins, m, (m['x'] - w0['x'] + m['width'] / 2, m['y'] - w0['y'] + m['height'] - (7 if pc else 10 / 3)))
            i = Image.open(io.BytesIO(g.locator('.w').screenshot(omit_background=True))).convert('RGBA'); f = i.height - foot * (2 if pc else 3); k = len(oc); w = i.width
            if not cls:
             z = 2 if pc else 3; o = round(m['width'] * z / kh[0].width); vt = (round((m['x'] - w0['x']) * z), round((m['y'] - w0['y']) * z)); nen = i.crop((0, 0, w, f)); ds = []
             for a in kh: a = a.resize((a.width * o, a.height * o), Image.NEAREST); a = a.crop((0, 0, min(a.width, w - vt[0] - 4), min(a.height, f - vt[1] - z))); q = nen.copy(); q.alpha_composite(a, vt); ds.append(q)
             ds[0].save(O / f'{ten}-{size}-{n}.webp', save_all=True, append_images=ds[1:], duration=110, loop=0, quality=86, method=3, allow_mixed=True, kmin=998, kmax=1000)
            for j in range(k): i.crop((w * j // k, f, w * (j + 1) // k, i.height)).save(O / f'{ten}-n{j + 1}-{size}-{n}.webp', quality=92, method=4)
        for i, (id, ten, tone, ban, loai, mt, tech, nut) in enumerate([] if {'dau', 'nut'} & set(sys.argv) else [KN] if 'kn' in sys.argv else [KN, *DA], -1):
            kn = id == 'rofa'; vi = f'Bàn 0{i + 1} · {ban}' if not kn else f'Kinh nghiệm · {ban}'; trai = i % 2 == 1; im = uri((R / f'docs/shots/{id}.webp').read_bytes()); bn = '' if kn else cut(f'web/anh/{id}-{n}.webp', 700); win = lambda st: f'<div class="win" style="{st}"><b><i></i><i></i><i></i><span>{ten}</span></b><img src="{im}"></div>'
            chu = lambda st: f'<div class="chu" style="{st}"><span class="pin-badge"><i class="dot"></i>{vi}</span><h2>{ten}</h2><p class="loai">{loai}</p><p class="mt">{mt}</p><div class="tags">{"".join(f"""<span class="tag neutral">{t}</span>""" for t in tech.split(", "))}</div></div>'
            oc = [o(nut[0], nut[1] if pc else nut[1].replace(' trên web', ''), nut[2], 'chinh'), o('screen', *(('Xem portfolio' if not pc else 'Xem trên web portfolio', 'Mục kinh nghiệm') if kn else ('Ghé bàn này' if not pc else 'Ghé bàn này trong phòng 3D', vi)))]; wide = id in ('vanphongai', 'rofa')
            if pc:
                s, s2 = ('left', 'right') if trai else ('right', 'left')
                than = f'<div class="nen" style="--x:{"18%" if trai else "82%"}"></div>' + win(f'{s}:{"24px;top:30px;width:430px" if wide else "-40px;top:34px;width:484px"}') + ('' if wide else f'<img class="ban" src="{bn}" style="{s}:318px;bottom:84px;height:172px">') + chu(f'{s2}:32px;top:32px;width:334px'); H = 474; meo = f'<i id="cat" style="left:{648 if trai else 206}px;bottom:70px;width:144px;height:102px"></i>'
            else: than = '<div class="nen" style="--x:70%"></div>' + win(f'left:18px;top:18px;width:{294 if wide else 330}px') + ('' if wide else f'<img class="ban" src="{bn}" style="right:12px;top:172px;height:128px">') + chu(f'left:18px;right:18px;top:{232 if wide else 260}px'); H = 612 if kn else 592 if wide else 606 if id == 'thuky' else 630; meo = '<i id="cat" style="right:4px;bottom:57px;width:128px;height:91px"></i>'
            chup(id, '', tone, H, 76 if pc else 62, than + meo, oc, NGHE[id])
        if {'the', 'kn'} & set(sys.argv): b.close(); return size, n
        nh = json.loads((R / f'web/anh/nhan-{size}.json').read_text()); pins, chan = nh['nhan'], nh['chan']; ph = uri((R / f'web/anh/phong-{size}-{n}.webp').read_bytes()); TT = {d[0]: d for d in (*DA, KN)}
        nhan = ''.join(f'<span class="ten {TT[id][2]} {id}" data-id="{id}" style="left:{(x + r if id == "rofa" else x) * 100}%;top:{(y if id == "rofa" else ny) * 100}%"><b>{TT[id][1] if pc else TT[id][1].replace(" Pixel", "")}</b></span>' for id, x, ny, r, y in pins)
        kpi = '<div class="kpi" style="{}"><div><strong>5 bàn</strong><span>Dự án đang làm</span></div><div><strong>1.000</strong><span>Hiệu ứng pixel</span></div><div><strong>1.100</strong><span>Âm thanh game</span></div></div>'
        if pc: than = f'<style>.kpi strong{{font-size:27px}}.kpi span{{font-size:13px}}</style><div class="phong" style="inset:0 0 76px"><img src="{ph}"><i class="mo"></i>{nhan}</div><div class="chu" style="left:32px;bottom:104px;width:380px"><h2 style="font-size:60px;margin:0">Trần Nhật<br>Thịnh</h2><p class="mt" style="font-size:16.5px;margin-top:14px">Ứng dụng AI và fullstack web. Mỗi bàn trong văn phòng này là một dự án mình đang làm.</p></div><div class="chu" style="right:32px;bottom:104px">' + kpi.format('gap:24px;border-top:1px solid var(--border-strong);padding-top:13px') + '</div><i id="cat" style="right:34px;bottom:167px;width:168px;height:119px"></i>'; H = 806
        else: than = f'<style>.kpi strong{{font-size:21px}}.kpi span{{font-size:11.5px}}</style><div class="phong" style="inset:0 0 92px"><img src="{ph}"><i class="mo"></i>{nhan}</div><div class="chu" style="left:18px;right:18px;top:292px"><h2 style="font-size:36px;margin:0">Trần Nhật<br>Thịnh</h2><p class="mt">Ứng dụng AI và fullstack web. Mỗi bàn trong văn phòng này là một dự án mình đang làm.</p>' + kpi.format('justify-content:space-between;margin-top:15px;padding-top:13px;border-top:1px solid var(--border)') + '</div><i id="cat" style="right:12px;top:296px;width:80px;height:57px"></i>'; H = 622
        chup('dau', 'dau', '', H, 76 if pc else 92, than, [o(k, t if pc else t.replace('web ', ''), s, 'chinh' if j == 0 else '') for j, (_, k, t, s, _u) in enumerate(DAU)], 'chao'); b.close()
    return size, n
if __name__ == '__main__':
    a = set(sys.argv[1:])  # python the.py [pc|dt] [sang|toi] [dau|the]: chỉ vẽ một phần
    with ProcessPoolExecutor(2) as x: print(*x.map(ve, [(s, d) for s in ('pc', 'dt') for d in (False, True) if (not a & {'pc', 'dt'} or s in a) and (not a & {'sang', 'toi'} or ('toi' if d else 'sang') in a)]))
