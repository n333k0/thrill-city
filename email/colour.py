#!/usr/bin/env python3
"""The three emails of the colour route (email/colour-*.html). The moving headers are email/img/colour-*.gif, drawn with colour/engine.js."""
import os
D = os.path.dirname(os.path.abspath(__file__))
F = "'Google Sans Flex','Archivo Black',Archivo,'Helvetica Neue',Arial,sans-serif"
def cell(t, bg, fg, size=30, pad='22px 28px'): return f'<tr><td bgcolor="{bg}" style="padding:{pad};font:800 {size}px/1.08 {F};font-stretch:115%;color:{fg}">{t}</td></tr>'
def text(t, bg='#fff6e6', fg='#07060d', pad='30px 28px'): return f'<tr><td bgcolor="{bg}" style="padding:{pad};font:500 18px/1.5 {F};color:{fg}">{t}</td></tr>'
def btn(t, h, bg='#fff6e6'): return f'<tr><td bgcolor="{bg}" style="padding:0 28px 34px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="#ff1a8c"><a href="{h}" style="display:block;padding:22px 20px;font:800 20px/1 {F};font-stretch:115%;color:#07060d;text-decoration:none">{t}</a></td></tr></table></td></tr>'
def two(a, b): return '<tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' + ''.join(f'<td class="h" width="50%" valign="top" bgcolor="{bg}" style="padding:24px 28px;font:500 16px/1.45 {F};color:{fg}"><b style="display:block;font:800 26px/1.08 {F};font-stretch:115%;margin-bottom:8px">{t}</b>{p}</td>' for t, p, bg, fg in (a, b)) + '</tr></table></td></tr>'
E = {
 'list': ('You are on the list', 'You hear it first. One email, the moment presale opens.', 'You are on the list', [text('You hear about tickets before anyone else. We will write once, the moment presale opens, with your link inside.'), cell('While you wait', '#0a5cff', '#fff6e6'), two(('Pick your thrill', 'Eight of them. Tell us which one you came for.', '#ffd42e', '#07060d'), ('Bring someone', 'Send them this. They get their own link.', '#8aff14', '#07060d')), text('', pad='14px'), btn('Pick your thrill', '../signup/?v=colour')]),
 'open': ('Presale is open', 'Your link is inside. The first wave goes first.', 'Presale is open', [text('You signed up, so you go first. This link works before tickets go on public sale.'), btn('Get tickets', '../colour/ticket/'), two(('First wave', '[price] plus fees. Gone when it is gone.', '#8aff14', '#07060d'), ('Front of the line', '[price] plus fees. One faster gate.', '#ff8234', '#07060d')), cell('Presale closes [date]', '#07060d', '#fff6e6', 24)]),
 'lineup': ('The lineup is here', 'Three stages. Every name, with its time.', 'The lineup, with every name', [text('Three stages, one night. Here is who plays where.'), cell('Headliner One <span style="font-weight:400">22:30</span>', '#ff1a8c', '#fff6e6'), cell('Special Guest <span style="font-weight:400">21:00</span>', '#ffd42e', '#07060d'), cell('Local Hero <span style="font-weight:400">19:30</span>', '#0a5cff', '#fff6e6'), cell('Opening Set <span style="font-weight:400">18:00</span>', '#8aff14', '#07060d'), text('', pad='14px'), btn('Get tickets', '../colour/ticket/')]),
}
for k, (title, pre, alt, body) in E.items():
    open(f'{D}/colour-{k}.html', 'w').write(f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>{title}</title>
<link href="https://fonts.googleapis.com/css2?family=Google+Sans+Flex:wdth,wght@25..151,1..1000&display=swap" rel="stylesheet">
<style>body{{margin:0;padding:0;background:#07060d}} img{{border:0;display:block;max-width:100%;height:auto}} @media (max-width:620px){{ .w{{width:100%!important}} .h{{display:block!important;width:auto!important}} }}</style></head>
<body style="margin:0;padding:0;background:#07060d">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">{pre}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#07060d"><tr><td align="center">
<table role="presentation" class="w" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px">
<tr><td align="center" bgcolor="#07060d" style="padding:22px 0 18px"><img src="../brand/logo/thrill-city-480.png" width="104" height="85" alt="Thrill City" style="width:104px;height:85px"></td></tr>
<tr><td><img src="img/colour-{k}.gif" width="600" height="600" alt="{alt}" style="width:100%;height:auto"></td></tr>
{chr(10).join(body)}
<tr><td bgcolor="#07060d" style="padding:28px;font:500 14px/1.5 {F};color:#fff6e6;text-align:center">May 1, 2027, date to be confirmed. Los Angeles. 21 and over.<br>Internal preview. Unsubscribe link goes here.</td></tr>
</table></td></tr></table>
</body></html>
''')
