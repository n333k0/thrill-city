# The floating camera and Still Awake

How the films in the groups "The floating camera" and "When the world sleeps" on the Films page were cut (2026-12-28).

- `cuts.py`: every film as a list of takes (clip, start in seconds, length in beats), its track and where the full band opens.
- `cut.py NAME`: grades every take to the same black, middle and tint, pulls neon back, adds grain, cuts on the beat and ends on the logo lit like a sign over the same take. Writes a 720x1280 master.
- `blue/film.py NAME`: Still Awake. 4:3, one blue tone, the bulbs keep their own colour. `NAME` is `still`, `still-s`, plus `-v` for the vertical crop and `-cap` for the small captions.
- `blue/bed.py`: the bed under the voice. It stretches five seconds of the event track nine times. No generated music.
- `jobs.md`: the Higgsfield job id of every still and clip. The takes are 720p tests. Get them again by id, or make the approved ones again in HD from the same stills.
- The voice of Still Awake is in `thrill-city-films/src/still-awake-voice.mp3`.

The scripts were written for a scratch folder: change the paths at the top (`S`, `D`) before running them. The masters go through `ffmpeg` to `thrill-city-films/<name>.mp4` and into `motion/films.json`.

Not here, on purpose: the takes themselves (too heavy for this repository) and the event tracks.
- `blue/film2.py` + `blue/defs.py`: the second look of the blue hour films (clean, the grain of the reference) and the four endings of the sound: `full` (the track opens with the carousel), `lp` (the party stays behind a wall), `start` (the track starts when the sign lights up), `none`. `blue/grain.py FILE...` measures the grain of a file.
