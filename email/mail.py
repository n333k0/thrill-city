#!/usr/bin/env python3
"""The thirty-six emails of Colour thrill: three for each identity (email/<id>-<list|open|lineup>.html), all on one grid.
  python3 mail.py                     writes the pages
  python3 mail.py stills [id ...]     photographs email/src-mail.html into thrill-city-logo-films/mail/ (tickets, signs, tape, row pictures)
  python3 mail.py headers [id-kind …] films the moving headers, 600 x 750, sixteen frames a second, into the same folder
localhost:8766 must be serving the RASA projects folder. The pictures live in the films repository so this one stays under the size limit."""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
D = os.path.dirname(os.path.abspath(__file__)); M = os.path.join(D, '../../thrill-city-logo-films/mail'); U = '../../thrill-city-logo-films/mail/'
F = "'Google Sans Flex','Archivo Black',Archivo,'Helvetica Neue',Arial,sans-serif"; T = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">'
KINDS = ['list', 'open', 'lineup']; TIERS = [('First wave', '[price]'), ('General', '[price]'), ('Front of the line', '[price]')]; STAGES = [('Stage 1', '[time]'), ('Stage 2', '[time]'), ('Stage 3', '[time]')]
SUB = {'list': ('You are on the list', 'You hear it first. One email, the moment presale opens.'), 'open': ('Presale is open', 'Your link is inside. The first wave goes first.'), 'lineup': ('The lineup is here', 'Every name, and the three stages they play.')}
K, W, PK, BL, YE, GR, OR = '#07060d', '#fff7e9', '#ff1090', '#055eff', '#ffd52f', '#8cff10', '#ff8336'
SPEC = 'linear-gradient(90deg,#9a4dff,#ff3ec8,#ff6a1f,#4cff3a,#1fd6ff)'
# paper, ink, button (ground, letters), rows (ground, letters), how wide the letters are
WAY = {
    'acid': dict(bg='#dcff1c', fg='#0b0a10', btn=('#0b0a10', '#dcff1c'), rows=[('#0b0a10', '#dcff1c'), ('#e2e2de', '#0b0a10'), ('#5a3dff', '#dcff1c'), ('#ff62b4', '#0b0a10')], wd=125),
    'chrome': dict(bg='#bcc3ca', fg='#0a0b0d', btn=('#0a0b0d', '#b9ff1c'), rows=[('#b9ff1c', '#0a0b0d'), ('#0a0b0d', '#b9ff1c'), ('#b9ff1c', '#0a0b0d'), ('#0a0b0d', '#b9ff1c')], wd=112),
    'headliners': dict(bg='#08070d', fg='#fff4e4', btn=('#ffd21f', '#08070d'), rows=[('#ffd21f', '#08070d'), ('#12d18e', '#08070d'), ('#ff8a2b', '#08070d'), ('#2946ff', '#fff4e4')], wd=88),
    'blocks': dict(bg=W, fg=K, btn=(PK, W), rows=[(YE, K), (BL, W), (GR, K), (OR, K)], wd=88),
    'spectrum': dict(bg='#060606', fg='#ffffff', btn=(SPEC, '#060606'), rows=[('#ffffff', '#060606'), (SPEC, '#060606'), ('#ffffff', '#060606'), (SPEC, '#060606')], wd=140),
    'two-ink': dict(ink={'list': ('#7a2cff', '#dcff2a'), 'open': ('#1f35ff', '#ffb7dd'), 'lineup': ('#6d767d', '#b4ff1f')}, wd=88),
    'slide': dict(bg='#060606', fg='#fdfcf6', btn=('#fdfcf6', '#060606'), rows=[('linear-gradient(90deg,#ff7a1a,#f43bd0)', '#060606'), ('linear-gradient(90deg,#d8ff3a,#35d96b)', '#060606'), ('linear-gradient(90deg,#f43bd0,#3a8bff)', '#060606'), ('linear-gradient(90deg,#35d96b,#3a8bff)', '#060606')], wd=118, round=1),
    'foil': dict(bg='#0a0a0f', fg='#f3f1fb', btn=('#f3f1fb', '#0a0a0f'), rows=[('#b7a6ff', '#0a0a0f'), ('#f3f1fb', '#0a0a0f'), ('#8ff0ff', '#0a0a0f'), ('#ffb3ea', '#0a0a0f')], wd=100),
    'dizzy': dict(bg='#ffffff', fg=K, btn=('#ff3b14', K), rows=[(K, '#ffffff'), ('#ff3b14', K), (K, '#ffffff'), ('#ff3b14', K)], wd=88),
    'giants': dict(bg=YE, fg=K, btn=(K, W), rows=[(PK, W), (GR, K), (BL, W), (OR, K)], wd=100),
    'mosaic': dict(bg=W, fg=K, btn=(PK, W), rows=[(YE, K), ('#a99bff', K), (GR, K), (BL, W)], wd=100),
    'patterns': dict(bg='#fff4e2', fg='#07060d', btn=('#07060d', '#ffd21f'), rows=[('#c8ff2e', '#07060d'), ('#ff3f92', '#07060d'), ('#35d9d0', '#07060d'), ('#ffd21f', '#07060d')], wd=100),
    'cube': dict(bg=W, fg=K, btn=(PK, W), rows=[(BL, W), (PK, W), (K, W), (OR, K)], wd=88),
}
flat = lambda c: c.split(',')[1] if 'gradient' in c else c
fill = lambda c: f'bgcolor="{flat(c)}" style="background:{c};' if 'gradient' in c else f'bgcolor="{c}" style="'


