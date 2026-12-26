# Films cut from the real night

Thirteen films made from the 2025 footage and photos, in code. Every film says one thing, and its words change with the picture.

- `films.py`: the films. Shots, words and sound, all timed in beats (124 a minute). Start here to change a word or a cut.
- `cut.py`: draws the frames. `python3 motion/cut/cut.py dress-code story --still all sheet.jpg` gives a sheet to look at in seconds; without `--still` it renders the film.
- `render.sh`: renders several, one after another: `motion/cut/render.sh dress-code:story dress-code:feed`.
- `check.py`: first and last frame of every shot, to catch a stray frame of another scene.
- `sound.py`: the house track, made from scratch.
- `wide.sh`: the two silent wide loops with no words, safe behind text.
- `list.py`: puts the films in `motion/films.json` with their real length and size, and decides which group each film shows in. Run it after rendering.
- `src/`: the 2025 showcase without its black bars, and the two typefaces (open licence).

Rules: words stay between 290 and 1540 pixels from the top on Stories. No word over a face or over the RASA sign on stage. No close-ups of the DJs, no other brands.
