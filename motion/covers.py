"""The cover of a film on the Films page, when the one in thrill-city-films repeats another film's picture or does not show its story.
Each line: file, which part of the film the frame comes from (0 to 1). python3 motion/covers.py [name ...] writes motion/cover/<name>.jpg and points films.json to it.
Needs thrill-city-films cloned beside this repository."""
import json, pathlib, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
HERE = pathlib.Path(__file__).parent; FILMS = HERE.parent.parent / 'thrill-city-films'; OUT = HERE / 'cover'; OUT.mkdir(exist_ok=True)
AT = {'awake4-h': 4.5 / 12, 'look-h': .5 / 12, 'onenight-h': 1.5 / 12, 'stray-v': .5 / 14, 'carousel-v': 1 / 14, 'aisle-v': .5 / 14, 'puddle-v': .4 / 14, 'comehere': 2.5 / 14, 'pickup': 1.5 / 14, 'horses-v': 2.5 / 14,
      'busstop': .5 / 14, 'nightshift': .5 / 14, 'laundry': .5 / 14, 'pajamas': 1.5 / 14, 'misbehave': 9.5 / 14, 'fyi': 5.5 / 14, 'afterdark': 7.5 / 14, 'look20-v': 5.5 / 14, 'really-v': 3.5 / 14, 'night25-v': 5.5 / 14,
      'things': 6.5 / 14, 'top': .5 / 14, 'dear-v': 6.5 / 14, 'lookout-v': 3 / 14, 'horse': .5 / 14, 'handsup': 1.5 / 14, 'invite': 6 / 37.3}
def cut(n):
    f = FILMS / f'{n}.mp4'; d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{AT[n] * d:.2f}', '-i', f, '-frames:v', '1', '-q:v', '4', OUT / f'{n}.jpg'], check=True)
with ThreadPoolExecutor(4) as p: list(p.map(cut, sys.argv[1:] or AT))
P = HERE / 'films.json'; F = json.load(open(P)); k = 0
for f in F:
    for x in f['files']:
        n = pathlib.Path(x['file']).stem
        if n in AT and 'thrill-city-films' in x['file']: x['poster'] = f'cover/{n}.jpg'; k += 1
json.dump(F, open(P, 'w'), ensure_ascii=False, indent=1); print(len(AT), 'covers,', k, 'in films.json')