def theme(i, k):
    w = WAY[i]
    if 'ink' in w:
        a, b = w['ink'][k]
        return dict(bg=a, fg=b, btn=(b, a), rows=[(b, a), (a, b), (b, a), (a, b)], wd=w['wd'])
    return w


def page(i, k):
    t = theme(i, k); bg, fg = t['bg'], t['fg']; r = 'border-radius:99px;' if t.get('round') else ''; href = f'../colour/{i}/ticket/'; inv = f'../colour/invite/#of={i}'
    pic = lambda n, w, h, alt, to='': '<tr><td style="font-size:0">' + (f'<a href="{to}">' if to else '') + f'<img src="{U}{n}" width="{w}" height="{h}" alt="{alt}" style="width:100%;height:auto">' + ('</a>' if to else '') + '</td></tr>'
    say = lambda big, small='', pd='44px 28px 40px': f'<tr><td class="say" bgcolor="{bg}" align="center" style="padding:{pd};color:{fg};font:600 23px/1.36 {F}">' + (f'<b class="big" style="display:block;margin:0 0 12px;font:850 46px/1 {F};font-stretch:{t["wd"]}%">{big}</b>' if big else '') + small + '</td></tr>'
    btn = lambda s, to, pd='0 24px 40px': f'<tr><td bgcolor="{bg}" style="padding:{pd}">{T}<tr><td align="center" {fill(t["btn"][0])}{r}"><a class="go" href="{to}" style="display:block;padding:33px 12px;font:850 32px/1 {F};font-stretch:{t["wd"]}%;color:{t["btn"][1]};text-decoration:none">{s}</a></td></tr></table></td></tr>'

    def row(n, name, val):
        g, c = t['rows'][n % len(t['rows'])]; im = f'<img src="{U}{i}-t{n}{k if i == "two-ink" else ""}.jpg" width="112" height="112" alt="" class="ti" style="width:112px;height:112px;{r}">'
        body = f'<td width="112" class="tw" style="font-size:0">{im}</td><td class="nm" style="padding:0 0 0 22px;font:850 32px/1.02 {F};font-stretch:{min(t["wd"], 104)}%;color:{c}">{name}</td><td class="vl" align="right" style="padding:0 26px 0 12px;font:800 28px/1 {F};color:{c};white-space:nowrap">{val}</td>'
        return f'<tr><td bgcolor="{bg}" style="padding:4px 14px">{T}<tr><td {fill(g)}{r}">{T}<tr>{body}</tr></table></td></tr></table></td></tr>' if r else f'<tr><td {fill(g)}">{T}<tr>{body}</tr></table></td></tr>'
    tape = pic(f'{i}-tape.jpg', 600, 60, ''); gap = f'<tr><td bgcolor="{bg}" height="40" style="font-size:0;line-height:0">&nbsp;</td></tr>'
    B = {'list': [say('', 'We write once, the moment presale opens. <br>Your link will be inside.', '40px 28px'), pic(f'{i}-ticket.jpg', 600, 390, 'A ticket with your name on it, front and back', inv), say('Put your name on it', 'Make your ticket now. <br>Then send one to a friend.'), btn('Make my ticket', href), tape],
         'open': [say('', 'You signed up, so your link works <br>before the public sale.', '40px 28px 30px'), btn('Get tickets', href), *[row(n, a, b) for n, (a, b) in enumerate(TIERS)], say('', 'Prices plus fees. Presale closes [date].', '34px 28px'), pic(f'{i}-open.jpg', 600, 310, 'You go first', href)],
         'lineup': [*[row(n, a, b) for n, (a, b) in enumerate(STAGES)], say('', 'Three stages, one night. <br>Your ticket works for all of them.', '40px 28px 30px'), btn('Get tickets', href), pic(f'{i}-lineup.jpg', 600, 310, 'Bring a friend', inv), say('', f'<a href="{inv}" style="color:{fg};font-weight:800;text-decoration:underline">Send them an invitation</a>', '34px 28px')]}[k]
    title, pre = SUB[k]; who = 'Performers from 2025, until the lineup is out. <br>' if i in ('headliners', 'mosaic') else ''
    return f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>{title}</title>
