#!/usr/bin/env python3
"""Writes the ticket and the sign-up of the three picked identities: colour/<id>/ticket/ and colour/<id>/signup/. Keeps the link tags home/og.py added."""
import os, re
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
KIND = '<div class="sg" id="k"><button type="button" aria-pressed="true">First wave</button><button type="button" aria-pressed="false">General</button><button type="button" aria-pressed="false">Front of the line</button></div>'
QTY = '<div class="sg" id="q"><button type="button" aria-pressed="false">1</button><button type="button" aria-pressed="true">2</button><button type="button" aria-pressed="false">3</button><button type="button" aria-pressed="false">4</button></div>'
NAME = '<label class="lb">Name<input class="in" id="n" maxlength="14" autocomplete="given-name" placeholder="Your name"></label>'
fs = lambda t, x: f'<fieldset><legend class="sr">{t}</legend><span class="lb">{t}</span>{x}</fieldset>'
BUY, SAVE = '<button class="go">Hold my tickets</button>', '<button class="tx" type="button" id="p">Save it as a Story</button>'
NOTE = '<span class="nt" role="status">Preview. Nothing is sold or saved. Prices to be confirmed.</span>'
MAIL = '<div class="row"><input class="in" id="e" type="email" autocomplete="email" placeholder="Your email" aria-label="Your email"><button class="go">Sign up for presale</button></div>'
NOTE2 = '<span class="nt" role="status">Preview. Nothing is saved or sent.</span>'
cv = lambda i, t: f'<canvas id="{i}" role="img" aria-label="{t}"></canvas>'
P = {
 ('acid', 'ticket'): ('Acid', 'Your ticket, in Acid', 'Move over your name to stretch it. The tape does the rest.', f'''<div class="stage">{cv('t', 'Your ticket')}</div>
<form novalidate><h1 id="hd">Move over your name. It stretches.</h1><div class="more"><button class="tx" type="button" id="s">Change the colour</button>{SAVE}</div>{NAME}{fs('Ticket', KIND)}{fs('How many', QTY)}{BUY}{NOTE}</form>'''),
 ('acid', 'signup'): ('Acid', 'First in line', 'One email, the moment presale opens.', f'''<main><div class="stage">{cv('t', 'First in line')}</div>
<div><div class="band"><h1>One email, <br>the moment presale opens.</h1><form novalidate>{MAIL}<div style="margin-top:10px">{NOTE2}</div></form></div><p class="foot">Los Angeles. 21 and over.</p></div></main>'''),
 ('chrome', 'ticket'): ('Chrome', 'Your ticket, in Chrome', 'Pick a charm, turn it and put your name next to it.', f'''<div class="stage">{cv('t', 'Your ticket. Drag to turn the charm')}</div>
<div class="side"><h1 class="px" aria-label="Pick a charm"><canvas aria-hidden="true"></canvas></h1><p id="hd">Drag it to turn it. It stays on your ticket.</p><div class="charms" role="group" aria-label="Pick a charm"></div>
<form novalidate>{NAME}{fs('Ticket', KIND)}{fs('How many', QTY)}{BUY}<div class="more">{SAVE}{NOTE}</div></form></div>'''),
 ('chrome', 'signup'): ('Chrome', 'You are early', 'Six metal charms to turn while you sign up for presale.', f'''<h1 class="px" aria-label="You are early"><canvas aria-hidden="true"></canvas></h1><div class="stage">{cv('t', 'A metal charm. Drag to turn it')}</div>
<div class="low"><div><div class="charms" role="group" aria-label="Pick a charm"></div><p>Drag it to turn it. <br>Tap another to change the page.</p></div><form novalidate>{MAIL}<div style="margin-top:10px">{NOTE2}</div></form></div>'''),
 ('headliners', 'ticket'): ('Headliners', 'Your ticket, in Headliners', 'Pick who goes on your ticket, then write your name.', '<div class="four" role="group" aria-label="Pick who goes on your ticket">' + ''.join(f'<button type="button" aria-label="Performer {i + 1}" aria-pressed="{str(i == 0).lower()}"><canvas aria-hidden="true"></canvas></button>' for i in range(4)) + f'''</div>
<form novalidate><h1 id="hd">Pick who goes <br>on your ticket.</h1>{NAME}{fs('Ticket', KIND)}{fs('How many', QTY)}<div class="more">{BUY}{SAVE}{NOTE}<span class="nt">Performers from 2025, until the lineup is out.</span></div></form>'''),
 ('headliners', 'signup'): ('Headliners', 'See who plays first', 'The lineup and the presale link, in one email each.', f'''<div class="stage">{cv('t', 'A performer from 2025. Tap for the next one')}</div>
<div class="say"><h1 class="cells" aria-label="See who plays first">{cv('c', '').replace(' role="img" aria-label=""', ' aria-hidden="true"')}</h1><div class="ask"><p>The lineup and your presale link, <br>before they go public.</p><form novalidate>{MAIL}<div style="margin-top:10px">{NOTE2}</div></form><span class="nt">Performers from 2025, until the lineup is out.</span></div></div>'''),
}
for (i, p), (n, t, d, b) in P.items():
    os.makedirs(f'{D}/{i}/{p}', exist_ok=True); f = f'{D}/{i}/{p}/index.html'
    og = re.findall(r'<meta (?:property="og|name="twitter)[^\n]*', open(f).read()) if os.path.exists(f) else []
    open(f, 'w').write(f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>{t} · Thrill City 2027 (internal preview)</title>
<meta name="description" content="{d}">
{chr(10).join(og) + chr(10) if og else ''}<link rel="icon" href="data:,"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="../../apply.css?r=1">
</head>
<body class="{'live' if i == 'headliners' else i} {p}" data-id="{i}" data-page="{p}">
{b}
<script type="module" src="../../apply.js?r=1"></script>
<script type="module" src="../../../brand/nav.js?r=18"></script>
</body>
</html>
'''); print(i, p)
