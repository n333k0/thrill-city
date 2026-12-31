// The thirteen identities inside Colour thrill. pick: 1 = one of the three that lead, with ticket, sign-up and emails. One entry each: the overview, the page in each folder, the menu, the front page and the tour read it.
// Same territory, thirteen brandings: each has its own colours, shapes, letters and way of moving. They are drawn in ids.js; Blocks and Giants come from engine.js.
// open: the full-screen opening. rows: the gallery, one array per row; a row always fills the width, whatever the sizes in it.
// A live piece is { r: size, S: what the engine draws, c: caption }. passes: four passes with their lanyards. straps: the bands under them.
import './ids.js?r=10'; import './mosaic.js?r=8'; import './cube.js?r=1'; import './patterns.js?r=1'; import './grounds.js?r=8';
const N = ['Headliner One', 'Special Guest', 'Local Hero', 'Opening Set', 'Secret Set', 'Sunrise Set'];
const mk = (comp, base = {}) => (r, words, seed, c, x = {}) => ({ r, c, S: { comp, words, seed, size: r, logo: 0, ...base, ...x } });
const ROLES = [['Artist', 'Backstage'], ['VIP', 'All areas'], ['Crew', 'Stage 2'], ['Press', 'Photo pit']], BANDS = [['Thrill seekers', 'After dark'], ['Hold tight', 'Los Angeles']];
const set = (comp, fx = () => ({})) => ({ passes: ROLES.map((words, i) => ({ comp, part: 'pass', pal: comp, words, seed: i, logo: 0, ...fx(i) })), straps: BANDS.map((words, i) => ({ comp, part: 'strap', pal: comp, words, seed: i, logo: 0, loop: 8, ...fx(i) })) });
const b = (r, comp, words, seed, c, x = {}) => mk(comp)(r, words, seed, c, x), nm = (n = 6) => ({ part: 'names', names: N.slice(0, n) });
const acid = mk('acid', { pal: 'acid' }), chrome = mk('chrome', { pal: 'chrome' }), live = mk('live', { pal: 'live' }), spec = mk('spectrum', { pal: 'spectrum' }), duo = mk('duo', { pal: 'duo' }), slide = mk('slide', { pal: 'slide' }), foil = mk('foil', { pal: 'foil' }), op = mk('op', { pal: 'op' }), big = mk('giant'), mos = mk('mosaic', { pal: 'mosaic' }), cu = mk('cube'), pt = mk('patterns', { pal: 'patterns' });
const m = (x) => `@ch-${x}.webp`, a = (x) => `@art-${x}.webp`;
export const WAYS = [
  { id: 'cube', name: 'Cube', kind: '3d', first: 1, line: 'One square that turns into type, into a lineup and into a box you can spin.',
    what: ['Six shapes, six signs and seven flat colours, all on one square. Words change width and weight until they touch every side, so any message fills any size.', 'Put a shape, a name and an hour together and you have a line of the lineup. Fold the lines and you have a block that spins with a different message on each side.'], use: ['Lineup and set times', 'Artist posts', 'Signs around the site', 'Giant boxes', 'Street posters'],
    open: { comp: 'cube', words: [], seed: 0, turn: 13, loop: 9, info: 0, logo: 0 },
    rows: [[cu('post', [], 0, 'Block over a headline', { turn: 14, names: N }), cu('post', [], 0, 'Rolling lineup', { turn: 15, ...nm() }), cu('post', [], 0, 'Letter blocks', { turn: 16, info: 0 })],
      [cu('screen', ['Ride', 'all night'], 1, 'Block over a headline', { turn: 14, names: N, loop: 7 }), cu('story', [], 0, 'From flat to box', { turn: 21, form: 2, names: N, loop: 10 })],
      [cu('post', [], 0, 'The tower', { turn: 18, names: N }), cu('post', [], 0, 'Big squares', { turn: 17 }), cu('post', [], 1, 'All around', { turn: 19, names: N }), cu('post', [], 2, 'Block field', { turn: 20, info: 0 })],
      [cu('screen', ['Hold', 'tight'], 3, 'Letter blocks', { turn: 16, info: 0 }), cu('story', [], 2, 'Rolling lineup', { turn: 15, names: N })],
      [cu('post', [], 0, 'Word card'), cu('post', [], 1, 'The cube', { turn: 11 }), cu('post', ['Stage 3'], 2, 'Set times', nm())],
      [cu('screen', [], 2, 'Artist screen, 2025 performer', { turn: 3, pic: a('gold'), dens: .3 }), cu('story', [], 0, 'Story, 2025 performer', { turn: 3, pic: a('laser'), dens: .3 })],
      [cu('post', ['Three', 'stages'], 1, 'The burst', { turn: 2 }), cu('post', [], 0, 'Artist card, 2025 performer', { turn: 4, pic: a('mask'), dens: .3 }), cu('post', ['Thrill', 'city'], 0, 'Three bands', { turn: 5 }), cu('post', [], 3, 'Artist post, 2025 performer', { turn: 3, pic: a('moon'), dens: .8 })],
      [cu('screen', [], 0, 'The box, opening', { turn: 12, loop: 7, names: N }), cu('story', [], 1, 'The box, opening', { turn: 12, loop: 7 })],
      [cu('post', [], 1, 'Word card'), cu('post', [], 2, 'Word card'), cu('post', [], 3, 'Word card'), cu('post', [], 4, 'Word card'), cu('post', [], 5, 'Word card')],
      [cu('screen', ['After', 'hours'], 1, 'Falling squares', { turn: 6 }), cu('story', [], 2, 'Three tiles', { turn: 7 })],
      [cu('post', [], 0, 'Art installations', { turn: 9 }), cu('post', [], 1, 'Artist card, 2025 performer', { turn: 4, pic: a('gold'), dens: .8 }), cu('screen', [], 1, 'Lineup', { turn: 8 })],
      [0, 1, 2, 3, 4, 5].map((i) => cu('square', [], i, ['Water', 'Shade', 'First aid', 'Signal', 'Sound', 'Programme'][i], { turn: 10, info: 0 }))], ...set('cube', () => ({ pal: 'full' })) },
  { id: 'patterns', name: 'Patterns', kind: '3d', second: 1, line: 'Eight thrills. Each one is a pattern, four colours and a monument that wears them.',
    what: ['Drop, Loop, Spin, Climb, Float, Crash, Scream and Loud. Each has a square pattern that moves the way it feels, and it always repeats in whole pieces, from a pass to a building.', 'The same patterns are painted on eight monuments, shown here as ideas for the park. Change the colours and both change together.'], use: ['Gates and monuments', 'Stage names', 'Maps and signs', 'Artist passes', 'Merch and fabric'],
    open: { comp: 'patterns', pal: 'patterns', words: ['Pick', 'your', 'thrill'], turn: 8, seed: 1, loop: 9, info: 0, logo: 0 },
    rows: [[pt('post', [], 6, 'Scream', { turn: 1 }), pt('post', [], 1, 'Pattern lineup', { turn: 3, ...nm() }), pt('post', [], 2, 'The message in bands', { turn: 9 })],
      [pt('screen', [], 1, 'Towers', { turn: 8 }), pt('story', [], 3, 'Climb', { turn: 1 })],
      [pt('post', [], 2, 'Spin', { turn: 1 }), pt('post', [], 5, 'Letters cut from the pattern', { turn: 4 }), pt('post', [], 0, 'All eight', { turn: 2 }), pt('post', [], 4, 'Half pattern, half word', { turn: 5 })],
      [pt('screen', ['Turn', 'it up'], 7, 'Loud, on a wide screen', { turn: 1 }), pt('story', [], 6, 'Towers', { turn: 8 })],
      [pt('post', [], 5, 'Crash', { turn: 1 }), pt('post', [], 3, 'The gate', { turn: 6 }), pt('post', ['Hold', 'tight'], 3, 'One thrill', { turn: 0 }), pt('post', [], 4, 'Patchwork', { turn: 7 })],
      [pt('screen', [], 4, 'Pattern lineup, wide', { ...nm(), turn: 3 }), pt('story', [], 0, 'All eight', { turn: 2 })],
      [[9, 'Carousel'], [10, 'Big wheel'], [11, 'Spinning tent'], [8, 'Scream tower'], [1, 'Loop']].map(([i, n]) => pt('post', [], i, n, { turn: 1 })),
      [pt('screen', [], 1, 'The gate, wide', { turn: 6 }), pt('story', [], 0, 'Drop', { turn: 1 })],
      [0, 1, 2, 3, 4, 5, 6, 7].map((i) => pt('square', [], i, ['Drop', 'Loop', 'Spin', 'Climb', 'Float', 'Crash', 'Scream', 'Loud'][i], { part: 'bg', turn: 0, dens: .1, info: 0 }))], ...set('patterns') },
  { id: 'acid', pick: 1, name: 'Acid', kind: 'flat', line: 'Acid yellow, violet and tape that crosses everything.',
    what: ['Grids, checks and tape in acid yellow, violet and black, with one hot gradient that shows up once per piece. The word sits in a frame that keeps pulling it.', 'The sharpest one. It feels like a poster going up five minutes before the doors open.'], use: ['Launch week', 'Street posters', 'Barrier tape', 'Drop posts', 'Merch'],
    open: { comp: 'acid', pal: 'acid', words: ['After', 'dark'], seed: 2, info: 0, logo: 0 },
    rows: [[acid('post', ['Hold', 'tight'], 1, 'Poster'), acid('post', ['Louder'], 2, 'Poster', { turn: 1 }), acid('post', ['Lineup'], 3, 'Lineup', nm())],
      [acid('screen', ['Lineup'], 1, 'Lineup on a wide screen', { ...nm(), turn: 1 }), acid('story', ['Go', 'again'], 4, 'Story')],
      [acid('post', ['Ride', 'or', 'dance'], 5, 'Poster', { turn: 2 }), acid('post', ['One', 'night'], 8, 'Poster'), acid('post', ['Three', 'stages'], 6, 'Poster', { turn: 1 }), acid('post', ['Scream'], 7, 'Poster', { turn: 2 })]], ...set('acid') },
  { id: 'chrome', pick: 1, name: 'Chrome', kind: '3d', line: 'Real metal on two flat colours, with letters made of squares.',
    what: ['Six metal charms, one per piece: a star, cherries, a bolt, a knot, a flower and a heart. They turn, they stop facing you, and everything behind them stays flat.', 'Grey and acid green lead. Red, blue and black take over for each stage or role.'], use: ['Passes', 'Stickers', 'Merch', 'Paid posts', 'Ticket tiers'],
    open: { comp: 'chrome', pal: 'chrome', words: ['Press', 'start'], seed: 0, pair: 0, pic: m('star'), info: 0, logo: 0 },
    rows: [[chrome('post', ['Hold', 'tight'], 1, 'Poster', { pic: m('star') }), chrome('post', ['Louder'], 2, 'Poster', { pic: m('cherry') }), chrome('post', ['Go', 'again'], 0, 'Poster', { pic: m('knot') })],
      [chrome('screen', ['After', 'dark'], 3, 'Screen', { pic: m('flower'), info: 0 }), chrome('story', ['Pick', 'yours'], 4, 'Story', { pic: m('heart') })],
      [chrome('post', ['Lineup'], 3, 'Lineup', { pic: m('bolt'), ...nm() }), chrome('post', ['Ride'], 5, 'Poster', { pic: m('heart') }), chrome('post', ['Scream'], 4, 'Poster', { pic: m('bolt') }), chrome('post', ['Lineup'], 0, 'Lineup', { pic: m('star'), pair: 0, ...nm() })]], ...set('chrome', (i) => ({ pic: m(['star', 'cherry', 'bolt', 'knot'][i]), pair: [1, 2, 0, 3][i] })) },
  { id: 'headliners', pick: 1, name: 'Headliners', kind: 'artist', line: 'The artist up front, with two flat copies jumping out on the beat.',
    what: ['One artist, one colour, one pattern. The colour changes on the beat and the frame of shapes changes with it.', 'The performers here are from Thrill City 2025. They stand in until the 2027 lineup is ready, and then each artist takes a colour.'], use: ['Artist posts', 'Lineup reveals', 'Set time stories', 'Stage screens', 'Artist passes'],
    open: { comp: 'live', pal: 'live', words: ['Artist Name'], seed: 2, pic: a('gold'), info: 0, logo: 0 },
    rows: [[live('post', ['Artist Name'], 0, 'Artist post, 2025 performer', { pic: a('laser') }), live('post', ['Artist Name'], 1, 'Artist post, 2025 performer', { pic: a('mask') }), live('post', ['Artist Name'], 3, 'Artist post, 2025 performer', { pic: a('moon') })],
      [live('screen', ['Lineup'], 1, 'Lineup on the stage screens', nm(4)), live('story', ['Up next'], 2, 'Set time story', { pic: a('gold') })],
      [live('post', ['Lineup'], 3, 'Lineup post', nm(4)), live('post', ['Up next'], 6, 'Set time post', { pic: a('gold') }), live('post', ['Tonight'], 9, 'Post', { pic: a('mask') }), live('post', ['Lineup'], 6, 'Lineup post', nm(4))]], ...set('live', (i) => ({ pic: a(['gold', 'laser', 'mask', 'moon'][i]) })) },
  { id: 'blocks', name: 'Blocks', kind: 'flat', line: 'Names and shapes share one wall. Change the colours and it is a new night.',
    what: ['Every row is a colour, a shape and a name. When a name grows, the shape beside it gives up the room.', 'This is the one that changes colour and keeps its shapes. Eight palettes cover the stages, the weeks of the campaign and the party.'], use: ['Lineups', 'Set times', 'Stage signs', 'Big screens', 'Countdowns'],
    open: { comp: 'blocks', words: ['Stage 3'], seed: 5, info: 0, logo: 0, names: N },
    rows: [[b('post', 'blocks', ['Stage 1'], 1, 'Stage 1'), b('post', 'wall', ['Ride'], 1, 'Poster'), b('post', 'blocks', ['Stage 3'], 9, 'Stage 3', { names: [...N, 'Live Act'] })],
      [b('post', 'blocks', ['Stage 1'], 1, 'Neon jungle', { pal: 'jungle' }), b('post', 'blocks', ['Stage 1'], 1, 'Gold rush', { pal: 'gold' }), b('post', 'blocks', ['Stage 1'], 1, 'Ultraviolet', { pal: 'ultra' }), b('post', 'blocks', ['Stage 1'], 1, 'Candy', { pal: 'candy' }), b('post', 'blocks', ['Stage 1'], 1, 'One ink', { pal: 'pair' })],
      [b('screen', 'blocks', ['Tonight'], 7, 'Screen beside the stage'), b('story', 'peaks', ['Let', 'go'], 3, 'Story')],
      [b('post', 'burst', ['Three', 'stages'], 4, 'Post'), b('post', 'quilt', [], 6, 'Pattern', { dens: .35 }), b('post', 'peaks', ['Go', 'again'], 5, 'Post'), b('post', 'quilt', [], 21, 'Pattern', { dens: .75 })],
      [b('post', 'sheet', ['Stage 3'], 3, 'Stage sheet', nm()), b('post', 'count', ['10', 'days to go'], 1, 'Countdown'), b('post', 'pixels', ['Go', 'again'], 2, 'Falling squares')],
      [b('screen', 'towers', ['Tonight'], 2, 'Screen'), b('story', 'sunrise', ['After', 'dark'], 1, 'Story')]],
    passes: ROLES.map((words, i) => ({ comp: 'pass', words, seed: i, turn: [1, 0, 2, 3][i], shape: ['', 'burst', '', 'flower'][i], logo: 0 })), straps: BANDS.map((w, i) => ({ comp: 'strap', words: [w[0]], seed: i, shape: ['burst', 'arch'][i], loop: 8 })) },
  { id: 'spectrum', name: 'Spectrum', kind: 'flat', line: 'Black, white and one gradient that never stops travelling.',
    what: ['One word, repeated wide, narrow and upside down, with its own echo under it. The light runs through the letters from one side to the other.', 'It needs no pictures and no shapes. On a screen it lights the crowd, and in print the black does the work.'], use: ['Stage screens', 'Lineups', 'Reel openers', 'LED strips', 'T-shirts'],
    open: { comp: 'spectrum', pal: 'spectrum', words: ['After', 'dark'], seed: 2, info: 0, logo: 0, dens: .4 },
    rows: [[spec('post', ['Hold', 'tight'], 1, 'Poster'), spec('post', ['Lineup'], 3, 'Lineup', nm()), spec('post', ['Louder'], 2, 'Poster')],
      [spec('screen', ['Lineup'], 1, 'Lineup on a wide screen', nm()), spec('story', ['Go', 'again'], 0, 'Story')],
      [spec('post', ['Ride'], 4, 'Poster', { dens: .1 }), spec('post', ['Dance'], 5, 'Poster', { dens: 1 }), spec('post', ['One', 'night'], 0, 'Poster', { dens: .3 }), spec('post', ['Scream'], 6, 'Poster', { dens: .7 })]], ...set('spectrum') },
  { id: 'two-ink', name: 'Two ink', kind: 'flat', line: 'Two colours and one huge, simple shape.',
    what: ['The simplest one. Two inks per piece and a shape cut so large that you only see part of the idea.', 'Each stage or role takes a pair. It prints cheap on paper, fabric and plastic, and you can tell the pairs apart from across the park.'], use: ['Passes', 'Tickets', 'Wayfinding', 'Printed posters', 'Fabric'],
    open: { comp: 'duo', pal: 'duo', words: ['After', 'dark'], seed: 2, pair: 1, form: 0, info: 0, logo: 0 },
    rows: [[duo('post', ['Hold', 'tight'], 1, 'Poster', { pair: 1, form: 1 }), duo('post', ['Lineup'], 3, 'Set times', { pair: 3, form: 2, ...nm() }), duo('post', ['Louder'], 2, 'Poster', { pair: 2, form: 2 })],
      [duo('screen', ['After', 'dark'], 4, 'Screen', { pair: 2, form: 2, info: 0 }), duo('story', ['Go', 'again'], 0, 'Story', { pair: 0, form: 0 })],
      [duo('post', ['Ride'], 5, 'Poster', { pair: 4, form: 5 }), duo('post', ['Dance'], 6, 'Poster', { pair: 5, form: 7 }), duo('post', ['One night'], 7, 'Poster', { pair: 3, form: 4, turn: 1 }), duo('post', ['Turn it up'], 8, 'Poster', { pair: 0, form: 6, turn: 1 })]], ...set('duo', (i) => ({ pair: [0, 1, 2, 3][i], form: [0, 1, 2, 3][i] })) },
  { id: 'slide', name: 'Slide', kind: 'flat', line: 'Bars that hand their colour on, one step at a time.',
    what: ['Every bar moves from one colour to the next in clear steps. When the bar slides, the steps open like a deck of cards.', 'It sorts information on its own: a name, an hour and an arrow each have a place.'], use: ['Set times', 'Wayfinding', 'App screens', 'Countdowns', 'Emails'],
    open: { comp: 'slide', pal: 'slide', words: ['After', 'dark'], seed: 2, info: 0, logo: 0 },
    rows: [[slide('post', ['Hold', 'tight'], 1, 'Poster'), slide('post', ['Lineup'], 3, 'Set times', nm()), slide('post', ['Louder'], 2, 'Poster', { turn: 1 })],
      [slide('screen', ['Lineup'], 1, 'Set times on a wide screen', { ...nm(), turn: 1 }), slide('story', ['Go', 'again'], 0, 'Story')],
      [slide('post', ['Gate 2'], 4, 'Wayfinding', { dens: .1, info: 0 }), slide('post', ['May 1'], 3, 'Date post', { turn: 1, dens: .8 }), slide('post', ['Ride', 'dance', 'again'], 5, 'Poster', { dens: .3 }), slide('post', ['Lineup'], 2, 'Set times', { ...nm(), turn: 1 })]], ...set('slide') },
  { id: 'foil', name: 'Foil', kind: 'flat', line: 'Holographic foil, one black sign and neon straps.',
    what: ['The surface does the talking. Real foil in print, a slow bend of light on a screen, and one black sign on top.', 'The straps go the other way: zigzags in two neon colours, one pair per role.'], use: ['Passes', 'VIP kits', 'Tickets', 'Stickers', 'Invitations'],
    open: { comp: 'foil', pal: 'foil', words: ['After', 'dark'], seed: 0, info: 0, logo: 0 },
    rows: [[foil('post', ['Hold', 'tight'], 1, 'Poster'), foil('post', ['Lineup'], 3, 'Lineup', nm()), foil('post', ['Louder'], 2, 'Poster', { turn: 1 })],
      [foil('screen', ['Lineup'], 1, 'Lineup on a wide screen', nm()), foil('story', ['Go', 'again'], 0, 'Story')],
      [foil('post', ['Ride'], 0, 'Poster', { turn: 1 }), foil('post', ['Turn', 'it up'], 5, 'Poster'), foil('post', ['One', 'night'], 3, 'Poster'), foil('post', ['Scream'], 6, 'Poster', { turn: 1 })]], ...set('foil') },
  { id: 'dizzy', name: 'Dizzy', kind: 'flat', line: 'Black, white and one orange, moving until the floor tilts.',
    what: ['The checks swell and shrink so the poster seems to bend. In the other half of the set, the word is made only of lines.', 'It is the most graphic one, and it loops without a cut behind a whole set.'], use: ['Stage visuals', 'Totems', 'Tote bags', 'Reel openers', 'Floor graphics'],
    open: { comp: 'op', pal: 'op', words: ['Look', 'down'], seed: 2, info: 0, logo: 0 },
    rows: [[op('post', ['Hold', 'tight'], 1, 'Poster'), op('post', ['Louder'], 2, 'Poster', { turn: 1 }), op('post', ['Lineup'], 3, 'Lineup', nm())],
      [op('screen', ['Lineup'], 1, 'Lineup on a wide screen', nm()), op('story', ['Go', 'again'], 0, 'Story')],
      [op('post', ['Ride'], 4, 'Poster', { dens: 1 }), op('post', ['Let', 'go'], 5, 'Poster', { turn: 1, dens: .7 }), op('post', ['One', 'night'], 6, 'Poster', { dens: .1 }), op('post', ['Scream'], 7, 'Poster', { turn: 1, dens: 1 })]], ...set('op') },
  { id: 'giants', name: 'Giants', kind: '3d', line: 'Eight thrills, blown up like balloons, each with its own move.',
    what: ['A mouth with a track for a tongue, an arrow that falls, a speaker that thumps. One big glossy piece, one word, two flat colours behind.', 'The same eight thrills also stand as buildings, for the billboard and the map. People vote for theirs and it goes on their ticket.'], use: ['Pick your thrill vote', 'Mobile ads', 'Stickers', 'Shirts', 'Billboards'],
    open: { comp: 'ad', of: 'giants', ad: 'all', full: 1, pal: 'full', words: [], seed: 0, info: 0, logo: 0 },
    rows: [[big('post', ['Scream'], 2, 'Post', { pic: 'ico-scream-cut.webp', shape: 'arch', turn: 1, info: 0 }), big('post', ['Drop'], 1, 'Post', { pic: 'ico-drop-cut.webp', shape: 'rays', info: 0 }), big('post', ['Spin'], 3, 'Post', { pic: 'ico-spin-cut.webp', shape: 'ring', info: 0 })],
      [big('screen', ['Scream'], 0, 'Billboard', { pic: 'ico-scream-cut.webp', shape: 'rays', info: 0 }), big('story', ['Louder'], 1, 'Story', { pic: 'ico-loud-cut.webp', shape: 'rays', info: 0 })],
      [big('post', ['Loop'], 4, 'Post', { pic: 'ico-loop-cut.webp', shape: 'ring', turn: 1, info: 0 }), big('post', ['Climb'], 2, 'Post', { pic: 'ico-climb-cut.webp', shape: 'rays', info: 0 }), big('post', ['Float'], 3, 'Post', { pic: 'ico-float-cut.webp', shape: 'box', info: 0 }), big('post', ['Crash'], 5, 'Post', { pic: 'ico-crash-cut.webp', shape: 'burst', info: 0 })],
      [big('post', ['Pick your', 'thrill'], 0, 'The building', { pic: 'mon-tower-cut.webp', shape: 'rays', info: 0 }), big('post', ['Scream'], 6, 'The building', { pic: 'mon-scream-cut.webp', shape: 'rays', info: 0 }), big('post', ['Spin out'], 3, 'The building', { pic: 'mon-spin-cut.webp', shape: 'rays', info: 0 })]],
    passes: ['climb', 'scream', 'spin', 'drop'].map((p, i) => ({ comp: 'tk-giants', pal: 'full', words: [ROLES[i][0], ROLES[i][1], 'No 0' + (427 + i * 86)], seed: i, pic: `ico-${p}-cut.webp`, size: 'pass', logo: 0 })), straps: BANDS.map((w, i) => ({ comp: 'strap', words: [w[0]], seed: i + 3, shape: ['rays', 'ring'][i], loop: 8 })) },
  { id: 'mosaic', name: 'Mosaic', kind: 'artist', line: 'A black grid, one artist in black and white, and squares that fall into place.',
    what: ['The photo loses its corners, a square at a time, and a small shape takes each empty place. The name slides across on its own bar, with the hours beside it.', 'It is the calmest way to show a person and a lot of information at once. On cream paper the photo turns into dots.'], use: ['Artist posts', 'Set times', 'Stage sheets', 'Printed programme', 'Table posters'],
    open: { comp: 'mosaic', pal: 'mosaic', words: ['After', 'hours'], who: 'Artist Name', seed: 2, turn: 0, pic: a('gold'), info: 0, logo: 0 },
    rows: [[mos('post', ['After', 'hours'], 0, 'Artist post, 2025 performer', { pic: a('laser') }), mos('post', ['Lineup'], 1, 'Set times', nm()), mos('post', ['Up next'], 2, 'Artist post, 2025 performer', { pic: a('gold'), turn: 2 })],
      [mos('screen', ['After', 'hours'], 4, 'Screen, 2025 performer', { pic: a('mask'), info: 0 }), mos('story', ['Up next'], 3, 'Story, 2025 performer', { pic: a('moon') })],
      [mos('post', ['Table 12'], 5, 'Table poster, 2025 performer', { pic: a('mask'), turn: 1 }), mos('post', ['Tonight'], 7, 'Artist post, 2025 performer', { pic: a('moon') }), mos('post', ['Lineup'], 6, 'Set times', nm(5)), mos('post', ['After', 'hours'], 8, 'Table poster, 2025 performer', { pic: a('laser'), turn: 1 })]], ...set('mosaic', (i) => ({ pic: a(['laser', 'gold', 'mask', 'moon'][i]) })) },
];
/** what an identity is made of, in two words */
/** the identities whose logo is already filmed in metal (../../thrill-city-logo-films/<id>-*.mp4) */
export const FILMED = ['cube', 'patterns', 'acid', 'chrome', 'headliners', 'blocks', 'spectrum', 'two-ink', 'slide', 'foil', 'dizzy', 'giants', 'mosaic'];
export const KIND = { flat: 'Flat', '3d': 'With 3D', artist: 'With artists' };
/** every thrill in the three materials */
export const CODES = [['drop', 'Drop', 'stripes'], ['loop', 'Loop', 'ring'], ['spin', 'Spin', 'pin'], ['climb', 'Climb', 'steps'], ['float', 'Float', 'dots'], ['crash', 'Crash', 'burst'], ['scream', 'Scream', 'arch'], ['loud', 'Loud', 'box']];
export const R = { post: 4 / 5, story: 9 / 16, square: 1, screen: 16 / 9, strip: 5 };
/** the link that opens a piece in the maker */
export const pack = (S) => { const o = {}; for (const [k, v] of Object.entries(S)) if (!['img', 'hits', 'near', 'mx', 'follow', 't0', 'still'].includes(k)) o[k] = v; return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/=+$/, ''); };
export const unpack = (h) => { try { return JSON.parse(decodeURIComponent(escape(atob(h)))); } catch { return null; } };