<link href="https://fonts.googleapis.com/css2?family=Google+Sans+Flex:wdth,wght@25..151,1..1000&display=swap" rel="stylesheet">
<style>body{{margin:0;padding:0;background:{K}}} img{{border:0;display:block;max-width:100%}} .say{{text-wrap:balance}} @media (max-width:620px){{ .w{{width:100%!important}} .say{{font-size:18px!important}} .big{{font-size:34px!important;text-wrap:balance}} .go{{font-size:25px!important;padding:28px 10px!important}} .tw{{width:84px!important}} .ti{{width:84px!important;height:84px!important}} .nm{{font-size:22px!important;padding-left:14px!important}} .vl{{font-size:20px!important;padding-right:16px!important}} }}</style></head>
<body style="margin:0;padding:0;background:{K}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">{pre}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="{K}"><tr><td align="center">
<table role="presentation" class="w" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px">
<tr><td align="center" bgcolor="{K}" style="padding:22px 0 20px"><img src="../brand/logo/thrill-city-480.png" width="98" height="80" alt="Thrill City" style="width:98px;height:80px"></td></tr>
<tr><td style="font-size:0"><img src="{U}{i}-{k}.gif" width="600" height="750" alt="{title}" style="width:100%;height:auto"></td></tr>
{chr(10).join(B)}
<tr><td class="ft" align="center" bgcolor="{K}" style="padding:30px 24px 34px;font:500 14px/1.55 {F};color:{W};text-wrap:balance">{who}May 1, 2027, date to be confirmed. <br>Los Angeles. 21 and over. <br>Internal preview. Unsubscribe link goes here.</td></tr>
</table></td></tr></table>
</body></html>
'''


def shoot(jobs, tag):
    if not jobs:
        return
    tmp = os.environ.get('TMPDIR', '/tmp') + '/tc-mail'; os.makedirs(tmp, exist_ok=True)

    def go(n):
        p = f'{tmp}/{tag}{n}.json'; json.dump(jobs[n::2], open(p, 'w'))
        r = subprocess.run(['node', D + '/../tools/batch.mjs', p], capture_output=True, text=True); bad = [l for l in (r.stdout + r.stderr).split('\n') if l.strip() and not l.startswith('ok')]
        if bad: print('\n'.join(bad[:12]))
    with ThreadPoolExecutor(2) as ex: list(ex.map(go, range(2)))


SRC = 'http://localhost:8766/thrill-city/email/src-mail.html?'; what, only = (sys.argv + [''])[1], sys.argv[2:]
if what == 'stills':
    os.makedirs(M, exist_ok=True); J = []
    for i in only or WAY:
        for n, w, h in [('ticket', 1200, 780), ('open', 1200, 620), ('lineup', 1200, 620), ('tape', 1200, 120), *[(f't{j}{x}', 240, 240) for j in range(3 if i == 'two-ink' else 4) for x in (('open', 'lineup') if i == 'two-ink' else ('',))]]:
            c = '&bg=' + theme(i, 'list')['rows'][2 if i not in ('spectrum', 'slide') else 0][0].replace('#', '%23') if n == 'ticket' and 'gradient' not in theme(i, 'list')['rows'][2][0] else ''; J.append(dict(url=f'{SRC}i={i}-{n}{c}', w=w, h=h, out=f'{M}/{i}-{n}.jpg', wait=60, q=82))
    shoot(J, 's')
elif what == 'headers':
    from PIL import Image
    os.makedirs(M, exist_ok=True); N = 48; tmp = os.environ.get('TMPDIR', '/tmp') + '/tc-mail'; L = only or [f'{i}-{k}' for i in WAY for k in KINDS]
    for g in L:
        if 'again' not in os.environ.get('MAIL', ''): shoot([dict(url=f'{SRC}g={g}&n={N}&from={a}&to={a + 24}', w=3600, h=3000, out=f'{tmp}/{g}-{a}.png', wait=80) for a in (0, 24)], 'h' + g); os.makedirs(f'{tmp}/{g}', exist_ok=True)
        for a in (0, 24):  # the loop starts on its fullest frame: some inboxes only show the first one
            I = Image.open(f'{tmp}/{g}-{a}.png').convert('RGB')
            if any(max(c for c, _ in I.crop(((n % 6) * 600, n // 6 * 750, (n % 6 + 1) * 600, (n // 6 + 1) * 750)).resize((60, 75)).getcolors(5000)) > 4200 for n in range(24)): sys.exit(f'{g}: an empty frame in {a}-{a + 24}, film it again')
            for n in range(24): I.crop(((n % 6) * 600, n // 6 * 750, (n % 6 + 1) * 600, (n // 6 + 1) * 750)).save(f'{tmp}/{g}/{(a + n - 21) % N:02d}.png')
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-framerate', '16', '-i', f'{tmp}/{g}/%02d.png', '-vf', f'split[a][b];[a]palettegen=max_colors={256 if g.startswith("foil") else 64}:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', '-loop', '0', f'{M}/{g}.gif'], check=True); print(g, os.path.getsize(f'{M}/{g}.gif') // 1024, 'KB', flush=True)
else:
    for i in WAY:
        for k in KINDS: open(f'{D}/{i}-{k}.html', 'w').write(page(i, k))
    print(len(WAY) * 3, 'emails')
