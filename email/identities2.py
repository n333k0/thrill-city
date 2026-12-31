#!/usr/bin/env python3
"""The emails of the other eight identities (email/<id>-<list|open|lineup>.html): three each, every identity with a structure of its own.
python3 identities2.py          writes the pages
python3 identities2.py pictures photographs email/src-frames.html (localhost:8766 must be serving the RASA projects folder): stills into email/img/, moving headers into email/gif/"""
import json, os, re, subprocess, sys
D = os.path.dirname(os.path.abspath(__file__)); GIF = os.path.join(D, 'gif'); F = "'Google Sans Flex','Archivo Black',Archivo,'Helvetica Neue',Arial,sans-serif"
T = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">'
LINE = [('Opening Set', '21:00'), ('Local Hero', '22:30'), ('Special Guest', '00:00'), ('Headliner One', '01:30')]
SUB = {'list': ('You are on the list', 'You hear it first. One email, the moment presale opens.'), 'open': ('Presale is open', 'Your link is inside. The first wave goes first.'), 'lineup': ('The lineup is here', 'Three stages. Every name, with its time.')}
K, W, PK, BL, YE, GR, OR = '#07060d', '#fff7e9', '#ff1090', '#055eff', '#ffd52f', '#8cff10', '#ff8336'
tr = lambda c, bg='', st='': f'<tr><td{f" bgcolor={chr(34)}{bg}{chr(34)}" if bg else ""} style="{st}">{c}</td></tr>'
im = lambda n, w, h, alt='': f'<img src="img/{n}.jpg" width="{w}" height="{h}" alt="{alt}" style="width:100%;height:auto">'
big = lambda t, bg, fg, s=42, al='left', wd=112, pd='34px 28px 10px': tr(f'<span class="sx">{t}</span>' if wd > 150 else t, bg, f'padding:{pd};font:850 {s}px/1.02 {F};font-stretch:{wd}%;color:{fg};text-align:{al}')
txt = lambda t, bg, fg, al='left', pd='8px 28px 30px': tr(t, bg, f'padding:{pd};font:600 19px/1.45 {F};color:{fg};text-align:{al}')
link = lambda t, h, fg, pd=24, s=21: f'<a href="{h}" style="display:block;padding:{pd}px;font:800 {s}px/1 {F};font-stretch:112%;color:{fg};text-decoration:none;text-align:center">{t}</a>'
gap = lambda h, bg: f'<tr><td bgcolor="{bg}" height="{h}" style="font-size:0;line-height:0">&nbsp;</td></tr>'
cols = lambda cells: f'<tr><td style="font-size:0">{T}<tr>{"".join(cells)}</tr></table></td></tr>'
WAIT = 'Performers from 2025, until the lineup is out.'

def blocks():
    B = '../colour/blocks/ticket/'; pal = [YE, PK, GR, OR, BL]; on = lambda c: W if c in (BL, PK) else K
    def row(i, t, r, bg, flip=0, h=112): a = f'<td class="tl" width="112" style="font-size:0">{im(f"bl-{i % 6}", 112, 112)}</td>'; b = f'<td bgcolor="{bg}" style="padding:0 22px;font:850 30px/1.02 {F};font-stretch:88%;color:{on(bg)}">{t}<span style="display:block;margin-top:5px;font:600 16px/1.3 {F}">{r}</span></td>'; return cols([b, a] if flip else [a, b])
    btn = lambda t: tr(link(t, B, W, 30, 25), PK)
    return {'list': [row(0, 'We write once', 'The moment presale opens, with your link inside.', YE), row(1, 'Build your ticket', 'Tap any square. It becomes the next shape.', BL, 1), row(2, 'Post it as a Story', 'It saves at the right size.', GR), btn('Build my ticket')],
      'open': [big('You go first.', YE, K), txt('Your link works before tickets go <br>on public sale.', YE, K), btn('Get tickets'), row(3, 'First wave', '[price] plus fees. Gone when it is gone.', W), row(4, 'General', '[price] plus fees.', OR, 1), row(5, 'Front of the line', '[price] plus fees. One faster gate.', GR), big('Presale closes [date]', K, W, 24, 'center', 112, '28px')],
      'lineup': [*[row(i, n, h, pal[i], i % 2) for i, (n, h) in enumerate(LINE)], btn('Get tickets')]}, K, W
