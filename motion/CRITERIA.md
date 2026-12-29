# How we judge a Thrill City film

Learned from the owner's reviews. Read this and `REJECTED.md` before an edit, and check every film against the list at the end before showing it.

## The look
- Film realism: night, soft, grainy, low contrast. It should feel found on an old roll, never rendered.
- The surreal part is one impossible thing filmed as if it were normal: a carousel horse asleep on the sidewalk, beds leaving through the window, a house on rails. Never a shot that is all effects.
- Out, always: neon red and purple crowds, smoke of many colors, giant moons, floating beds and people, things that come out of a phone, computer-made eyes, clean ad lighting, hard flash.
- Every shot in a film shares the same black, the same middle, the same tint and the same grain. If one looks washed or too strong next to the others, match it or cut it.

## The story
- One idea, told in order. Someone could retell it in a sentence.
- The first shot shows the ordinary moment. The impossible thing comes next. Then the real party.
- Continuity: who starts the film stays in it. If five people start, five people arrive. The first time a hand is taken comes before any shot where it is already held.
- No loose shots. Every take answers the one before it. If it can be removed and nothing is lost, remove it.
- Hold on to a shot long enough to read it. Straight cuts only.
- Going into an eye is fast and eased at both ends.
- An object that opens the film (a phone, a ticket) can come back at the end, never in the middle.

## The sound
- Only the real tracks from the event page and the reels, full band from the first beat until the end. No generated music. Never the thin melody that opens the track on its own.
- No sound on the cuts: no whoosh, no switch, no hit, no riser.
- Before the track starts, only the sound of the place.

## The ending
- No words in the picture. Logos at the end: Thrill City, with RASA and Six Flags below in white, the same size.
- The picture behind the logos is blurred and keeps moving.

## Formats
- Party promos matter most: vertical, 20 to 30 seconds, no text, a small story and then real footage of the night. They go first on every page.
- Every short film has a long and a short version, wide and vertical. A correction goes into all of them.

## The second look (Thrill Seekers)
A separate path, as if another director had made it. It never mixes with the look above inside one film.
- Portraits of a people. One person or animal per shot, dressed for a night nobody else was told about: feathers, pearls, bulbs, chrome, a carousel horse. No brands on anybody.
- Played completely straight. They look at the lens, they hold it, nobody explains the joke.
- Shots of three to five seconds, a slow push, focus that breathes, and a crash zoom kept for the end of the shot.
- Violet dusk outside, amber inside, soft print, colors that bleed a little, fine grain.
- The name opens the film in chrome over a real place. The ending uses the logo in its own colors, with RASA and Six Flags below, and no light streaks across it. Each film also exists without logos and ends on black.
- One real track from the first portrait to the last. If somebody talks, the voice comes first and the track lands when the voice is done.
- The drawn films use the same stories in a few night inks, twelve drawings a second, with grain in the shadows and a pencil line.

## The floating camera line (owner, 2026-12-28)
- One small camera, very wide, on a balloon, a drone hook or the front seat. It follows one person through the whole park in one go: gate, midway, coaster, dance floor, garden, quiet tent.
- A small real worry (lost friends, a lost hat, fear of the drop) and a small real ending. People are thrilled, searching or relieved. No exaggerated faces, no stock smiles, nothing dark, no drugs, no brands.
- Indie film, found on an old roll: neon pink and cyan are pulled back to dusty rose and dull teal.
- Long cut: the place first, the track far away, the full track at the turn of the story. Short and promo cuts: the full track from the first frame.
- Ending: the logo lit like a neon sign over the same take, or the park lights spelling the name from above and the real logo landing on them.

## The blue hour film (owner, 2026-12-28)
- 4:3, one blue tone, soft and grainy. Very wide and still, a tiny figure in the frame, slow moves, cutaways to birds and sky. The park lights are the only warm colour and they come last.
- A quiet voice in short lines with air between them. Each line leaves a question the next one answers. It ends on "When the world sleeps, the park awakens."
- The bed under the voice is the event track stretched many times, never generated music. The track itself comes in when the lights do.

## Where films go
- Every new film, test or cut goes on the Films page (`motion/`) in the same round it is made. That page is the one place where everything is shown.

## The page plays one film at a time (owner, 2026-12-28)
- Nothing plays by itself. A film starts when it is pressed, with its sound, and the one that was playing stops.
- A cut that is replaced is never deleted. It gets `"archive": true` in `films.json` and opens from the Archive button of its group. The new cut gets a new id and a new file name.

## Grain (owner, 2026-12-28)
- The measure is the Blue Hour reference: clean and soft, grain you only see when you look for it. `float/blue/grain.py` reads it from a file: the reference gives 0.35, the first Still Awake gave 2.0 and was too much, the second gives 0.7.
- The film look comes from the light, the softness and the colour. Never from noise on top.

