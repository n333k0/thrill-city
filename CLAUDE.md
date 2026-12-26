# Thrill City: working rules

Read `design.md` for the history and `brand/BRIEF.md` for the brand. These are the rules that hold for every piece.

## Shape of the project
- `index.html` is the front page: what this is, how it sells a ticket, eight doors, what RASA has to confirm. It is built from one list, `home/items.js`, which also draws the Websites page, the Selling tickets page and the menu on every page. A new piece = one line there, with what it is and what it does.
- One place for each kind of thing. Do not start a second one:
  - `websites/` and `tickets/`: drawn by `home/group.js`.
  - `pictures/`: every clean picture, without words or logo. Files in `pictures/all/` (and 640 px copies in `pictures/all/t/`), list in `pictures/list.js`.
  - `posters/`: every flyer, with a switch for the three typefaces. List in `posters/posters.js` and `posters/swipe.js`, drawn by `poster.html`, exported by `export.mjs` and `swipe.py`. First versions in `posters/first.html`. The flyers for each moment of the sale come from the studio, `campaign/`.
  - `social/`: the plan and the pieces. `motion/`: every film (`motion/films.json`), with the logo loops in `loops/`. `lab/`: 3D. `brand/`: logo, typefaces, colours, logo studies (not in use), and the thinking (`hub/`).
  - `campaign/looks/`: the eight graphic looks (Monuments leads). Pieces with `set: 'slide'` are the ten slides of the giants swipe post and `mon-big-*` / `mon-st-*` are Monuments with people; both show up in the pages by themselves. `codes.js` is the system: eight thrills, each with a word, a pattern, an icon, a giant and four colours. `pieces.js` lists every piece, `looks.js` says what each look is for, `piece.html?id=` draws one, `node campaign/looks/shot.mjs '<regex>'` exports to `out/`, then `python3 campaign/looks/thumbs.py`. Shown in `social/feeds.html` (profile, Stories, ads, ad sizes) and in the Eight looks part of `posters/`. `campaign/looks/index.html` is the shape maker. A new look or piece goes here, not on a new page.
- `tour/`: the run-through, thirteen screens for presenting, opened from the button on the front page. It is a way through pieces that live in the sections, so nothing new is made there: order, words and pieces are the `SLIDES` list in `tour/tour.js`. It has its own controls instead of the pill (arrows, space, clicker, F for full screen; on phones the screens stack). If a page it shows changes, take its captures in `tour/img/` again.
- The small pictures on `launch/all.html` are copies (`launch/thumbs/`). Make them again when a flyer, film cover or email picture changes.
- Every page loads `brand/nav.js` (the pill at the bottom left): back to its section, menu, previous, next.
- Link thumbnails: one row per page in `home/og.py`, which also writes the tags.
- Local address: `python3 -m http.server 8766` in the folder above, then `http://localhost:8766/thrill-city/`. The scripts use it.
- `flyers/`, `pictures/first.html`, `pictures/out/`, `pictures/plates/` are the first rounds. Kept, not linked from the front page.
- New film: add it to `motion/films.json` by hand (`motion/build-index.py` would drop the ones added later). Flat drawn films use `motion/shared/flat.js`, see `motion/giants/` and `motion/one-line/`; `motion/patterns/` does the same over pictures.
- `hand`, `park`, `midway`, `front-row` came from the owner's Codex work (originals in `~/Developer/RASA/sources/thrill-city` on the owner’s computer).

## Look
- One logo only: `brand/logo/thrill-city.png`, in its own colours, always on dark. Never recoloured, redrawn, flattened or set as text. On every page, same treatment: plain, about 50 px high in a bar, never in a box. If the picture is light, darken the picture.
- Type: Anton (condensed) for every headline, on sites, flyers, emails and films. Archivo wide for section names, Archivo for text. Instrument Serif is only an option, shown on the Brand page and in the flyers switch. Tokens: `--head` in `brand/brand.css`.
- Every piece says what it is and what it does for the sale. The client reads it alone.
- Flyers: the headline sits centred between the logo and the button.
- Centred headlines fill their width, measured per word. Pages: `brand/fit.js` (loaded by `brand/nav.js`; tune with `data-fit`). Flyers: `fitHeads()` in `campaign/studio.js`. Social: `fit()` in `social/kit.js`. Reels: `serif()` in `loops/js/reel.js`. Never type a fixed size for a new headline.
- Words are set in code, never drawn by an image model.

- Stories: nothing you have to read in the top 270 px or the bottom 350 px (Instagram's own buttons). A sticker gets its own space under the words and is never baked into the picture. Story ads carry no drawn button, because Instagram adds one. Check every Story in `social/feeds.html` with the Instagram buttons on.
- Eight thrills name feelings (Drop, Loop, Spin, Climb, Float, Crash, Scream, Loud), never confirmed rides.

## Facts
- Nothing is announced. Date, venue, lineup, tiers and prices are placeholders until marketing approves, and pages say so.
- Every page keeps `noindex` and an "Internal preview" line. Presale button: "Sign up for presale". Forms send nothing.
- No real artists' names or faces, no copyrighted music.

## Before saying it is done
- `node tools/batch.mjs jobs.json` at 1440 and 390, and look at every picture.
- `node home/shots.mjs` when a page changed, so its card is current.
- Films render one at a time: `motion/queue.sh`.
