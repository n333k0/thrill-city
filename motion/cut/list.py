"""Puts the films of this folder in motion/films.json, with their real length and size, and says which group every film shows in.
   python3 motion/cut/list.py            group "earlier" stays in the file but only shows on motion/?all=1"""
import json, os, subprocess
os.chdir(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))); P = 'motion/films.json'; F = json.load(open(P)); by = {f['id']: f for f in F}
NEW = [  # id, name, line
 ('be-in-it', 'Be in it', 'Last time sold out and most people saw it on a phone. This one asks them to be in the next video.', 'night'),
 ('after-dark', 'After dark', 'The night in order: the park closes, the lights go out, and then coasters, house, techno and art.', 'night'),
 ('one-more', 'One more', 'Ride, dance, ride again. Three strips that keep swapping, like the group that never goes home.', 'night'),
 ('dress-code', 'Dress code', 'What to wear: something that glows, something with wings, shades at midnight and shoes that stay on.', 'night'),
 ('at-the-gate', 'You at the gate', 'The painted giant from 2025, serious at the gate and grinning after one ride. Made to be sent to a friend.', 'night'),
 ('get-in-first', 'How to get in first', 'The presale in four counts: join the list, get the link, pay the lowest price, pick your seat.', 'night'),
 ('los-angeles', 'Los Angeles after dark', 'The night seen through the letters. Ride fast, dance hard, sleep later.', 'night'),
 ('m-live', 'Presale is live', 'The minute presale opens. Ends on “Get presale access”.', 'sale'), ('m-24h', '24 hours left', 'The last full day of presale. Ends on “Sign up before it closes”.', 'sale'),
 ('m-tier', 'Tier 2 is open', 'The day tier 1 sells out. Ends on “Get tier 2”.', 'sale'), ('m-sale', 'On sale now', 'General sale, no list needed. Ends on “Get tickets”.', 'sale'),
 ('m-last', 'Last tickets', 'The final release. Ends on “Get the last tickets”.', 'sale'), ('m-out', 'Sold out', 'Returned tickets find a buyer. Ends on “Join the waitlist”.', 'sale')]
def probe(f):
    j = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration,size:stream=codec_type', '-of', 'json', f], capture_output=True, text=True).stdout); return round(float(j['format']['duration']), 1), round(int(j['format']['size']) / 1e6, 1), any(s['codec_type'] == 'audio' for s in j['streams'])
out = []
for i, name, line, g in NEW:
    files = []
    for fmt, ratio, use, w, h in (('story', '9:16', 'Story and Reels', 1080, 1920), ('feed', '4:5', 'Feed', 1080, 1350)):
        f = f'out/{i}-{fmt}.mp4'
        if os.path.exists('motion/' + f): d, mb, au = probe('motion/' + f); files.append(dict(fmt=fmt, ratio=ratio, use=use, file=f, poster=f'out/{i}-{fmt}.jpg', w=w, h=h, dur=d, mb=mb, audio=au))
    if not files: print('not rendered yet:', i); continue
    out.append(dict(id=i, name=name, kind='2025 night' if g == 'night' else 'Sale moment', line=line, sound='Own sound: a house track at 124 beats a minute, made for this film.', live='', files=files, stills=[], group=g))
GROUP = {**{k: 'pictures' for k in ('rush', 'eclipse', 'prism', 'patterns', 'giants', 'pick-loop', 'pick-marq', 'bubble', 'power-on', 'after-hours', 'swing-loop', 'big-wheel')}, 'reel-2025': 'night'}
ids = {n[0] for n in NEW}; rest = [f for f in F if f['id'] not in ids]
for f in rest: f['group'] = GROUP.get(f['id'], 'earlier')
order = list(GROUP); rest.sort(key=lambda f: order.index(f['id']) if f['id'] in order else 99)
reel = [f for f in rest if f['id'] == 'reel-2025']; rest = [f for f in rest if f['id'] != 'reel-2025']
F = reel + out + rest; json.dump(F, open(P, 'w'), ensure_ascii=False, indent=1); print({g: [f['id'] for f in F if f['group'] == g] for g in ('night', 'sale', 'pictures', 'earlier')})
