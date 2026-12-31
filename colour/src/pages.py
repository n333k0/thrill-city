#!/usr/bin/env python3
"""Writes one small page per identity (colour/<id>/index.html) from routes.js. Run from anywhere after adding or renaming an identity."""
import re, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
s = open(D + '/routes.js').read()
for i, n, l in re.findall(r"\{ id: '([\w-]+)',(?: pick: 1,)? name: '([^']+)', kind: '\w+',(?: (?:first|second): 1,)? line: '([^']+)'", s):
    os.makedirs(f'{D}/{i}', exist_ok=True); f = f'{D}/{i}/index.html'
    og = re.findall(r'<meta (?:property="og|name="twitter)[^\n]*', open(f).read()) if os.path.exists(f) else []
    open(f, 'w').write(f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>{n} · Colour thrill · Thrill City 2027 (internal preview)</title>
<meta name="description" content="{l}">
{chr(10).join(og) + chr(10) if og else ''}<link rel="icon" href="data:,"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="../colour.css?r=13">
</head>
<body data-d="{i}">
<h1 class="sr">{n}, one of the thirteen identities inside Colour thrill</h1>
<div class="open"></div>
<div class="under"><p><b>{n}</b>{l}</p><div><a class="btn solid" href="../#ways">All thirteen identities</a><a class="btn" href="../studio.html">Open the maker</a></div></div>
<nav class="strip" aria-label="The thirteen identities"></nav>
<main></main>
<footer><p>Internal preview. Date, venue, artists and prices are placeholders.</p></footer>
<script type="module" src="../page.js?r=18"></script>
<script type="module" src="../../brand/nav.js?r=31"></script>
</body>
</html>
''')
    print(i)