def spectrum():
    B = '../colour/spectrum/ticket/'; beam = 'background:linear-gradient(90deg,#9a4dff,#ff3ec8,#ff6a1f,#4cff3a,#1fd6ff)'; line = tr(im('sp-line', 600, 24), K, 'padding:0;font-size:0'); X = '#060606'
    btn = lambda t: tr(f'<div style="{beam}">{link(t, B, X, 28, 24)}</div>', X, 'padding:16px 28px 40px'); two = lambda a, b: tr(f'{T}<tr><td class="pr" style="padding:20px 0;font:850 28px/1 {F};font-stretch:125%;color:#fff">{a}</td><td class="pr" align="right" style="padding:20px 0;font:700 20px/1 {F};color:#fff">{b}</td></tr></table><div style="height:3px;font-size:0;{beam}">&nbsp;</div>', X, 'padding:0 28px')
    return {'list': [big('We write once.', X, '#fff', 46, 'left', 151), txt('The moment presale opens, <br>with your link inside.', X, '#fff'), tr(im('sp-bars', 600, 130), X, 'font-size:0'), big('Now light up <br>your name.', X, '#fff', 38, 'left', 151), btn('Make my ticket')],
      'open': [btn('Get tickets'), txt('You signed up, so this works before <br>the public sale.', X, '#fff'), two('First wave', '[price] plus fees'), two('General', '[price] plus fees'), two('Front of the line', '[price] plus fees'), big('Closes [date].', X, '#fff', 40, 'left', 151, '40px 28px 34px')],
      'lineup': [*[two(n, h) for n, h in LINE], gap(26, X), btn('Get tickets')]}, X, '#fff'
def two_ink():
    B = '../colour/two-ink/ticket/'; P = {'list': ('#7a2cff', '#dcff2a'), 'open': ('#1f35ff', '#ffb7dd'), 'lineup': ('#6d767d', '#b4ff1f')}; P = json.loads(os.environ.get('INKS', 'null')) or P
    def half(n, t, p, a, b, flip=0): x = f'<td class="h" width="50%" style="font-size:0">{im(n, 300, 300)}</td>'; y = f'<td class="h" width="50%" valign="middle" bgcolor="{a}" style="padding:24px;font:600 18px/1.4 {F};color:{b}"><b style="display:block;margin-bottom:8px;font:850 36px/1 {F};font-stretch:88%">{t}</b>{p}</td>'; return cols([y, x] if flip else [x, y])
    btn = lambda t, a, b: tr(f'{T}<tr><td bgcolor="{b}">{link(t, B, a, 30, 25)}</td></tr></table>', a, 'padding:22px 28px 36px')
    (a, b), (c, d), (e, f) = P['list'], P['open'], P['lineup']; ln = lambda n, h: tr(f'{T}<tr><td class="pr" style="padding:20px 0;border-top:3px solid {f};font:850 30px/1 {F};font-stretch:88%;color:{f}">{n}</td><td class="pr" align="right" style="padding:20px 0;border-top:3px solid {f};font:750 22px/1 {F};color:{f}">{h}</td></tr></table>', e, 'padding:0 28px')
    pr = lambda n, x: tr(f'{T}<tr><td class="pr" style="padding:20px 0;border-top:3px solid {d};font:850 27px/1 {F};font-stretch:88%;color:{d}">{n}</td><td class="pr" align="right" style="padding:20px 0;border-top:3px solid {d};font:750 18px/1 {F};color:{d}">{x}</td></tr></table>', c, 'padding:0 28px')
    return {'list': [half('ti-0', 'We write once', 'The moment presale opens, with your link inside.', a, b), half('ti-3', 'Two inks, <br>one shape', 'Pick yours and put your name on it.', a, b, 1), btn('Make my ticket', a, b)],
      'open': [half('ti-1', 'You go first', 'Your link works before tickets go on public sale.', c, d), btn('Get tickets', c, d), pr('First wave', '[price] plus fees'), pr('General', '[price] plus fees'), pr('Front of the line', '[price] plus fees'), big('Closes [date]', c, d, 26, 'center', 88, '26px')],
      'lineup': [*[ln(n, h) for n, h in LINE], btn('Get tickets', e, f)]}, {'list': a, 'open': c, 'lineup': e}, {'list': b, 'open': d, 'lineup': f}