## Before showing a film
1. No take from `REJECTED.md`.
2. Look at one frame per shot, side by side: same black, same tint, nothing jumps out.
3. Tell the story out loud from the frames. If a shot needs explaining, change it.
4. Listen from the first second to the last: one track, no gap, nothing on the cuts.
5. The picture moves behind the logos.
6. Look at it at the size people will see it, on a phone.

## The looks, and the reference each one comes from (owner, 2026-12-28)
Each film lives in one look from its first frame to its logo. Two looks never meet inside a film.
- Old roll: the long films and the party promos. Night, soft, muted, one impossible thing filmed as if it were normal. References: the four Ibupirac films (DQAr0eeEWgt is the one to match).
- Blue hour: one blue tone, 4:3, a tiny figure, a quiet voice. Reference: Der7UuZzG4q.
- Silver: black and white, soft blacks, a glow around the lights. The logo is the only colour.
- Warm night: amber lights, deep red shadows. Blue and purple are pulled into the same amber.
- Portraits: the second look above (Thrill Seekers). References: DhbYY2_xdxe, Dg8o_uvxymL, DfQaTOPPoGt, Depgi1BPtkf.
- Floating camera: 4:3, very wide, close to people. References: DeKRXRZI5gE and Dgxwk7PNOEq. Only their covers could be seen, so this look is on hold until the two videos are in hand.
- Phone: handheld, real exposure, noise in the shadows, a person talking like a voice note. Reference: DhF8TJgBqcI.
- Halo: one scene, a huge dark place, one small figure, an arc or ring of light, the camera going to them. Reference: DhbhhCFxi9G (cover only).

## Shorts made from pictures (owner, 2026-12-28)
- One palette per film: silver, blue or warm. A picture that does not sit in that palette is pulled into it or left out. Different pictures go into different films before they are mixed in one.
- Quiet start with a voice over one or two held pictures. When the track opens, a fast run: one picture on every eighth note for two bars. Then the film lands on two or three held takes.
- When the last picture is the neon sign, the sign is the logo. Only RASA and Six Flags come in below it, in white. In 4:3 the sign does not fit, so the logo comes over it.

## The handheld essay (owner, 2026-12-28)
- Phone footage, held by hand, of real places on the way to the park. A man talks like a voice note: short lines, plain words, one question.
- In the middle a fast run of old prints while he lists places and years. Only public domain prints, with the source written in `motion/essay/SOURCES.md`. Every fact he says is checked first.
- The track opens on the last line before the party. The logo comes over the party, with the tagline said once.
- A version with small white captions is an extra. The clean one always exists.

## The halo scene (owner, 2026-12-28)
- One take. Somebody stands alone in front of the park while it is still asleep. A halo of light around or above them. The camera goes to them slowly, or starts on the face and ends behind them as the park lights up.
- The same scene exists in every look, as a test of the look.
- The place is heard first, the party far away. The track opens when the logo or the park lights up. No switch sound.

## Voices
- The woman's half whisper and the man's voice note are preset voices, recorded through the video tool. Check each take word by word against the script before it is cut in: a repeated or changed word means a new take or a cut.


## Short films with a script (owner, 2026-12-28, second review)
- The bar is a short film festival: a closed story, one strange thing inside an ordinary night, and an ending that changes how you read the start. Write and close the script before the first picture.
- Every line of the voice opens a question that the next one answers. Every shot answers its line and has one small piece of magic in it: a light that turns green, a second person who waves back, wet hooves.
- Far shots first. The figure is small and the place is big. One close-up at most, and it has to earn it. Some shots move, some hold; something always moves inside them.
- People are never generic and never pose. Skin has pores. A wide lens may bend the edges of the picture, never a face.
- A picture somebody sends is a colour and a world to learn from. It never appears in the film as a moving still.
- Finish in HD (1440 x 1080 and 1080 x 1920). Grain like the references: almost none.
- A film can exist in several colours, but each version keeps one from the first frame to the logo. Natural is the first: teal night and amber lights, never one flat tone.
- Whatever moves is heard: wings, hooves, steps, the chain. Quiet, and on the frame where it happens.
- When people walk, check the strip frame by frame: feet, direction, nobody going backwards.
- A tall version has its own takes, framed tall. Bring them to the same tint as the wide ones.
- A cut to the party is allowed when the story takes us there, once, with the full track. It never flickers between unrelated scenes.
- When a new version of a film the owner loves replaces the old one, the first version stays visible next to it, not only in the archive (owner, 2026-12-29, Still Awake).
