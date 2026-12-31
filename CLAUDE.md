# Thrill City: working rules

Read `design.md` for the history and `brand/BRIEF.md` for the brand. These are the rules that hold for every piece.

## Shape of the project
- `index.html` is the front page: it opens on The 2027 launch (the neon loop with the running light, `header#top`), then Chosen territory (`#route`: the route's cover, live, with its eleven identities as thumbnails), then eight doors with all the other work, how it sells a ticket and what RASA has to confirm. No films on top (owner, 2026-12-30). It is built from one list, `home/items.js`, which also draws the Websites page, the Selling tickets page and the menu on every page. A new piece = one line there, with what it is and what it does.
- `colour/` is the selected route (owner, 2026-12-30): one territory, eleven identities, all developed the same (owner, 2026-12-30): poster, lineup, pass, strap, ticket, sign-up, three emails, three backgrounds, three mockups, the logo in 3D. Each identity is its own branding (colours, shapes, letters, way of moving); some use 3D, one uses artists, most are flat. `engine.js` draws Blocks and Giants, `mosaic.js` Mosaic (it came from the designer's Figma file) and `ids.js` the other eight.
  - `engine.js`: palettes, shapes, layouts (`COMPS`) and `play(canvas, state)`. `type.js` is the font cut to outlines (`src/glyphs.py`, licence in `type-OFL.txt`). `?t=1.3` in any address holds everything still for screenshots.
  - `routes.js`: the eleven identities and their galleries. `old.js` keeps the first round (Stretch, Ribbons, In the park, Toys, Installations): off the lists, their links still open. After adding or renaming one: `python3 colour/src/pages.py`. `studio.html` is the maker; every live piece opens in it through its link. `ticket/` draws a ticket from a name.
  - Acid, Chrome and Headliners lead (owner, 2026-12-30; `pick: 1` in `routes.js`). Every identity has `colour/<id>/ticket/`, `colour/<id>/signup/` (written by `colour/src/apply.py`; the three are drawn by `tickets.js` and run by `apply.js`, the other eight by `tickets2.js`, `apply2.js`, `apply2.css`) and three emails `email/<id>-*.html` (`email/identities.py`, `email/identities2.py`; the GIF headers of the eight live in `email/gif/`).
  - Colours: `schemes.js` holds twelve schemes and `adapt()`, which puts any five colours where each identity needs them. `picker.js` is the Colours button on every colour page. Everything drawn by the engine asks `paletteFor(S)`, so never read `PALETTES` straight in a drawing.
  - Backgrounds: `grounds.js` (part `bg` of each identity, `groundsOf(id)`). Mockups: `mock.js` (`mk-street`, `mk-stage`, `mk-phones`, `S.of` = identity, `S.put` = a piece made in the maker); their photographs come from `src/mock.py`.
  - The maker (`studio.js`): pick an identity, then a piece. `kinds(id)` is the list, the same for all eleven: add a new kind there.
  - The logo in metal: a post and a Story for each identity, in `n333k0/thrill-city-logo-films` (`<id>-post.mp4`, `<id>-story.mp4`; owner's yes, 2026-12-30), posters in `colour/img/medal/`. `FILMED` in `routes.js` lists the identities that have them. Made in `colour/src/logo3d/`: `medal.py` renders the turn once in four light groups, `dye.py` colours it per identity, `src/ribbon.html` draws the ribbons, `film.mjs` cuts the films.
  - The logo in 3D: `sign.js` puts it over each identity's pattern and over two vintage skies; `logo/` is its page. The solid comes from the real logo file (`src/logo3d/`: maps, outline, render), the turn was filmed with Higgsfield from two renders of it, and `key.py` takes it off the green (`img/ch-sign.webp` small, `img/turn/` large). Its faces are the logo's own picture. CITY is white: keep a dark or strong colour under it. This is the logo to use on colour; the flat one stays on dark.
  - On the touchpoints: `signup/?v=colour`, `email/colour-*.html` (written by `email/colour.py`; the headers are GIFs under 550 KB), `in-the-loop/?look=colour` (`look.js`, `look-live.js`, `look.css`; the default ride is untouched).
  - No monuments, toys or rides as cut-outs over the patterns (owner, 2026-12-30): nobody knows yet if they will be built. Only three stay, in Giants: Pick your thrill, Scream, Spin out. 3D is welcome as an identity of its own (Chrome: `colour/img/ch-*.webp`).
  - Photos in the route: only performers from past parties, cut out (`colour/img/art-*.webp`), labelled as 2025 stand-ins, names as placeholders.
  - No logo on the route's pieces for now: on a black cell it does not look good there (owner, 2026-12-30). `logo: 0` everywhere in `routes.js`.
  - The route cover (front page, overview, run-through, link thumbnail) has no logo cell (owner, 2026-12-30): `logo: 0`.
  - Movement is snappy: hit, then hold. `pulse` and `snap` in `engine.js` give it two beats a second; loops run about 4 seconds. Nothing drifts slowly.
  - A change to `engine.js`, `ids.js` or `routes.js`: raise `?r=` everywhere they are imported (home, tour, signup, in-the-loop/look-live.js, colour).
- One place for each kind of thing. Do not start a second one:
  - `websites/` and `tickets/`: drawn by `home/group.js`.
  - `pictures/`: every clean picture, without words or logo. Files in `pictures/all/` (and 640 px copies in `pictures/all/t/`), list in `pictures/list.js`. New pictures: `pictures/add.py` makes the web, 640 px, post and Story sizes; full-size originals stay on the owner's computer in `~/Developer/RASA/sources/thrill-city/`, never in the repository. A picture with the logo built into it is a flyer, not a Picture: the four `sign-*` ones and the four `bill-scene-*` lineups are added in `posters/index.html` (`art`), because `poster.html` does not draw them. Before adding a pack, compare it with what is here: packs come with the earlier ones inside.
  - `posters/`: every flyer, with a switch for the three typefaces. List in `posters/posters.js` and `posters/swipe.js`, drawn by `poster.html`, exported by `export.mjs` and `swipe.py`. `artists.html` gathers every artist tile (2027 structures first, the 2025 set after). `studio.html` is the artist flyer studio and `lineup.html` the lineup studio (six designs, drawn by `lineup.js` on a canvas). Everything from the first rounds is in `archive.html` (`posters/archive/list.js`). The flyers for each moment of the sale come from the studio, `campaign/`.
  - `social/`: the plan and the pieces. `social/feeds.html` opens on two whole accounts (`social/feed/accounts.js`, posts drawn by `social/feed/post.html`): a feed mixes dates, tickets, artists, films, questions and art. `motion/`: every film (`motion/films.json`), with the logo loops in `loops/`. `lab/`: 3D. `brand/`: logo, typefaces, colours, logo studies (not in use), and the thinking (`hub/`).
  - `campaign/looks/`: the seven graphic looks (Monuments leads). Pieces with `set: 'slide'` are the ten slides of the giants swipe post and `mon-big-*` / `mon-st-*` are Monuments with people; both show up in the pages by themselves. `codes.js` is the system: eight thrills, each with a word, a pattern, an icon, a giant and four colours. `pieces.js` lists every piece, `looks.js` says what each look is for, `piece.html?id=` draws one, `node campaign/looks/shot.mjs '<regex>'` exports to `out/`, then `python3 campaign/looks/thumbs.py`. Shown in `social/feeds.html` (profile, Stories, ads, ad sizes) and in the Eight looks part of `posters/`. `campaign/looks/index.html` is the shape maker. A new look or piece goes here, not on a new page.
- `tour/`: the run-through, screen by screen, for presenting: the best of every section, opened from the button on the front page. It is a way through pieces that live in the sections, so nothing new is made there: order, words and pieces are the `SLIDES` list in `tour/tour.js`. It has its own controls instead of the pill (arrows, space, clicker, F for full screen; on phones the screens stack). If a page it shows changes, take its captures in `tour/img/` again.
- The small pictures on `launch/all.html` are copies (`launch/thumbs/`). `python3 launch/thumbs.py` makes them again from the pieces they open; raise `?r=` in `all.js` after.
- `python3 tools/stale.py` before every push that touches flyers, posters or films: it lists small copies older than their original (`--fix` for the posters). Old copies are how removed shadows came back.
- Never run a finished film behind live text: its own words show through. Behind text goes a clean picture or a loop with no words (`rides-wide`, `floor-wide`, `first/night.mp4`).
- Giant words keep their natural letter spacing and sit in the middle. If a word does not fill the width, use a longer word, never wider gaps.
- Every page loads `brand/nav.js` (the pill at the bottom left): back to its section, menu, previous, next.
- Link thumbnails: one row per page in `home/og.py`, which also writes the tags.
- Local address: `python3 -m http.server 8766` in the folder above, then `http://localhost:8766/thrill-city/`. The scripts use it.
- `flyers/`, `pictures/first.html`, `pictures/out/`, `pictures/plates/` are the first rounds. Kept, not linked from the front page.
- The Films page (`motion/`) is the one place for every film (owner, 2026-12-27). The new videos live in their own repository, `n333k0/thrill-city-films` (Pages on, same address root), because this one is at the size limit: put a new film there and add it to `motion/films.json` with `../../thrill-city-films/<name>.mp4`. To test locally, serve the folder that holds both repositories. `motion/film/` keeps the first copies used by the run-through. How the owner judges a film is in `motion/CRITERIA.md` and the takes that are out are in `motion/REJECTED.md`: read both before any edit and check the film against them before showing it. Notes and rejections on each film are in the review room linked from the Films page.
- A film with versions is one card (2026-12-28): its files carry `label` (size), `look` (colour), `cap` (captions) and `end` (ending), and the card shows one row of buttons for each field that changes. HD masters are 1440 x 1080 and 1080 x 1920. `thrill-city-films` is full now (about 1,065 MB): the next films need another repository.
- Every new film, test or cut goes on the Films page in the same round it is made, in its group (owner, 2026-12-28): long films, party promos, the floating camera third, promos with a story, films with a voice. Low resolution first, HD only for the ones approved.
- Films from the real night: `motion/cut/` (start with its README). Words and cuts live in `films.py`; do not run `list.py` again: it would rewrite `motion/films.json` and lose the groups, ideas and covers set by hand. Group `earlier` only shows on `motion/?all=1`.
- New film: add it to `motion/films.json` by hand (`motion/build-index.py` would drop the ones added later). Flat drawn films use `motion/shared/flat.js`, see `motion/giants/` ; `motion/patterns/` does the same over pictures.
- `in-the-loop/`: the site we would build, always first on Websites. Its ride is the original neon track (owner's favourite, 2026-12-28): engine `src/glow.js`, look `glow.css`, `<body data-ride="glow">`. The painted steel track (`src/ride.js`) lives on in `loop-steel/`, with the same bundle and `site.css`. Sources in `in-the-loop/src/`; `sh in-the-loop/build.sh <folder with node_modules>` also builds the logo studio and the film `motion/ride/`.
- `signup/`: the sign-up pages from one file (`options.js`), gallery in `all.html`. `art/`: the art program, all proposals.
- `hand`, `park`, `midway`, `front-row` came from the owner's Codex work (originals in `~/Developer/RASA/sources/thrill-city` on the owner’s computer).

## Look
- No shadow or dark blob behind the logo or the words, anywhere (owner, 2026-12-26). If they do not read, darken the picture.
- Not used any more (owner, 2026-12-26): the line or track drawings, spiral rings and blank tickets, and words over the three-picture swipe posts. The files stay, off the pages.
- 3D has to look built: noise-made bumps and roughness, clear coat, soft shadows, reflections from the picture behind. A real picture behind a 3D track beats a full 3D world. After a scene changes, render its film again.
- Films: real footage first. Weak 3D is never shown. Every film says one thing, and its words change and make sense together; a lone phrase like "eyes wide open" says nothing.
- The 2025 film (`brand/video/reel-2025.mp4`) is the strongest real footage: on the site, in the feed and at the end of the promos in the run-through.
- Order on every page (owner, 2026-12-28): the long films first (Wide Awake "When the world sleeps, the park awakens", House Music, Hold On, She Takes Your Hand), then the party promos, then everything else. The Films page and the run-through take them from `home/films.js`; the Films page follows the order of `motion/films.json`. The Invite leads the party promos on the front page (owner, 2026-12-28): it is the one the owner shows without opening Films.
- The Films page plays one film at a time and nothing starts by itself (owner, 2026-12-28). A replaced cut stays in the Archive of its group: `"archive": true` in `motion/films.json`, new id and new file name for the new cut.
- Approve, Reject and Comment live on each card of the Films page (`motion/review.js`). Answers stay in the browser of whoever gives them, and "Copy my answers" turns them into text to send. No page links to the private claude.ai review room: clients cannot open it.
- A cover shows its own story and no two films share one: `motion/covers.py` cuts it from the film into `motion/cover/`.
- One logo only: `brand/logo/thrill-city.png`, in its own colours, always on dark. Never recoloured, redrawn, flattened or set as text. On every page, same treatment: plain, about 50 px high in a bar, never in a box. If the picture is light, darken the picture.
- Type: Anton (condensed) for every headline, on sites, flyers, emails and films. The one exception is the colour route, which uses Google Sans Flex with stretching widths. Archivo wide for section names, Archivo for text. Instrument Serif is only an option, shown on the Brand page and in the flyers switch. Tokens: `--head` in `brand/brand.css`.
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

## Order and colour (owner, 2026-12-28)

- Words over a photo are always white (the house cream). Colour words only on flat colour, patterns or cut-outs on colour. `posters/posters.js` (`white`) and the last lines of `campaign/looks/pieces.js` apply it, so a new flyer gets it too.
- Films: the long ones first, then the music promos (Misbehave, What Is Luv...), then the 2025 night, then the promos with a story. Same order on the front page and in the run-through.
- Pictures: the newest sets first; the geometric ones (monuments, toys, gates, in the park) and the installations last. The run-through opens on a new picture and keeps the giants for the end.

## 3D (owner, 2026-12-28)

- Weak 3D never ships. Every scene has a real place behind it (`lab/place.js` lays a wide campaign picture round the camera and into the reflections), tubes of light with a white core that colour what is near them, wet or mirrored ground, drifting fog, soft shadows, occlusion, relief and roughness maps, light through thin parts, rim light, caustics, bloom and filmic tone mapping.
- After changing a scene: new `lab/<scene>/still.jpg` and `still-flat.jpg` (same second, `?look=flat`), `lab/img/<scene>.jpg`, thumbnails with `home/og.py`, and check it holds 60 frames a second.
