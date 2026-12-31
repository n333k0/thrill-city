#!/usr/bin/env python3
"""Writes the ticket and the sign-up of every identity: colour/<id>/ticket/ and colour/<id>/signup/. Keeps the link tags home/og.py added."""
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
 # the other eight: apply2.js and apply2.css
}
F1, F2 = fs('Ticket', KIND).replace('<fieldset', '<fieldset class="f1"'), fs('How many', QTY).replace('<fieldset', '<fieldset class="f2"')
pick = lambda i, t: f'<div class="pick" id="{i}" role="group" aria-label="{t}"></div>'
END = f'<div class="end">{SAVE}{NOTE}</div>'
BAR = lambda t: f'<label class="sl"><input type="range" min="0" max="100" value="0" aria-label="{t}"><b>{t}</b></label>'
ST = lambda t: f'<div class="stage">{cv("t", t)}</div>'
LOW = lambda h, x='': f'<div class="low"><div><h1 id="hd">{h}</h1>{x}</div><form novalidate>{MAIL}<div style="margin-top:10px">{NOTE2}</div></form></div>'
ZOOM = '<label class="lb">How dizzy<input id="z" type="range" min="0" max="100" value="50"></label>'
P.update({
 ('blocks', 'ticket'): ('Blocks', 'Your ticket, in Blocks', 'Tap a square and it becomes the next shape.', f'{ST("Your ticket. Tap a square to change its shape")}<form novalidate>{NAME}{F1}{F2}{BUY}<div class="foot"><h1 id="hd">Tap a square. It becomes the next shape.</h1><button class="tx" type="button" id="s">Shuffle the wall</button>{SAVE}{NOTE}</div></form>'),
 ('blocks', 'signup'): ('Blocks', 'First in', 'Type your email and the wall writes it.', f'{ST("A wall that writes what you type")}<form novalidate><h1 id="hd">Type your email. The wall writes it.</h1>{MAIL}{NOTE2}</form>'),
 ('spectrum', 'ticket'): ('Spectrum', 'Your ticket, in Spectrum', 'Your name, lit from one side to the other.', f'{ST("Your ticket. Move over it to move the light")}<form novalidate><h1 id="hd">Move over your name. The light follows.</h1>{NAME}{F1}{F2}{BUY}{END}</form>'),
 ('spectrum', 'signup'): ('Spectrum', 'Be early', 'Get the presale link before it goes public.', f'{ST("Be early")}{LOW("The presale link, <br>before it goes public.")}'),
 ('two-ink', 'ticket'): ('Two ink', 'Your ticket, in Two ink', 'Pick a shape, two inks and a name.', f'{ST("Your ticket")}<form novalidate><h1 id="hd">Pick a shape <br>and two inks.</h1>{pick("f", "Shape")}<div id="i" role="group" aria-label="Inks"></div>{NAME}{F1}{F2}{BUY}{END}</form>'),
 ('two-ink', 'signup'): ('Two ink', 'Get in early', 'One email when presale opens.', f'{ST("One big shape that changes as you type")}{LOW("One email when <br>presale opens.")}'),
 ('slide', 'ticket'): ('Slide', 'Your ticket, in Slide', 'Slide the bar to hold your tickets.', f'{ST("Your ticket")}<form novalidate><h1 id="hd">Write your name, then slide to hold it.</h1>{NAME}{F1}{F2}{BAR("Slide to hold them")}<div class="end"><button class="tx">Or tap here to hold them</button>{SAVE}{NOTE}</div></form>'),
 ('slide', 'signup'): ('Slide', 'Slide in first', 'Write your email and slide the bar.', f'{ST("Slide in first")}<div class="low"><h1 id="hd">Write your email and slide the bar.</h1><form novalidate><input class="in" id="e" type="email" autocomplete="email" placeholder="Your email" aria-label="Your email">{BAR("Slide to sign up")}<div class="end"><button class="tx">Or tap here to sign up</button>{NOTE2}</div></form></div>'),
 ('foil', 'ticket'): ('Foil', 'Your ticket, in Foil', 'Tilt the sheet and the light bends.', f'<div class="stage"><div class="sheet">{cv("t", "Your ticket. Move over it to tilt it")}</div></div><form novalidate><h1 id="hd">Tilt it. <br>The light bends.</h1>{pick("f", "Sign")}{NAME}{F1}{F2}{BUY}{END}</form>'),
 ('foil', 'signup'): ('Foil', 'Scratch the foil', 'There is something under the foil.', f'<div class="stage">{cv("t", "You get in first")}<canvas id="x" aria-hidden="true"></canvas><button class="tx" type="button" id="s">Take the foil off</button></div>{LOW("Scratch the foil, <br>then sign up.")}'),
 ('dizzy', 'ticket'): ('Dizzy', 'Your ticket, in Dizzy', 'Choose how dizzy your ticket gets.', f'{ST("Your ticket")}<form novalidate><h1 id="hd">How dizzy <br>do you want it?</h1>{ZOOM}<div class="sg" id="m" role="group" aria-label="Pattern"><button type="button" aria-pressed="true">Checks</button><button type="button" aria-pressed="false">Lines</button></div>{NAME}{F1}{F2}{BUY}{END}</form>'),
 ('dizzy', 'signup'): ('Dizzy', 'Look closer', 'The words are made only of lines.', f'{ST("Look closer")}{LOW("Read it, <br>then sign up.", ZOOM)}'),
 ('giants', 'ticket'): ('Giants', 'Your ticket, in Giants', 'Pick your thrill. It stands on your ticket.', f'{ST("Your ticket")}<form novalidate><h1 id="hd">Pick your thrill.</h1>{pick("f", "Thrill")}{NAME}{F1}{F2}{BUY}{END}</form>'),
 ('giants', 'signup'): ('Giants', 'Pick your thrill', 'Climb, scream or spin. Vote, then sign up for presale.', '<div class="vote" role="group" aria-label="Pick your thrill">' + ''.join(f'<button type="button" aria-pressed="{str(i == 1).lower()}"><canvas aria-hidden="true"></canvas><b>{n}</b></button>' for i, n in enumerate(['Climb', 'Scream', 'Spin'])) + f'</div>{LOW("Pick your thrill, <br>then sign up.")}'),
 ('mosaic', 'ticket'): ('Mosaic', 'Your ticket, in Mosaic', 'Pick a performer and put your name on the poster.', f'{ST("Your ticket")}<form novalidate><h1 id="hd">Put your name <br>on the poster.</h1>{pick("f", "Performer")}{NAME}{F1}{F2}{BUY}<div class="end">{SAVE}{NOTE}<span class="nt">Performers from 2025, until the lineup is out.</span></div></form>'),
 ('mosaic', 'signup'): ('Mosaic', 'Be there first', 'The lineup and the presale link, by email.', f'{ST("A performer from 2025. Tap for the next one")}{LOW("The lineup and your <br>presale link, by email.")}'),
 ('patterns', 'ticket'): ('Patterns', 'Your ticket, in Patterns', 'Pick your thrill. Its pattern and its monument go on your ticket.', f'{ST("Your ticket")}<form novalidate><h1 id="hd">Pick your thrill.</h1>{pick("f", "Thrill")}{NAME}{F1}{F2}{BUY}{END}</form>'),
 ('patterns', 'signup'): ('Patterns', 'Pick yours', 'Eight patterns that make room for your hand. Move over them, then sign up for presale.', f'{ST("Pick yours, written between patterns that grow near your hand")}{LOW("Move the patterns, <br>then sign up.")}'),
 ('cube', 'ticket'): ('Cube', 'Your ticket, in Cube', 'Pick a box, put your name on it and open it.', f'{ST("Your ticket. Move over it to turn the box")}<form novalidate><h1 id="hd">Pick a box. <br>Put your name on it.</h1>{pick("f", "Box")}{NAME}{F1}{F2}{BUY}<div class="end"><button class="tx" type="button" id="s" aria-pressed="false">Open the box</button>{SAVE}{NOTE}</div></form>'),
 ('cube', 'signup'): ('Cube', 'Open it', 'Every letter is a box. Move over them, then sign up for presale.', f'{ST("Open it, written on boxes that turn to face your hand")}{LOW("Turn the boxes, <br>then sign up.")}'),
})
for (i, p), (n, t, d, b) in P.items():
    os.makedirs(f'{D}/{i}/{p}', exist_ok=True); f = f'{D}/{i}/{p}/index.html'
    two = ('', 'apply.js?r=2') if i in ('acid', 'chrome', 'headliners') else ('<link rel="stylesheet" href="../../apply2.css?r=1">', 'apply2.js?r=1')
    og = re.findall(r'<meta (?:property="og|name="twitter)[^\n]*', open(f).read()) if os.path.exists(f) else []
    open(f, 'w').write(f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>{t} · Thrill City 2027 (internal preview)</title>
<meta name="description" content="{d}">
{chr(10).join(og) + chr(10) if og else ''}<link rel="icon" href="data:,"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="../../apply.css?r=2">{two[0]}
</head>
<body class="{'live' if i == 'headliners' else i} {p}" data-id="{i}" data-page="{p}">
{b}
<script type="module" src="../../{two[1]}"></script>
<script type="module" src="../../picker.js?r=1"></script>
<script type="module" src="../../../brand/nav.js?r=18"></script>
</body>
</html>
'''); print(i, p)
