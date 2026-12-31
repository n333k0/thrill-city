Mockup scenes. Each one is built in Blender from code and saved as grey layers, so the page can light it with any identity's colours.

1. `Blender -b -P stage.py -- <folder> 100 64` renders the screen's light, lamps A, lamps B and the night, and writes `quad.json` (where the screen is).
2. `crowd.py` cuts the people out of our own picture `pictures/all/tnt-stage-blue.jpg`.
3. `pack.py <folder> ../../img/mk/<name>.webp <w> <h> <columns> <layers…>` puts the layers in one picture.
4. The quad goes in `SCENES` in `colour/mock.js`; `colour/place.js` puts the live piece on the screen.

The shirts and the cap come from the same grey layers. `live.py` renders them turning, `colour/wear.js` puts the art on the cloth and the ground behind, and `colour/src/film.mjs` films them. The films live in the thrill-city-logo-films repository, in `wear/`.
