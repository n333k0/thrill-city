// The films shown first on the front page and in the run-through: the long ones, then the party promos (owner, 2026-12-28). The whole set is motion/films.json.
// The Invite leads the promos: the owner shows it from the front page. It took the place of The Event Track, which shares its bed scenes and stays on the Films page.
// [id on the Films page, name, the idea, file in thrill-city-films, cover from the thrill-city folder ('' = the film's own)]
export const LONG = [
  ['s-awake', 'Wide Awake', 'When the world sleeps, the park awakens', 'awake4-h', 'motion/cover/awake4-h.jpg'],
  ['c-house-v', 'House Music', 'The party came to pick her up', 'house-h', ''],
  ['hold-h', 'Hold On', 'Take her hand and do not let go', 'hold6-h', ''],
  ['hand-3', 'She Takes Your Hand', 'Take somebody with you', 'hand-h', ''],
];
export const PROMOS = [
  ['invite', 'The Invite', 'Her phone lights up and the bed leaves with her.', 'invite', 'motion/cover/invite.jpg'],
  ['misbehave', 'Misbehave', 'Fast, sweaty and a little rude.', 'misbehave', 'motion/cover/misbehave.jpg'],
  ['luv', 'What Is Luv', 'Horse, wheel and crowd in one breath.', 'luv', ''],
  ['portal', 'Portal', 'A train out of the dark, straight at you.', 'portal', ''],
  ['handsup', 'Hands Up', 'Nothing but hands and the people under them.', 'handsup', 'motion/cover/handsup.jpg'],
  ['afterdark', 'After Dark', 'The park when it finally wakes up.', 'afterdark', 'motion/cover/afterdark.jpg'],
];
export const NIGHT = ['reel-2025', 'The 2025 film', 'The real night, all of it real.', 'brand/video/reel-2025', 'in-the-loop/media/reel.jpg'];
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
// a cover that opens the film with sound over the page. up: the way back to the thrill-city folder ('' or '../')
export const tile = ([id, name, idea, f, cover], up = '', cls = '') => { const V = up + (f.includes('/') ? f : `../thrill-city-films/${f}`), c = cover ? up + cover : V + '.jpg', w = /-h$/.test(f);
  return `<a class="v-t ${cls}" href="${up}motion/#${id}" data-view="${c}" data-video="${V}.mp4" data-w="${esc(name)}" data-t="${esc(idea)}" data-a='${esc(JSON.stringify([['Open it in Films', `${up}motion/#${id}`]]))}'><span class="v-p"><img src="${c}" width="${w ? 1280 : 720}" height="${w ? 720 : 1280}" alt="" loading="lazy"><i>Play</i></span><span class="v-c"><b>${name}</b>${idea}</span></a>`; };
