// Everything made for Thrill City 2027, in one list. The front page (../index.html), the Websites and Selling tickets pages (home/group.js),
// the menu on every page (brand/nav.js) and the thumbnail job (shots.mjs) all read it: add a piece here and it shows up in the four places.
// A door (group): h its page, line what it is, job what it does for the sale, pics the pictures on its card.
// A piece (item): h link from the thrill-city folder, line what it is, job what it does, tag 'Our pick' for the one we would build,
// t picture (left out: home/shots/<id>.jpg, a screenshot of the page), sec the section it sits in, sub the doors inside it.
export const LIVE = 'https://n333k0.github.io/thrill-city/';
export const GROUPS = [
  { id: 'colour', name: 'Colour thrill', h: 'colour/', line: 'The selected route: one territory, thirteen identities.', job: 'One look for the posts, the tickets, the park and the screens.', pics: ['home/og/colour.jpg'], items: [
    { id: 'colour', name: 'The route', line: 'Why colour, and the thirteen identities inside it, side by side.', job: 'Start here.', h: 'colour/', sub: [['Cube', 'colour/cube/'], ['Patterns', 'colour/patterns/'], ['Acid', 'colour/acid/'], ['Chrome', 'colour/chrome/'], ['Headliners', 'colour/headliners/'], ['Blocks', 'colour/blocks/'], ['Spectrum', 'colour/spectrum/'], ['Two ink', 'colour/two-ink/'], ['Slide', 'colour/slide/'], ['Foil', 'colour/foil/'], ['Dizzy', 'colour/dizzy/'], ['Giants', 'colour/giants/'], ['Mosaic', 'colour/mosaic/']] },
    { id: 'colour-ads', name: 'Mobile ads', line: 'Nine ads in every identity: one hundred and seventeen films for Stories and Reels.', job: 'Stops the thumb, gives the date and sends people to presale.', h: 'colour/ads/' },
    { id: 'colour-playable', name: 'Ads you can play', line: 'Tear a foil pack open, spin a wheel or play with a poster, and the sign-up comes at the end. In all thirteen identities.', job: 'Holds people for longer than a film, and ends on presale.', h: 'colour/ads/playable/' },
    { id: 'colour-play', name: 'Play with it', line: 'Thirteen posters that answer your hand: stretch, melt, bend, light up or throw. Put your own words in and film it.', job: 'Runs on a touch screen at the gate, and gives people a film to post.', h: 'colour/play/' },
    { id: 'colour-wear', name: 'Shirts and caps', line: 'One shirt and one cap in every identity. Write a word and it prints on the back.', job: 'Sells at the gate and online, and walks around the city for free.', h: 'colour/wear/' },
    { id: 'colour-metal', name: 'The logo in metal', line: 'Thick, polished and hanging from a printed ribbon. A post and a Story for each identity.', job: 'Opens the campaign, closes a film and fills a screen.', h: 'colour/#sign' },
    { id: 'colour-logo', name: 'The logo in 3D', line: 'The logo made solid. Drag it to turn it, over all thirteen patterns.', job: 'Opens a Reel, closes a film and fills a screen. Saves a picture, a loop or a cut-out.', h: 'colour/logo/' },
    { id: 'colour-tickets', name: 'Thirteen tickets', line: 'One for every identity, and each one does something different with your name.', job: 'Gives people something to post the day they buy.', h: 'colour/cube/ticket/', sub: [['Cube', 'colour/cube/ticket/'], ['Patterns', 'colour/patterns/ticket/'], ['Acid', 'colour/acid/ticket/'], ['Chrome', 'colour/chrome/ticket/'], ['Headliners', 'colour/headliners/ticket/'], ['Blocks', 'colour/blocks/ticket/'], ['Spectrum', 'colour/spectrum/ticket/'], ['Two ink', 'colour/two-ink/ticket/'], ['Slide', 'colour/slide/ticket/'], ['Foil', 'colour/foil/ticket/'], ['Dizzy', 'colour/dizzy/ticket/'], ['Giants', 'colour/giants/ticket/'], ['Mosaic', 'colour/mosaic/ticket/']] },
    { id: 'colour-signups', name: 'Thirteen sign-up pages', line: 'Scratch the foil, slide the bar, turn a charm, light up your name.', job: 'One for every identity, so each can be tested with people.', h: 'colour/cube/signup/', sub: [['Cube', 'colour/cube/signup/'], ['Patterns', 'colour/patterns/signup/'], ['Acid', 'colour/acid/signup/'], ['Chrome', 'colour/chrome/signup/'], ['Headliners', 'colour/headliners/signup/'], ['Blocks', 'colour/blocks/signup/'], ['Spectrum', 'colour/spectrum/signup/'], ['Two ink', 'colour/two-ink/signup/'], ['Slide', 'colour/slide/signup/'], ['Foil', 'colour/foil/signup/'], ['Dizzy', 'colour/dizzy/signup/'], ['Giants', 'colour/giants/signup/'], ['Mosaic', 'colour/mosaic/signup/']] },
    { id: 'colour-city', name: 'Out in the city', line: 'A giant wheel, a 3D screen, an ad truck, a billboard and the main stage, live, in any identity.', job: 'Shows each one where people will see it.', h: 'colour/#uses' },
    { id: 'colour-maker', name: 'The maker', line: 'Posters, lineups, passes, tickets, backgrounds and mockups with your words and your colours.', job: 'Makes the next post, flyer or screen without starting from zero.', h: 'colour/studio.html' },
    { id: 'colour-ticket', name: 'Your ticket', line: 'Write your name and the ticket draws itself. No two are the same.', job: 'Gives people something to post the day they buy.', h: 'colour/ticket/' },
    { id: 'colour-signup', name: 'Pick your thrill', line: 'The sign-up page in colour: one tap on a shape, then the email.', job: 'Tells us what each person comes for.', h: 'signup/?v=colour' },
    { id: 'colour-ride', name: 'The ride, thirteen ways', line: 'The loop site with its photographs inside a running frame, or in full colour. Change the look while you ride.', job: 'The event site, dressed in each identity.', h: 'in-the-loop/?look=giants', sub: [['Acid', 'in-the-loop/?look=acid'], ['Chrome', 'in-the-loop/?look=chrome'], ['Headliners', 'in-the-loop/?look=headliners'], ['Blocks', 'in-the-loop/?look=blocks'], ['Spectrum', 'in-the-loop/?look=spectrum'], ['Two ink', 'in-the-loop/?look=two-ink'], ['Slide', 'in-the-loop/?look=slide'], ['Foil', 'in-the-loop/?look=foil'], ['Dizzy', 'in-the-loop/?look=dizzy'], ['Giants', 'in-the-loop/?look=giants'], ['Mosaic', 'in-the-loop/?look=mosaic'], ['Cube', 'in-the-loop/?look=cube'], ['Patterns', 'in-the-loop/?look=patterns']] },
    { id: 'colour-invite', name: 'The invitation', line: 'An envelope opens and a ticket comes out with your name on it. Drag it, turn it over, send it.', job: 'Makes every buyer invite somebody.', h: 'colour/invite/' },
  ] },
  { id: 'films', name: 'Films', h: 'motion/', line: 'Eight long films, then the party promos, in every size they are posted in.', job: 'Stops the scroll and makes people want to be there.', pics: ['motion/cover/misbehave.jpg', 'motion/cover/handsup.jpg'], items: [
    { id: 'loops', name: 'Logo loops', line: 'The sign lighting up and the logo turning, for screens and profiles.', h: 'loops/' },
  ] },
  { id: 'sites', name: 'Websites', h: 'websites/', line: 'The event site, in thirteen versions. In the loop is the one we would build.', job: 'Tells people what the night is and takes the sign-up.', pics: ['home/shots/loop.jpg'],
    secs: [['pick', 'The one we would build', 'You arrive on the front seat and ride through four places. The 2025 film, the lineup, the flyers and the sign-up follow.'], ['other', 'Other directions', 'Each one solves the same job another way. Parts of them can move into the pick.'], ['first', 'Where it started', 'The first studies of the park in 3D. Kept for the record.']], items: [
    { id: 'loop', sec: 'pick', tag: 'Our pick', name: 'In the loop', line: 'Scroll, or press play, and you ride a track of light through four worlds. Then the 2025 film, the lineup, the art and the flyers.', job: 'The home of the event, from the first tease to the last ticket.', h: 'in-the-loop/' },
    { id: 'thrill-seekers', sec: 'other', tag: 'Sells tickets', name: 'Thrill seekers', line: 'You buy your ticket on the ride. Every answer drops you down the next stretch of track, all in the neon jungle.', job: 'For the day tickets open: four taps from the ad to the order.', h: 'thrill-seekers/' },
    { id: 'jungle-ride', sec: 'other', tag: 'Sells tickets', name: 'The jungle ride', line: 'The same jungle, by scroll. The ticket bar rides along until you are ready, and the order waits at the bottom.', job: 'For people who want to know more before they buy.', h: 'jungle-ride/' },
    { id: 'loop-steel', sec: 'other', name: 'The steel coaster', line: 'The same site with a painted steel track and five worlds.', job: 'For comparing the two tracks. Everything under the ride is the same.', h: 'loop-steel/' },
    { id: 'v7', sec: 'other', name: 'The park after dark', line: 'Films play inside giant headlines. The night, the tickets and the questions sit on one page.', job: 'The quicker version of the pick, for slow phones and old laptops.', h: 'v7/' },
    { id: 'hand', sec: 'other', name: 'Take my hand', line: 'A campaign site about going with someone. You ride in 3D and save an invitation with two names.', job: 'Makes each person bring a friend.', h: 'hand/' },
    { id: 'v4', sec: 'other', name: 'The Park', line: 'The full visitor site: a 3D park, stages, rides, art and tickets.', job: 'For after the lineup is out, when people plan their night.', h: 'v4/' },
    { id: 'park', sec: 'other', name: 'Plan a visit', line: 'A calm site with real 2025 photos, rides, music and practical answers.', job: 'Answers the questions that stop someone from buying.', h: 'park/' },
    { id: 'v5', sec: 'other', name: 'The poster wall', line: 'Eight full-screen pictures, one command on each, then the form.', job: 'The fastest one for someone who arrives from an ad.', h: 'v5/' },
    { id: 'v6', sec: 'other', name: 'The walk', line: 'You move sideways through the park, from the gate to the last ride.', job: 'Shows how the night feels before there is a lineup.', h: 'v6/' },
    { id: 'v3', sec: 'first', name: 'The valley', line: 'The real park at full scale in its valley.', job: 'Third 3D study.', h: 'v3/' },
    { id: 'v2', sec: 'first', name: 'The island', line: 'The park as a floating island. You ride one of its coasters.', job: 'Second 3D study.', h: 'v2/' },
    { id: 'v1', sec: 'first', name: 'The first ride', line: 'One coaster, one scroll.', job: 'First 3D study.', h: 'v1/' },
  ] },
  { id: 'sale', name: 'Selling tickets', h: 'tickets/', line: 'The pages a post, a Story link or an email opens.', job: 'One page, one message, one button for each moment of the sale.', pics: ['home/shots/l-all.jpg'],
    secs: [['plan', 'The sale, moment by moment', 'Eight moments from the first tease to sold out. Each one has its page, its post, its film and its email.'], ['form', 'Sign-up pages', 'Eighteen ways to ask for the same email. Start with the default and test one of the others against it.'], ['after', 'After the sign-up', 'What keeps people close until the gates open, and gets them to bring someone.']], items: [
    { id: 'l-all', sec: 'plan', tag: 'Start here', name: 'The whole sale', line: 'Every moment side by side: page, post, film and email.', job: 'The plan to follow, in order.', h: 'launch/all.html' },
    { id: 'l-presale', sec: 'plan', name: 'Launch pages', line: 'One page that changes with the moment.', job: 'Change one word in the link and the page is ready for that day.', h: 'launch/?p=presale', sub: [['Lineup soon', 'launch/?p=lineup'], ['Presale live', 'launch/?p=live'], ['24 hours left', 'launch/?p=24h'], ['Tier gone', 'launch/?p=tier'], ['On sale', 'launch/?p=sale'], ['Last tickets', 'launch/?p=last'], ['Sold out', 'launch/?p=out']] },
    { id: 'signups', sec: 'form', tag: 'Eighteen options', name: 'All sign-up pages', line: 'Every option side by side, with what each one is for, and a link maker for testing two of them.', job: 'Pick by the ad or post that leads to it.', h: 'signup/all.html', sub: [['The collage', 'signup/?v=collage'], ['The loop', 'signup/?v=loop'], ['In bloom', 'signup/?v=bloom'], ['The skyline', 'signup/?v=skyline'], ['First ride', 'signup/?v=first'], ['Pick your rush', 'signup/?v=rush'], ['After dark', 'signup/?v=film'], ['First in line', 'signup/?v=line'], ['Sit with me', 'signup/?v=seat'], ['Photo booth', 'signup/?v=booth']] },
    { id: 'presale', sec: 'form', tag: 'Default', name: 'Presale sign-up', line: 'The logo, one promise and two fields.', job: 'The page the link sticker opens.', h: 'presale/' },
    { id: 'enter', sec: 'form', name: 'Tell us what you came for', line: 'Opens with a few phrases, asks what you like, ends on the form.', job: 'Collects the email and what each person wants to do.', h: 'enter/?intro=1', sub: [['Five offers', 'enter/all.html']] },
    { id: 'midway', sec: 'form', name: 'The ticket', line: 'A yellow stub, a wheel you can spin and a souvenir to save.', job: 'Gives something to keep, and to post, in return for the email.', h: 'midway/' },
    { id: 'front-row', sec: 'form', name: 'Front row', line: 'Scroll and you are in the first car.', job: 'For people who tap from a ride film.', h: 'front-row/' },
    { id: 'v8', sec: 'form', name: 'Countdown', line: 'A clock the size of the screen, colour blocks and wide type.', job: 'For the last days before presale opens.', h: 'v8/' },
    { id: 'invite', sec: 'after', name: 'The invitation', line: 'A holographic ticket with your name on it, inside an envelope.', job: 'For guests, press, artists and friends of friends.', h: 'invite/', sub: [['Make one', 'invite/make.html']] },
    { id: 'roam', sec: 'after', name: 'Free roam', line: 'The park as a night map in 3D. Fly over it, tap a stage, drop in and walk.', job: 'Lets people explore the night before they buy a ticket.', h: 'roam/' },
    { id: 'map', sec: 'after', name: 'Park map', line: 'The park at night. Tap a ride or a stage and build your route.', job: 'Helps a group agree on a plan, and share it.', h: 'map/' },
    { id: 'emails', sec: 'after', name: 'The emails', line: 'Three for each of the thirteen identities, with headers that move in the inbox.', job: 'Brings the sign-ups back on the day tickets open.', h: 'email/' },
    { id: 'bio', sec: 'after', name: 'Link in bio', line: 'Every link from the Instagram profile, with the sign-up first.', job: 'Turns a profile visit into a sign-up.', h: 'bio/' },
  ] },
  { id: 'flyers', name: 'Flyers', h: 'posters/', line: 'The sale step by step, artist flyers, seven looks and everything from the first round.', job: 'Ready to post. Tap one to see it whole and download it.', pics: ['posters/t/c-p-loop-feed.webp', 'posters/t/act-sola-top-anton-feed.webp'], items: [
    { id: 'artists', name: 'Artist tiles', line: 'Seven ways to announce an act: five for 2027, then the 2025 set.', h: 'posters/artists.html' },
    { id: 'maker-artist', name: 'Flyer studio', line: 'Write a name, pick one of six layouts and a picture, save the post or the Story.', h: 'posters/studio.html' },
    { id: 'lineup', name: 'Lineup studio', line: 'Type the names once and see them in ten designs, one day or two.', h: 'posters/lineup.html' },
    { id: 'studio', name: 'Campaign flyers', line: 'Change the words, the date and the picture, then save it.', h: 'campaign/?set=presale' },
    { id: 'maker', name: 'Shape maker', line: 'Pick a thrill, shuffle, save. Makes new patterns, lights and floodlights.', h: 'campaign/looks/' },
    { id: 'archive', name: 'Early archive', line: 'Every early flyer, lineup, artist post, Story and object, sorted and searchable by kind.', h: 'posters/archive.html' },
  ] },
  { id: 'social', name: 'Social', h: 'social/plan.html', line: 'A six-week plan, two whole accounts post by post, and seven looks.', job: 'Fills the account until presale opens, then sells.', pics: ['social/feed/t/save-night.webp', 'social/feed/t/early-colour.webp'], items: [
    { id: 'plan', name: 'Six-week plan', line: 'What to post, in what order.', h: 'social/plan.html' },
    { id: 'kit', name: 'The pieces', line: 'Carousels, Stories, countdowns and templates.', h: 'social/' },
    { id: 'feeds', name: 'The feeds', line: 'Dates, early bird, tickets, artists, films and questions, in posting order. Then seven looks.', h: 'social/feeds.html' },
    { id: 'feed', name: 'Take my hand posts', line: 'Twelve posts with captions.', h: 'hand/feed.html' },
  ] },
  { id: 'pictures', name: 'Pictures', h: 'pictures/', line: 'Every picture in one place, clean, without words or logo.', job: 'The material for any new flyer, page, screen or print.', pics: ['pictures/all/t/dk-scream.webp', 'pictures/all/t/dk-white.webp', 'pictures/all/t/om-vinyl.webp', 'pictures/all/t/cp-voltage.webp'], items: [
    { id: 'art', name: 'Installations and artists', line: 'Six artists to talk to and nine ideas for the park after dark.', h: 'art/' },
  ] },
  { id: 'lab', name: '3D scenes', h: 'lab/', line: 'Four campaign pictures you can turn with your finger.', job: 'For the site, stage screens and new films from any angle.', pics: ['lab/bubble/still.jpg'], items: [
    { id: 'lab-bubble', name: 'Bubble', line: 'The park inside a soap bubble over the ocean.', h: 'lab/bubble/' },
    { id: 'lab-speaker', name: 'Speaker', line: 'A speaker tower with a track spiralling up it.', h: 'lab/speaker/' },
    { id: 'lab-wheel', name: 'Record wheel', line: 'A ferris wheel around a spinning record.', h: 'lab/wheel/' },
    { id: 'lab-snake', name: 'Infinity snake', line: 'A figure-eight track with emerald scales.', h: 'lab/snake/' },
  ] },
  { id: 'brand', name: 'Brand', h: 'brand/', line: 'The logo, the typefaces, the colours and the reasons.', job: 'Keeps every new piece looking like the same night.', pics: ['home/shots/brand.jpg'], items: [
    { id: 'logo-studio', name: 'Logo studio', line: 'The logo in 3D. Turn it, change its finish, save it.', h: 'brand/logo-studio.html' },
    { id: 'type', name: 'Typefaces', line: 'The condensed main face and its two alternatives.', h: 'brand/type.html' },
    { id: 'hub', name: 'Direction', line: 'Why it looks like this, and what is still to approve.', h: 'hub/' },
    { id: 'moodboard', name: 'Moodboard', line: 'The references on one board.', h: 'hub/moodboard.html' },
  ] },
];
// How the pieces work together: [title, what happens, link, link text, picture]
export const PATH = [
  ['They see it', 'A film, a post or a Story stops the scroll.', 'colour/ads/', 'Mobile ads', 'home/shots/c-ad.webp'],
  ['They tap', 'The link takes them on the ride.', 'in-the-loop/?look=headliners', 'The ride', 'home/shots/c-ride.webp'],
  ['They sign up', 'One email. Nothing else to fill in.', 'colour/chrome/signup/', 'Sign-up page', 'home/shots/c-signup.webp'],
  ['They come back', 'Emails bring them back on the right day.', 'email/', 'Emails', 'home/shots/c-email.webp'],
  ['They bring someone', 'A ticket with a friend’s name on it.', 'colour/invite/', 'Invitation', 'home/shots/c-invite.webp'],
];
// What RASA has to confirm before anything goes out: [what, what it unlocks]
export const NEEDS = [
  ['Date and venue', 'May 1, 2027 is a placeholder. The flyer studio changes it everywhere in one step.'],
  ['Lineup', 'The lineup layouts are ready with placeholder names.'],
  ['Prices and tiers', 'They go on the ticket pages and in the presale email.'],
  ['The sign-up form', 'The forms are drawn. They need your list or ticketing account behind them.'],
  ['Music and photo rights', 'For the song in the 2025 film, and for the 2025 footage in paid ads.'],
  ['Marketing approval', 'Nothing here has been posted.'],
];