def slide():
    B = '../colour/slide/ticket/'; C = ['#ff7a1a', '#f43bd0', '#3a8bff', '#35d96b', '#d8ff3a']; X, Y = '#060606', '#fdfcf6'
    def bar(t, r, i, w=68): return tr(f'{T}<tr><td class="pr" width="{w}%" height="66" style="height:66px;border-radius:99px;background:linear-gradient(90deg,{C[i % 5]},{C[(i + 2) % 5]});padding:0 26px;font:850 24px/1 {F};font-stretch:118%;color:{X}">{t}</td><td width="8" style="font-size:0">&nbsp;</td><td class="pr" height="66" align="center" style="height:66px;border-radius:99px;background:{C[(i + 3) % 5]};padding:0 10px;font:800 19px/1 {F};color:{X}">{r}</td></tr></table>', X, 'padding:4px 14px')
    btn = lambda t: tr(f'<div style="border-radius:99px;background:{Y}">{link(t + " &rarr;", B, X, 27, 25)}</div>', X, 'padding:16px 14px 30px'); mid = lambda t: txt(t, X, Y, 'center', '26px 28px')
    return {'list': [mid('One email, the moment presale opens. <br>Your link is inside it.'), bar('Your name', 'here', 3), bar('Your ticket', 'here', 0, 58), bar('Your Story', 'here', 2, 74), btn('Make my ticket')],
      'open': [btn('Get tickets'), bar('First wave', '[price]', 1), bar('General', '[price]', 3, 58), bar('Front of the line', '[price]', 0, 72), mid('You signed up, so your link works first. <br>Prices plus fees. Presale closes [date].')],
      'lineup': [gap(14, X), *[bar(n, h, i, [74, 66, 60, 70][i]) for i, (n, h) in enumerate(LINE)], btn('Get tickets')]}, X, Y
def foil():  # img/fo-2.jpg is the top half of the foil ground with zigzags, cut by hand
    B = '../colour/foil/ticket/'; X, Y = '#0a0a0f', '#f3f1fb'; sheet = lambda c, pd='30px 28px': f'<tr><td bgcolor="{X}" style="padding:7px 18px">{T}<tr><td bgcolor="#e4dcff" background="img/fo-2.jpg" style="background:#e4dcff url(img/fo-2.jpg) center/cover;padding:{pd};font:600 18px/1.4 {F};color:{X}">{c}</td></tr></table></td></tr>'; b = lambda t, s=31: f'<b style="display:block;margin-bottom:6px;font:850 {s}px/1.04 {F};font-stretch:100%">{t}</b>'
    btn = lambda t: tr(f'{T}<tr><td bgcolor="{X}" style="border:3px solid {Y}">{link(t, B, Y, 24, 22)}</td></tr></table>', X, 'padding:14px 18px 30px'); two = lambda n, h: sheet(f'{T}<tr><td class="pr" style="font:850 27px/1 {F};color:{X}">{n}</td><td class="pr" align="right" style="font:750 20px/1 {F};color:{X}">{h}</td></tr></table>', '26px 24px')
    return {'list': [sheet(b('We write once') + 'The moment presale opens, <br>with your link inside.'), tr(im('fo-0', 600, 150), X, 'padding:7px 0;font-size:0'), sheet(b('Tilt your ticket') + 'Pick a sign, add your name and move it. The light bends.'), btn('Make my ticket')],
      'open': [btn('Get tickets'), sheet(b('First wave') + '[price] plus fees. Gone when it is gone.'), sheet(b('General') + '[price] plus fees.'), sheet(b('Front of the line') + '[price] plus fees. One faster gate.'), txt('Your link works before the public sale. <br>Presale closes [date].', X, Y, 'center', '22px 28px')],
      'lineup': [gap(7, X), *[two(n, h) for n, h in LINE], btn('Get tickets')]}, X, Y
def dizzy():
    B = '../colour/dizzy/ticket/'; H = '#ff3b14'; ch = tr(im('di-0', 600, 100), K, 'font-size:0'); wv = tr(im('di-1', 600, 120), K, 'font-size:0'); btn = lambda t: tr(link(t, B, K, 30, 25), H); two = lambda i, n, h: tr(f'{T}<tr><td class="pr" style="padding:23px 0;font:900 30px/1 {F};font-stretch:88%;color:{[K, "#fff"][i % 2]}">{n}</td><td class="pr" align="right" style="padding:23px 0;font:750 20px/1 {F};color:{[K, "#fff"][i % 2]}">{h}</td></tr></table>', ['#ffffff', K][i % 2], 'padding:0 28px')
    return {'list': [big('One email. <br>One link.', '#ffffff', K, 48, 'left', 88), txt('It comes the moment presale opens. <br>You get it first.', '#ffffff', K), wv, big('How dizzy <br>do you want it?', K, '#fff', 40, 'left', 88), txt('Your name goes on the ticket. <br>You decide how much it moves.', K, '#fff'), btn('Make my ticket')],
      'open': [btn('Get tickets'), two(0, 'First wave', '[price] plus fees'), two(1, 'General', '[price] plus fees'), two(2, 'Front of the line', '[price] plus fees'), ch, txt('Your link works before the public sale. <br>Presale closes [date].', K, '#fff', 'center', '30px 28px')],
      'lineup': [*[two(i, n, h) for i, (n, h) in enumerate(LINE)], btn('Get tickets'), wv]}, K, '#fff'
