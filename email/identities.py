#!/usr/bin/env python3
"""The nine emails of Acid, Chrome and Headliners (email/<id>-<list|open|lineup>.html). Each identity has a structure of its own.
Headers and pictures are photographed from email/src-frames.html (colour/tickets.js draws them) into email/img/."""
import os
D = os.path.dirname(os.path.abspath(__file__)); F = "'Google Sans Flex','Archivo Black',Archivo,'Helvetica Neue',Arial,sans-serif"
T = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">'
LINE = [('Headliner One', '22:30'), ('Special Guest', '21:00'), ('Local Hero', '19:30'), ('Opening Set', '18:00')]
SUB = {'list': ('You are on the list', 'You hear it first. One email, the moment presale opens.', 'You are in'), 'open': ('Presale is open', 'Your link is inside. The first wave goes first.', 'Presale is open'), 'lineup': ('The lineup is here', 'Three stages. Every name, with its time.', 'The lineup, name by name')}

# Acid: one left-aligned column, strips of tape and checks between the parts
Y, V, K, G = '#dcff1c', '#5a3dff', '#0b0a10', '#e2e2de'
def checks(a, b): return ''.join(f'<tr><td>{T}<tr>' + ''.join(f'<td width="5%" height="15" bgcolor="{(a, b)[(i + r) % 2]}" style="font-size:0;line-height:0">&nbsp;</td>' for i in range(20)) + '</tr></table></td></tr>' for r in (0, 1))
def a_big(t, bg=Y, fg=K, s=40): return f'<tr><td bgcolor="{bg}" style="padding:30px 28px 10px;font:800 {s}px/1.02 {F};font-stretch:125%;color:{fg}">{t}</td></tr>'
def a_txt(t, bg=Y, fg=K): return f'<tr><td bgcolor="{bg}" style="padding:8px 28px 30px;font:600 19px/1.45 {F};color:{fg}">{t}</td></tr>'
def a_tape(t, r, bg=K, fg=Y): return f'<tr><td class="pr" bgcolor="{bg}">{T}<tr><td class="pr" style="padding:18px 0 18px 28px;font:800 24px/1.1 {F};font-stretch:120%;color:{fg}">{t}</td><td class="pr" align="right" style="padding:18px 28px 18px 12px;font:800 24px/1.1 {F};color:{fg}">{r}</td></tr></table></td></tr>'
def a_btn(t, h, bg=Y, b=K, fg=Y): return f'<tr><td bgcolor="{bg}" style="padding:6px 28px 34px">{T}<tr><td bgcolor="{b}"><a href="{h}" style="display:block;padding:24px;font:800 22px/1 {F};font-stretch:118%;color:{fg};text-decoration:none">{t} &rarr;</a></td></tr></table></td></tr>'
ACID = {'list': [a_big('We write once.'), a_txt('The moment presale opens, with your link inside. <br>Before anyone else.'), checks(K, Y), a_big('Your name, <br>stretched.', V, Y), a_txt('Write it on a ticket and pull it as wide as you like. <br>Then post it.', V, Y), a_btn('Make my ticket', '../colour/acid/ticket/', V, Y, K)],
 'open': [a_big('You go first.', V, Y), a_txt('You signed up, so this link works <br>before tickets go on public sale.', V, Y), a_btn('Get tickets', '../colour/acid/ticket/', V, Y, K), checks(K, V), a_tape('First wave', '[price] plus fees', Y, K), a_tape('General', '[price] plus fees', K, Y), a_tape('Front of the line', '[price] plus fees', Y, K), checks(K, Y), a_big('Presale closes [date]', K, Y, 26), a_txt('Gone when it is gone.', K, Y)],
 'lineup': [a_big('Three stages. <br>One night.', G), a_txt('Here is who plays, and when.', G), *[a_tape(n, h, *[(K, Y), (Y, K), (V, Y), ('#ff62b4', K)][i]) for i, (n, h) in enumerate(LINE)], checks(K, G), a_big('Bring someone.', G), a_btn('Get tickets', '../colour/acid/ticket/', G)]}

