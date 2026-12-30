// The eight ways inside Colour thrill. One entry per way: the overview, the pages in each folder and the menu read it.
// open: the full-screen opening. rows: the gallery, one array per row; a row always fills the width, whatever the sizes in it.
// A live piece is { r: size, S: what the engine draws, c: caption }. A finished picture is { img, href, r, c }.
const N = ['Headliner One', 'Special Guest', 'Local Hero', 'Opening Set', 'Secret Set'], L = [...N, 'Artist Name', 'Headliner Two', 'Sunrise Set', 'Live Act', 'Artist Name', 'House Band'];
const p = (r, comp, words, seed, c, x = {}) => ({ r, c, S: { comp, words, seed, size: r, ...x } });
const look = (id, c, r = 'post') => ({ img: `campaign/looks/t/${id}.webp`, href: `campaign/looks/out/${id}.jpg`, r, c }), pic = (id, c, r = 'post') => ({ img: `pictures/all/t/${id}.webp`, href: `pictures/all/${id}.jpg`, r, c });
const g = (r, cut, words, seed, shape, c, x) => p(r, 'giant', words, seed, c, { pic: `${cut}-cut.webp`, shape, ...x });
export const WAYS = [
  { id: 'blocks', name: 'Blocks', kind: 'flat', line: 'Names and shapes share one wall, and the wall keeps moving.',
    what: ['Every row is a colour, a shape and a name. When a name grows, the shape beside it gives up the room. A set list becomes a picture without any photo in it.', 'It takes three names or thirty, so the lineup can grow every week and still look like the same event.'], use: ['Lineups', 'Set times', 'Stage signs', 'Artist posts', 'Big screens'],
    open: { comp: 'blocks', words: ['Stage 3'], seed: 5, info: 0, logo: 0, names: ['Headliner One', 'Special Guest', 'Local Hero', 'Opening Set', 'Secret Set', 'Sunrise Set'] },
    rows: [[p('post', 'blocks', ['Stage 1'], 1, 'Stage 1'), p('post', 'blocks', ['Stage 2'], 14, 'Stage 2', { names: ['Headliner Two', 'Live Act', 'House Band', 'Sunrise Set'] }), p('post', 'blocks', ['Stage 3'], 9, 'Stage 3', { names: L.slice(0, 7) })],
      [p('screen', 'blocks', ['Tonight'], 7, 'Screen beside the stage'), p('story', 'blocks', ['Up next'], 4, 'Story', { names: N.slice(0, 4) })],
      [p('post', 'frame', ['Artist Name'], 3, 'Artist post, with a stand-in photo', { pic: 'dk-loop.jpg', py: .75 }), p('post', 'quilt', [], 6, 'Pattern', { dens: .35 }), p('post', 'quilt', [], 21, 'Pattern', { dens: .75 }), p('post', 'frame', ['Local Hero'], 12, 'Artist post, with a stand-in photo', { pic: 'dk-scream.jpg' })],
      [p('strip', 'quilt', [], 8, 'LED strip', { dens: .5, logo: 0 })]] },
  { id: 'stretch', name: 'Stretch', kind: 'flat', line: 'One word, pulled until it feels like the drop.',
    what: ['Every letter can be thin or as wide as a wall. A swell runs through the word and the letters make room for each other, so the word speeds up, squeezes and lands.', 'The type does the talking. It needs no picture, it weighs nothing online and it reads at any size.'], use: ['Headlines', 'Countdowns', 'Lineup reveals', 'Reel openers', 'Merch'],
    open: { comp: 'wall', words: ['Thrill'], seed: 1, dens: .28 },
    rows: [[p('post', 'mirror', ['Louder'], 2, 'Post', { turn: 1 }), p('post', 'wall', ['Ride'], 1, 'Post'), p('post', 'lineup', [], 6, 'Lineup, each name takes its turn', { names: L, loop: 6 })],
      [p('story', 'peaks', ['Let', 'go'], 3, 'Story'), p('screen', 'lineup', [], 6, 'Lineup on a wide screen', { names: L, loop: 6 })],
      [p('post', 'mirror', ['24', 'hours'], 4, 'Countdown', { pal: 'gold' }), p('post', 'wall', ['Scream'], 3, 'Poster', { dens: .1, turn: 1 }), p('post', 'peaks', ['Go', 'again'], 5, 'Post'), p('post', 'wall', ['Now'], 3, 'Poster', { pal: 'pair', dens: .5 })],
      [p('strip', 'wall', ['Thrill seekers'], 3, 'LED strip', { dens: .16 })]] },
  { id: 'dizzy', name: 'Dizzy', kind: 'flat', line: 'Patterns that pull you in, with a word to hold on to.',
    what: ['Rays, rings and checks that never stop opening. Your eye goes to the middle, and that is where the word sits, on its own solid block.', 'This is the loud one on stage: it loops without a cut, so it can run behind a whole set.'], use: ['Stage visuals', 'Presale day', 'Reel openers', 'Totems', 'Tote bags'],
    open: { comp: 'optic', words: ['Look', 'down'], seed: 1, info: 0, logo: 0, dens: .6 },
    rows: [[p('post', 'burst', ['Three', 'stages'], 4, 'Post'), p('post', 'rings', ['Again'], 2, 'Post'), p('post', 'weave', ['Hold', 'tight'], 3, 'Post')],
      [p('screen', 'burst', ['Presale'], 4, 'Screen', { turn: 1, dens: .7, info: 0, logo: 0 }), p('story', 'optic', ['Look', 'down'], 1, 'Story')],
      [p('post', 'weave', ['Feet off'], 9, 'Post', { turn: 1, dens: .7 }), p('post', 'optic', ['No', 'brakes'], 3, 'Post', { pal: 'pair', dens: .3 }), p('post', 'rings', ['Turn', 'it up'], 5, 'Post', { turn: 1, dens: .6 }), p('post', 'burst', ['Go'], 2, 'Post', { dens: .15, pal: 'jungle' })],
      [p('strip', 'weave', [], 5, 'LED strip', { dens: 1, logo: 0, info: 0 })]] },
  { id: 'ribbons', name: 'Ribbons', kind: 'flat', line: 'Tape, bars and lines of copy that run past you.',
    what: ['Anything long and thin becomes a line of type: wristbands, lanyards, barrier tape, the strip under a screen, the top of an email.', 'It carries the small information, so dates, gates and rules look like part of the party.'], use: ['Wristbands', 'Lanyards', 'Barrier tape', 'Email headers', 'Merch labels'],
    open: { comp: 'tapes', words: ['Thrill seekers only', 'After dark', 'Los Angeles'], seed: 3, dens: .6 },
    rows: [[p('post', 'tapes', ['Thrill seekers only', 'After dark', 'Los Angeles'], 13, 'Post'), p('post', 'pills', ['Presale', 'Los Angeles', 'Sign up'], 12, 'Post'), p('post', 'read', ['The doors open after dark', 'One ticket opens every ride'], 7, 'Post')],
      [p('story', 'pills', ['May 1', 'After dark', 'Sign up'], 3, 'Story', { pal: 'candy' }), p('screen', 'pills', ['Gate 2', 'This way', 'Lockers'], 5, 'Way-finding screen')],
      [p('post', 'tapes', ['Hold tight', 'Hands up'], 21, 'Post', { turn: 1, dens: .3 }), p('post', 'read', ['Go again', 'Go again'], 2, 'Post', { turn: 1, dens: .2 }), p('post', 'pills', ['VIP', 'Artist', 'Crew'], 8, 'Post', { pal: 'prime' }), p('post', 'tapes', ['Scream', 'Louder', 'Again'], 6, 'Post', { dens: 1, pal: 'ultra' })],
      [p('strip', 'pills', ['Sign up for presale'], 8, 'LED strip', { dens: 0 })]] },
  { id: 'giants', name: 'Giants', kind: 'built', line: 'Each thrill gets a building, standing in the same colours.',
    what: ['Eight giants, one per thrill, built out of the same stripes, rings and steps as the flat shapes. Put one on moving colour and the two layers lock together.', 'They are the faces of the campaign: the first post, the billboard, and the vote for which thrill people come for.'], use: ['Launch posts', 'Billboards', 'Pick your thrill vote', 'Paid posts', 'Tickets'],
    open: { comp: 'giant', words: ['Pick your', 'thrill'], seed: 0, pic: 'mon-tower-cut.webp', shape: 'rays', info: 0, logo: 0, dens: .6 },
    rows: [[g('post', 'mon-drop', ['Let go'], 0, 'stripes', 'Drop'), g('post', 'mon-loop', ['Go again'], 1, 'ring', 'Loop'), g('post', 'mon-spin', ['Spin out'], 3, 'rays', 'Spin'), g('post', 'mon-climb', ['Hold tight'], 2, 'steps', 'Climb')],
      [g('post', 'mon-float', ['Feet off'], 1, 'dots', 'Float', { turn: 1 }), g('post', 'mon-crash', ['No brakes'], 4, 'burst', 'Crash'), g('post', 'mon-scream', ['Scream'], 2, 'arch', 'Scream', { turn: 1 }), g('post', 'mon-loud', ['Turn it up'], 3, 'box', 'Loud', { turn: 1 })],
      [g('screen', 'mon-loop', ['Go', 'again'], 0, 'ring', 'Billboard', { turn: 1 }), g('story', 'mon-crash', ['No', 'brakes'], 1, 'rays', 'Story')],
      [look('mon-swipe-1', 'The night version'), look('mon-swipe-3', 'The night version'), look('mon-swipe-6', 'The night version'), look('mon-swipe-7', 'The night version')],
      [pic('big-loop', 'Full scene'), pic('big-scream', 'Full scene'), pic('big-climb', 'Full scene'), pic('big-loud', 'Full scene')]] },
  { id: 'park', name: 'In the park', kind: 'built', line: 'The rides, the tents and the gate, painted in the system.',
    what: ['The same shapes painted on what is already there: the wheel, the carousel, the swings, the train. Tents and flags carry one pattern each, so people can say meet me at the yellow one.', 'It gives the photos of the night their own colour, and it turns every ride into a sign.'], use: ['Site dressing', 'Tents and flags', 'Ride wraps', 'Wristbands', 'Press pictures'],
    open: { comp: 'giant', words: ['Meet me', 'here'], seed: 1, pic: 'tnt-wheel-cut.webp', shape: 'burst', info: 0, logo: 0, dens: .8 },
    rows: [[pic('tnt-stage', 'The main stage'), pic('tnt-gate', 'The gate'), pic('tnt-swing', 'The swings'), pic('tnt-stage-blue', 'Second stage')],
      [g('post', 'tnt-carousel', ['Off the', 'carousel'], 1, 'rays', 'Post'), g('post', 'tnt-tent-spin', ['Under', 'the tent'], 1, 'peaks', 'Post', { turn: 1 }), g('post', 'tnt-tent-climb', ['Over', 'the top'], 4, 'stripes', 'Post')],
      [pic('tnt-train', 'The train'), pic('tnt-flags', 'Flags'), pic('tnt-bands', 'Wristbands'), pic('mon-city', 'The whole park')]] },
  { id: 'toys', name: 'Toys', kind: 'built', line: 'The shapes blown up, shiny and ready to grab.',
    what: ['One inflatable per thrill, plus a set of toy worlds. They are light, funny and easy to pick out in a feed full of faces.', 'Use them small and often: stickers, reactions, paid posts, the picture on a tier. The giants keep the big moments.'], use: ['Paid posts', 'Stickers', 'Ticket tiers', 'Merch', 'Story reactions'],
    open: { comp: 'giant', words: ['Hands', 'up'], seed: 2, pic: 'ico-loud-cut.webp', shape: 'ring', info: 0, logo: 0, dens: .7 },
    rows: [[g('square', 'ico-drop', ['Drop'], 1, 'rays', 'Drop', { info: 0, logo: 0 }), g('square', 'ico-loop', ['Loop'], 0, 'ring', 'Loop', { info: 0, logo: 0 }), g('square', 'ico-spin', ['Spin'], 1, 'burst', 'Spin', { info: 0, logo: 0, turn: 1 }), g('square', 'ico-climb', ['Climb'], 2, 'steps', 'Climb', { info: 0, logo: 0, turn: 1 })],
      [g('square', 'ico-float', ['Float'], 4, 'dots', 'Float', { info: 0, logo: 0 }), g('square', 'ico-crash', ['Crash'], 3, 'check', 'Crash', { info: 0, logo: 0 }), g('square', 'ico-scream', ['Scream'], 3, 'arch', 'Scream', { info: 0, logo: 0, turn: 1 }), g('square', 'ico-loud', ['Loud'], 0, 'box', 'Loud', { info: 0, logo: 0, turn: 1 })],
      [look('toy-hands', 'Post'), look('toy-eyes', 'Post'), look('toy-cars', 'Post'), look('toy-loop', 'Post')], [look('toy-st-hands', 'Story', 'story'), look('toy-st-stars', 'Story', 'story'), look('toy-st-zoo', 'Story', 'story'), look('toy-st-eyes', 'Story', 'story')]] },
  { id: 'installations', name: 'Installations', kind: 'built', line: 'Art you walk into, framed by the system.',
    what: ['The art pieces keep their own light and their own author. The colour system does the framing: the label, the map, the post that sends people there.', 'It keeps the art program inside the campaign and lets each artist look like themselves.'], use: ['Art program', 'Artist posts', 'Park map', 'Sponsors', 'Press'],
    open: { comp: 'frame', words: ['Who lit', 'the night'], seed: 5, pic: 'am-arches.jpg', info: 0, logo: 0, py: .5 },
    rows: [[p('post', 'frame', ['Walk in'], 2, 'Art post', { pic: 'am-poppy.jpg', py: .4 }), p('post', 'frame', ['Look up'], 6, 'Art post', { pic: 'am-volume.jpg', py: .4 }), p('post', 'frame', ['Stay late'], 9, 'Art post', { pic: 'am-wave.jpg', py: .4 })],
      [pic('am-neon', 'Neon hands'), pic('am-portrait', 'Light portrait'), pic('big-avenue', 'The avenue'), pic('big-parade', 'The parade')]] },
];
/** every thrill in the three materials */
export const CODES = [['drop', 'Drop', 'stripes'], ['loop', 'Loop', 'ring'], ['spin', 'Spin', 'pin'], ['climb', 'Climb', 'steps'], ['float', 'Float', 'dots'], ['crash', 'Crash', 'burst'], ['scream', 'Scream', 'arch'], ['loud', 'Loud', 'box']];
export const R = { post: 4 / 5, story: 9 / 16, square: 1, screen: 16 / 9, strip: 5 };
/** the link that opens a piece in the maker */
export const pack = (S) => { const o = {}; for (const [k, v] of Object.entries(S)) if (!['img', 'hits', 'near', 'mx', 'follow', 't0', 'still'].includes(k)) o[k] = v; return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/=+$/, ''); };
export const unpack = (h) => { try { return JSON.parse(decodeURIComponent(escape(atob(h)))); } catch { return null; } };