def giants():
    B = '../colour/giants/ticket/'; N = ['Climb', 'Scream', 'Spin']; vote = cols([f'<td width="33.33%" style="font-size:0"><a href="{B}" style="display:block;text-decoration:none">{im(f"gi-{i}", 200, 240, n)}<span style="display:block;padding:17px 4px;background:{K};font:800 21px/1 {F};color:{W};text-align:center">{n}</span></a></td>' for i, n in enumerate(N)]); btn = lambda t, bg=YE: tr(f'{T}<tr><td bgcolor="{K}">{link(t, B, W, 28, 24)}</td></tr></table>', bg, 'padding:20px 28px 34px'); bar = lambda t, r, bg, fg=K: tr(f'{T}<tr><td class="pr" style="padding:23px 0;font:850 28px/1 {F};color:{fg}">{t}</td><td class="pr" align="right" style="padding:23px 0;font:750 19px/1 {F};color:{fg}">{r}</td></tr></table>', bg, 'padding:0 28px')
    return {'list': [big('Pick your thrill.', YE, K, 46, 'center', 100), txt('Tap one. It goes on your ticket, <br>next to your name.', YE, K, 'center'), vote, txt('We write again once, <br>the moment presale opens.', YE, K, 'center', '30px 28px')],
      'open': [btn('Get tickets', BL), bar('First wave', '[price] plus fees', YE), bar('General', '[price] plus fees', PK, W), bar('Front of the line', '[price] plus fees', GR), vote, txt('Your link works before the public sale. <br>Presale closes [date].', W, K, 'center', '28px')],
      'lineup': [*[bar(n, h, [YE, PK, GR, OR][i], [K, W, K, K][i]) for i, (n, h) in enumerate(LINE)], vote, btn('Get tickets', W)]}, K, W
def mosaic():
    B = '../colour/mosaic/ticket/'; L = f'1.5px solid {K}'; box = lambda c, pd='24px': tr(c, W, f'padding:{pd};border:{L};border-top:0;font:600 18px/1.45 {F};color:{K}'); h = lambda t: f'<b style="display:block;margin-bottom:8px;font:850 38px/1 {F};font-stretch:112%;color:{PK}">{t}</b>'; btn = lambda t: tr(link(t, B, W, 30, 24), PK)
    def slot(i, n, t, flip): c = f'<td class="tl" width="110" style="font-size:0">{im(f"mo-{i}", 110, 110, "A performer from 2025")}</td>'; hr = f'<td class="tl" width="110" bgcolor="{K}" align="center" style="font:700 21px/1 {F};color:{W}">{t}</td>'; nm = f'<td bgcolor="{[W, YE, W, "#a99bff"][i]}" style="padding:0 20px;font:850 29px/1.04 {F};font-stretch:88%;color:{K}">{n}</td>'; return cols([hr, nm, c] if flip else [c, nm, hr])
    tiles = cols([f'<td width="25%" style="font-size:0">{im(f"mt-{i}", 150, 150)}</td>' for i in range(4)]); pr = lambda n, p: box(f'{T}<tr><td class="pr" style="font:850 25px/1 {F};color:{K}">{n}</td><td class="pr" align="right" style="font:700 18px/1 {F};color:{K}">{p}</td></tr></table>', '21px 24px')
    return {'list': [box(h('We write once.') + 'The moment presale opens, <br>with your link inside.', '30px 24px'), box(h('Your poster.') + 'Pick a performer, add your name <br>and post it.', '30px 24px'), btn('Make my poster'), tiles, box(WAIT, '16px 24px')],
      'open': [btn('Get tickets'), box('Your link works before tickets go on public sale.'), pr('First wave', '[price] plus fees'), pr('General', '[price] plus fees'), pr('Front of the line', '[price] plus fees'), tiles, box('Presale closes [date].')],
      'lineup': [*[slot(i, n, t, i % 2) for i, (n, t) in enumerate(LINE)], btn('Get tickets'), box(WAIT, '16px 24px')]}, K, W