# Chrome: cards on cool grey, square lettering, a charm in every card
S, L, C = '#bcc3ca', '#b9ff1c', '#0a0b0d'
def c_px(n, alt): return f'<tr><td bgcolor="{S}" align="center" style="padding:34px 20px 14px"><img src="img/px-{n}.png" width="520" alt="{alt}" style="width:100%;max-width:520px;height:auto;font:800 30px/1 {F};color:{C}"></td></tr>'
def c_txt(t): return f'<tr><td bgcolor="{S}" align="center" style="padding:28px 44px 6px;font:600 19px/1.45 {F};color:{C}">{t}</td></tr>'
def c_card(ch, t, p, bg=L, fg=C): return f'<tr><td bgcolor="{S}" style="padding:7px 20px">{T}<tr><td width="180" bgcolor="{bg}" style="font-size:0"><img src="img/charm-{ch}.jpg" width="180" height="180" alt="" style="width:180px;height:180px"></td><td bgcolor="{bg}" style="padding:16px 20px 16px 10px;font:600 17px/1.4 {F};color:{fg}"><b style="display:block;font:800 25px/1.08 {F};font-stretch:112%;margin-bottom:6px">{t}</b>{p}</td></tr></table></td></tr>'
def c_btn(t, h): return f'<tr><td bgcolor="{S}" style="padding:16px 20px 34px">{T}<tr><td align="center" bgcolor="{C}"><a href="{h}" style="display:block;padding:24px;font:800 20px/1 {F};font-stretch:112%;color:{L};text-decoration:none">{t}</a></td></tr></table></td></tr>'
def c_row(ns): return f'<tr><td bgcolor="{S}" style="padding:7px 13px">{T}<tr>' + ''.join(f'<td width="33.3%" style="padding:0 7px;font-size:0"><img src="img/charm-{n}.jpg" width="177" alt="" style="width:100%;height:auto"></td>' for n in ns) + '</tr></table></td></tr>'
CHROME = {'list': [c_txt('We write once, the moment presale opens, <br>with your link inside.'), c_px('pick', 'Pick a charm'), c_row(['star', 'flower', 'knot']), c_txt('There are six. Turn one, put your name next to it <br>and keep the ticket.'), c_btn('Pick mine', '../colour/chrome/ticket/')],
 'open': [c_txt('You signed up, so your link works before <br>tickets go on public sale.'), c_btn('Get tickets', '../colour/chrome/ticket/'), c_px('two', 'Two ways in'), c_card('star', 'First wave', '[price] plus fees. Gone when it is gone.'), c_card('cherry', 'Front of the line', '[price] plus fees. One faster gate.', C, L), c_txt('Presale closes [date].'), f'<tr><td bgcolor="{S}" height="34" style="font-size:0;line-height:0">&nbsp;</td></tr>'],
 'lineup': [c_px('stages', 'Three stages'), *[c_card(['star', 'bolt', 'flower', 'heart'][i], n, h, *[(L, C), (C, L)][i % 2]) for i, (n, h) in enumerate(LINE)], c_btn('Get tickets', '../colour/chrome/ticket/')]}

# Headliners: a wall of performers and names, side swapped on every row
R, B, M, N, O, P, I = '#ff2e63', '#2946ff', '#ffd21f', '#12d18e', '#ff8a2b', '#fff4e4', '#08070d'
def h_row(i, t, p, bg, fg=I, flip=0):
    a = f'<td class="h" width="50%" valign="top" style="font-size:0"><img src="img/performer-{i}.jpg" width="300" height="220" alt="A performer from 2025" style="width:100%;height:auto"></td>'; b = f'<td class="h" width="50%" valign="middle" bgcolor="{bg}" style="padding:20px 24px;font:600 18px/1.4 {F};color:{fg}"><b style="display:block;font:900 32px/1 {F};font-stretch:85%;text-transform:uppercase;margin-bottom:8px">{t}</b>{p}</td>'
    return f'<tr><td bgcolor="{bg}">{T.replace("<table", "<table dir=" + chr(34) + "rtl" + chr(34)) if flip else T}<tr>{a}{b.replace("<td ", "<td dir=" + chr(34) + "ltr" + chr(34) + " ", 1)}</tr></table></td></tr>'
