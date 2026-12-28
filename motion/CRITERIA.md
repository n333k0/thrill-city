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