ALL = {'blocks': blocks, 'spectrum': spectrum, 'two-ink': two_ink, 'slide': slide, 'foil': foil, 'dizzy': dizzy, 'giants': giants, 'mosaic': mosaic}
if 'pictures' in sys.argv:
    from PIL import Image
    tmp = os.environ.get('TMPDIR', '/tmp') + '/tc-mail'; os.makedirs(tmp, exist_ok=True); os.makedirs(GIF, exist_ok=True); U = 'http://localhost:8766/thrill-city/email/src-frames.html?'; J = []; only = [a for a in sys.argv[2:]]
    S = [('bl-%d' % i, 240, 240) for i in range(6)] + [('sp-line', 1200, 48), ('sp-bars', 1200, 260)] + [('ti-%d' % i, 600, 600) for i in range(4)] + [('sl-bars', 1200, 300), ('fo-0', 1200, 300), ('fo-1', 1200, 360), ('di-0', 1200, 200), ('di-1', 1200, 240)] + [('gi-%d' % i, 400, 480) for i in range(3)] + [('mo-%d' % i, 300, 300) for i in range(4)] + [('mt-%d' % i, 240, 240) for i in range(4)]
    if not only or only == ['stills']: J += [dict(url=U + 'two=' + n, w=w, h=h, out=f'{D}/img/{n}.jpg', wait=60, q=84) for n, w, h in S]
    G = [f'{i}-{k}' for i in ALL for k in SUB if not only or f'{i}-{k}' in only or i in only]; J += [dict(url=f'{U}k={g}&z=600', w=3600, h=2400, out=f'{tmp}/{g}.png', wait=80) for g in G]
    json.dump(J, open(tmp + '/jobs.json', 'w')); subprocess.run(['node', D + '/../tools/batch.mjs', tmp + '/jobs.json'], check=True)
    for g in G:
        I = Image.open(f'{tmp}/{g}.png').convert('RGB'); os.makedirs(f'{tmp}/{g}', exist_ok=True)
        for n in range(24): I.crop(((n % 6) * 600, n // 6 * 600, (n % 6 + 1) * 600, (n // 6 + 1) * 600)).save(f'{tmp}/{g}/{n:02d}.png')
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-framerate', '8', '-i', f'{tmp}/{g}/%02d.png', '-vf', 'split[a][b];[a]palettegen=max_colors=96:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', '-loop', '0', f'{GIF}/{g}.gif'], check=True); print(g, os.path.getsize(f'{GIF}/{g}.gif') // 1024, 'KB')
    sys.exit()
for i, fn in ALL.items():
    E, pages, fgs = fn()
    for k, body in E.items():
        page, fg = (pages[k], fgs[k]) if isinstance(pages, dict) else (pages, fgs); title, pre = SUB[k]; body = '\n'.join(body)
        open(f'{D}/{i}-{k}.html', 'w').write(f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>{title}</title>
<link href="https://fonts.googleapis.com/css2?family=Google+Sans+Flex:wdth,wght@25..151,1..1000&display=swap" rel="stylesheet">
<style>body{{margin:0;padding:0;background:{page}}} img{{border:0;display:block;max-width:100%}} @media (max-width:620px){{ br{{display:none}} td,p,h1,h2,div{{text-wrap:balance}} .ft br{{display:inline}} .pr{{font-size:16px!important;white-space:nowrap}} .w{{width:100%!important}} .h{{display:block!important;width:auto!important}} .tl{{width:84px!important}} .sx{{font-size:30px!important}} }}</style></head>
<body style="margin:0;padding:0;background:{page}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">{pre}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="{page}"><tr><td align="center">
<table role="presentation" class="w" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px">
<tr><td style="font-size:0"><img src="gif/{i}-{k}.gif" width="600" height="600" alt="{title}" style="width:100%;height:auto"></td></tr>
{body}
<tr><td class="ft" bgcolor="{page}" style="padding:28px;font:500 14px/1.5 {F};color:{fg};text-align:center">Thrill City. May 1, 2027, date to be confirmed. Los Angeles. 21 and over. <br>Internal preview. Unsubscribe link goes here.</td></tr>
</table></td></tr></table>
</body></html>
''')
print('24 emails')