def h_txt(t, bg=I, fg=P): return f'<tr><td bgcolor="{bg}" align="center" style="padding:32px 30px;font:600 21px/1.35 {F};color:{fg}">{t}</td></tr>'
def h_btn(t, h, bg=I, b=M, fg=I): return f'<tr><td bgcolor="{bg}" style="padding:26px 24px 30px">{T}<tr><td align="center" bgcolor="{b}"><a href="{h}" style="display:block;padding:26px;font:900 26px/1 {F};font-stretch:90%;text-transform:uppercase;color:{fg};text-decoration:none">{t}</a></td></tr></table></td></tr>'
def h_bar(t, bg, fg=I): return f'<tr><td align="center" bgcolor="{bg}" style="padding:20px;font:900 34px/1 {F};font-stretch:85%;text-transform:uppercase;color:{fg}">{t}</td></tr>'
WAIT = f'<tr><td bgcolor="{I}" align="center" style="padding:22px 28px 0;font:500 14px/1.5 {F};color:{P}">Performers from 2025, until the lineup is out.</td></tr>'
HEAD = {'list': [h_txt('The lineup and your presale link reach you <br>before they go public.'), h_row(4, 'Pick who goes on your ticket', 'Four to choose from.', N), h_btn('Make my ticket', '../colour/headliners/ticket/'), WAIT],
 'open': [h_btn('Get tickets', '../colour/headliners/ticket/'), h_txt('You signed up, so you go first. <br>This link works before the public sale.', P, I), h_bar('First wave', O), h_txt('[price] plus fees. Gone when it is gone.'), h_bar('Front of the line', B, P), h_txt('[price] plus fees. One faster gate.'), h_bar('Presale closes [date]', R, P), WAIT],
 'lineup': [*[h_row(i + 1, n, h, [M, N, O, B][i], [I, I, I, P][i], i % 2) for i, (n, h) in enumerate(LINE)], h_btn('Get tickets', '../colour/headliners/ticket/'), WAIT]}

for i, name, page, fg, E in (('acid', 'Acid', K, Y, ACID), ('chrome', 'Chrome', C, L, CHROME), ('headliners', 'Headliners', I, P, HEAD)):
    for k, body in E.items():
        title, pre, alt = SUB[k]; body = '\n'.join(''.join(x) if isinstance(x, tuple) else x for x in body)
        open(f'{D}/{i}-{k}.html', 'w').write(f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>{title}</title>
<link href="https://fonts.googleapis.com/css2?family=Google+Sans+Flex:wdth,wght@25..151,1..1000&display=swap" rel="stylesheet">
<style>body{{margin:0;padding:0;background:{page}}} img{{border:0;display:block;max-width:100%}} @media (max-width:620px){{ br{{display:none}} td,p,h1,h2,div{{text-wrap:balance}} .ft br{{display:inline}} .pr{{font-size:15px!important;white-space:nowrap}} .w{{width:100%!important}} .h{{display:block!important;width:auto!important}} }}</style></head>
<body style="margin:0;padding:0;background:{page}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">{pre}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="{page}"><tr><td align="center">
<table role="presentation" class="w" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px">
<tr><td><img src="img/{i}-{k}.gif" width="600" height="600" alt="{alt}" style="width:100%;height:auto"></td></tr>
{body}
<tr><td class="ft" bgcolor="{page}" style="padding:28px;font:500 14px/1.5 {F};color:{fg};text-align:center">Thrill City. May 1, 2027, date to be confirmed. Los Angeles. 21 and over. <br>Internal preview. Unsubscribe link goes here.</td></tr>
</table></td></tr></table>
</body></html>
''')
