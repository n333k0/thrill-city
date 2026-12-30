// Every sign-up page, one line each. signup/?v=<id> opens it. `more` are the pages that live in their own folder.
export const OPTIONS = [
  { id: 'collage', name: 'The collage', job: 'For friends-first ads and the profile link. Loud, colourful, in two words.', kind: 'collage' },
  { id: 'colour', name: 'Pick your thrill', job: 'The colour route. One tap on a shape, then the email, so we know what each person comes for.', kind: 'colour' },
  { id: 'loop', name: 'The loop', job: 'The logo closes the loop. For the first post, when only the name is known.', kind: 'full', pic: 'arc', logo: 1, h: 'Los <br>Angeles', p: 'First word on tickets.' },
  { id: 'bloom', name: 'In bloom', job: 'A garden that grew on a coaster. For people who come for the art.', kind: 'full', pic: 'forest', pos: '50% 60%', h: 'Meet me where <br>the lights come alive', p: 'Get the presale link before everyone else.' },
  { id: 'skyline', name: 'The skyline', job: 'The crowd under the lights. For people who come for the music.', kind: 'full', pic: 'gate', h: 'The dance floor <br>has a skyline', p: 'Get the presale link before everyone else.' },
  { id: 'first', name: 'First ride', job: 'Two people, one deal. For posts that ask you to bring someone.', kind: 'full', pic: 'flash', pos: '50% 24%', side: 1, h: 'You get the first ride <br>I get the next', p: 'Sign up, then send it to your plus one.' },
  { id: 'rush', name: 'Pick your rush', job: 'One tap before the email, so we know what each person comes for.', kind: 'rush', tabs: [['The drop', 'arc', 'Rides first'], ['The floor', 'red', 'Music first'], ['The lights', 'light', 'Art first']] },
  { id: 'film', name: 'After dark', job: 'The 2025 film, full screen. The strongest proof we have.', kind: 'film', h: 'Los Angeles <br>after dark', p: 'First word on tickets.' },
  { id: 'line', name: 'First in line', job: 'A paper ticket with your place on it. Clean and quick, for email.', kind: 'line', pic: 'light', h: 'First <br>in line', p: 'Get a heads-up when presale opens. Bring the person who always wants one more ride.' },
  { id: 'seat', name: 'Sit with me', job: 'Write a name, pick a seat, send the card. Each sign-up invites another.', kind: 'seat', pic: 'arc', h: 'Sit <br>with me' },
  { id: 'booth', name: 'Photo booth', job: 'Two photos in, one strip out, ready to post. The photos stay on the phone.', kind: 'booth', h: 'Who is your <br>plus one' },
];
export const MORE = [['presale', 'Presale sign-up', 'The logo, one promise and two fields. The default.', '../presale/', 'presale'], ['enter', 'Tell us what you came for', 'Opens with a few phrases, asks what you like, ends on the form.', '../enter/?intro=1', 'enter'], ['midway', 'The ticket', 'A yellow stub, a wheel you can spin and a souvenir to save.', '../midway/', 'midway'], ['front-row', 'Front row', 'Scroll and you are in the first car.', '../front-row/', 'front-row']];
