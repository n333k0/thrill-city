#!/usr/bin/env python3
"""Link thumbnails and link tags for every page people may share.
  python3 home/og.py jobs.json   writes the screenshot jobs (then: node tools/batch.mjs jobs.json)
  python3 home/og.py --tags      writes the og and twitter tags into each page that has none
One row per page: file, title, description, picture (id in pictures/list.js, or a path), headline of the thumbnail (| breaks the line)."""
import json, os, re, sys, urllib.parse
LIVE = 'https://n333k0.github.io/thrill-city/'
P = [
 ('index.html','The launch campaign','The selected route, Colour thrill, and everything RASA needs to launch the night and sell it out.','colour:cover','','home'),
 ('colour/index.html','Colour thrill','The selected route: one territory, eleven identities.','colour:cover','','colour'),
 ('colour/ads/index.html','Mobile ads','Five ads for phones, each with one job, in all eleven identities.','colour:ads','','colour-ads'),
 ('colour/studio.html','The maker','Posters, tickets, backgrounds and mockups with your words.','colour:maker','','colour-maker'),
 ('colour/ticket/index.html','Your ticket','Write your name and the ticket draws itself.','colour:ticket','','colour-ticket'),
 ('colour/logo/index.html','The logo in 3D','The logo made solid, turning over every pattern of the route.','colour:logo','','colour-logo'),
 ('colour/acid/ticket/index.html','Your ticket, in Acid','Move over your name to stretch it. The tape does the rest.','colour:acid-ticket','','acid-ticket'),
 ('colour/acid/signup/index.html','First in line','One email, the moment presale opens.','colour:acid-signup','','acid-signup'),
 ('colour/chrome/ticket/index.html','Your ticket, in Chrome','Pick a charm, turn it and put your name next to it.','colour:chrome-ticket','','chrome-ticket'),
 ('colour/chrome/signup/index.html','You are early','Six metal charms to turn while you sign up for presale.','colour:chrome-signup','','chrome-signup'),
 ('colour/headliners/ticket/index.html','Your ticket, in Headliners','Pick who goes on your ticket, then write your name.','colour:headliners-ticket','','headliners-ticket'),
 ('colour/headliners/signup/index.html','See who plays first','The lineup and the presale link, in one email each.','colour:headliners-signup','','headliners-signup'),
 ('colour/blocks/index.html','Blocks','Names and shapes share one wall. Change the colours and it is a new night.','colour:blocks','','colour-blocks'),
 ('colour/acid/index.html','Acid','Acid yellow, violet and tape that crosses everything.','colour:acid','','colour-acid'),
 ('colour/chrome/index.html','Chrome','Real metal on two flat colours, with letters made of squares.','colour:chrome','','colour-chrome'),
 ('colour/headliners/index.html','Headliners','The artist up front, with two flat copies jumping out on the beat.','colour:headliners','','colour-headliners'),
 ('colour/spectrum/index.html','Spectrum','Black, white and one gradient that never stops travelling.','colour:spectrum','','colour-spectrum'),
 ('colour/two-ink/index.html','Two ink','Two colours and one huge, simple shape.','colour:two-ink','','colour-two-ink'),
 ('colour/slide/index.html','Slide','Bars that hand their colour on, one step at a time.','colour:slide','','colour-slide'),
 ('colour/foil/index.html','Foil','Holographic foil, one black sign and neon straps.','colour:foil','','colour-foil'),
 ('colour/dizzy/index.html','Dizzy','Black, white and one orange, moving until the floor tilts.','colour:dizzy','','colour-dizzy'),
 ('colour/mosaic/index.html','Mosaic','A black grid, one artist in black and white, and squares that fall into place.','colour:mosaic','','colour-mosaic'),
 ('colour/blocks/ticket/index.html','Your ticket, in Blocks','Tap a square and it becomes the next shape.','colour:blocks-ticket','','blocks-ticket'),
 ('colour/blocks/signup/index.html','First in','Type your email and the wall writes it.','colour:blocks-signup','','blocks-signup'),
 ('colour/spectrum/ticket/index.html','Your ticket, in Spectrum','Move over your name and the light follows.','colour:spectrum-ticket','','spectrum-ticket'),
 ('colour/spectrum/signup/index.html','Be early','The presale link, before it goes public.','colour:spectrum-signup','','spectrum-signup'),
 ('colour/two-ink/ticket/index.html','Your ticket, in Two ink','Pick one shape and two inks.','colour:two-ink-ticket','','two-ink-ticket'),
 ('colour/two-ink/signup/index.html','Get in early','One email when presale opens.','colour:two-ink-signup','','two-ink-signup'),
 ('colour/slide/ticket/index.html','Your ticket, in Slide','Write your name, then slide to hold it.','colour:slide-ticket','','slide-ticket'),
 ('colour/slide/signup/index.html','Slide in first','Write your email and slide the bar.','colour:slide-signup','','slide-signup'),
 ('colour/foil/ticket/index.html','Your ticket, in Foil','Tilt it and the light bends.','colour:foil-ticket','','foil-ticket'),
 ('colour/foil/signup/index.html','Scratch it','Scratch the foil, then sign up.','colour:foil-signup','','foil-signup'),
 ('colour/dizzy/ticket/index.html','Your ticket, in Dizzy','How dizzy do you want it?','colour:dizzy-ticket','','dizzy-ticket'),
 ('colour/dizzy/signup/index.html','Look closer','Read it, then sign up.','colour:dizzy-signup','','dizzy-signup'),
 ('colour/giants/ticket/index.html','Your ticket, in Giants','Pick your thrill and it goes on your ticket.','colour:giants-ticket','','giants-ticket'),
 ('colour/giants/signup/index.html','Pick your thrill','Climb, Scream or Spin, then sign up.','colour:giants-signup','','giants-signup'),
 ('colour/mosaic/ticket/index.html','Your ticket, in Mosaic','Put your name on the poster.','colour:mosaic-ticket','','mosaic-ticket'),
 ('colour/mosaic/signup/index.html','Be there first','The lineup and your presale link, by email.','colour:mosaic-signup','','mosaic-signup'),
 ('colour/giants/index.html','Giants','Pick your thrill: three big pieces for the vote.','colour:giants','','colour-giants'),
 ('tour/index.html','The run-through','The campaign screen by screen, from the idea to the ticket.','cp-voltage','Pick your|thrill','tour'),
 ('websites/index.html','Websites','','loop-stage','Websites','websites'),
 ('tickets/index.html','Selling tickets','','half-ticket','Selling|tickets','tickets'),
 ('pictures/index.html','Pictures','','panther','Pictures','pictures'),
 ('posters/index.html','Flyers','','run','Flyers','posters'),
 ('posters/archive.html','Early archive','Every early flyer, lineup, artist post and Story.','horse','Early|archive','archive'),
 ('posters/artists.html','Artist tiles','Seven ways to announce an artist, with every tile made so far.','dogs','Artist|tiles','artists'),
 ('posters/lineup.html','Lineup studio','Type the names once and see them in ten designs.','galaxy','Lineup|studio','lineup'),
 ('posters/studio.html','Flyer studio','Write a name, pick a layout and a picture, save the flyer.','ar-sola','Flyer|studio','flyer-studio'),
 ('in-the-loop/index.html','In the loop','Take the front seat. Los Angeles, 21 and over.','in-the-loop/media/ride.jpg','In the|loop','in-the-loop'),
 ('thrill-seekers/index.html','Thrill seekers','Get your ticket on the ride. Every answer is a drop.','jungle','Thrill|seekers','thrill-seekers'),
 ('jungle-ride/index.html','The jungle ride','Scroll the ride. Your tickets come with you.','jungle','Ride in|the dark','jungle-ride'),
 ('loop-steel/index.html','The steel coaster','Take the front seat. Los Angeles, 21 and over.','red-valley','Steel|coaster','loop-steel'),
 ('signup/index.html','Sign up for presale','First word on tickets. Los Angeles, 21 and over.','scream','Sign up for|presale','signup'),
 ('signup/all.html','Sign-up pages','Fifteen ways to ask for the same email.','photobooth','Fifteen|sign-ups','signups'),
 ('art/index.html','Art program','Six artists to talk to and nine ideas for the park after dark.','am-arches','Who lit|the night','art'),
 ('brand/logo-studio.html','Logo studio','The logo in 3D. Turn it, change its finish, save it.','ocean','Logo|studio','logo-studio'),
 ('brand/index.html','Brand','','eclipse','Brand','brand'),
 ('brand/type.html','Typefaces','The condensed main face and its two alternatives.','arc','Typefaces','type'),
 ('motion/index.html','Films','The long films first, then the party promos. Approve, reject or comment on any of them.','motion/cover/awake4-h.jpg','Films','films'),
 ('loops/index.html','Logo loops','The sign lighting up and the logo turning, for screens and profiles.','gate','Logo|loops','loops'),
 ('lab/index.html','3D scenes','Four campaign pictures you can turn with your finger.','lab/speaker/still.jpg','3D|scenes','lab'),
 ('lab/bubble/index.html','Bubble','The park inside a soap bubble over the ocean.','lab/bubble/still.jpg','Bubble','lab-bubble'),
 ('lab/speaker/index.html','Speaker','A speaker tower with a track spiralling up it.','lab/speaker/still.jpg','Speaker','lab-speaker'),
 ('lab/wheel/index.html','Record wheel','A ferris wheel around a spinning record.','lab/wheel/still.jpg','Record|wheel','lab-wheel'),
 ('lab/snake/index.html','Infinity snake','A figure-eight track with emerald scales.','lab/snake/still.jpg','Infinity|snake','lab-snake'),
 ('social/index.html','Social','Carousels, Stories, countdowns and templates.','couple','Social','social'),
 ('social/plan.html','Six-week plan','Six weeks of Instagram: what goes out each day, with its caption.','front-seat','Six-week|plan','plan'),
 ('social/feeds.html','The feeds','Two whole Instagram accounts, post by post, and seven looks.','gat-moon','The|feeds','feeds'),
 ('campaign/looks/index.html','Shape maker','Pick a thrill, shuffle, save. Patterns, lights and floodlights for the campaign.','mon-loop','Shape|maker','maker'),
 ('hand/feed.html','Take my hand posts','Twelve posts with captions, in the order they go out.','swing-hands','Twelve|posts','hand-feed'),
 ('hand/index.html','Take my hand','A campaign site about going with someone.','run','Take my|hand','hand'),
 ('campaign/index.html','Flyer studio','Change the words, the date and the picture, then save the flyer.','grip','Flyer|studio','studio'),
 ('hub/index.html','Direction','Why it looks like this, and what is still to approve.','prism-rider','Direction','hub'),
 ('hub/moodboard.html','Moodboard','The references on one board.','cherries','Moodboard','moodboard'),
 ('launch/index.html','The night','Coasters after dark, house and techno. Los Angeles.','arc','After|dark','launch'),
 ('launch/all.html','The whole sale','Every moment of the sale side by side: page, post, film and email.','dots','The whole|sale','sale'),
 ('presale/index.html','Presale sign-up','Coasters, house, techno and art in Los Angeles. This list buys first.','gate-loop','Sign up for|presale','presale'),
 ('enter/index.html','The park awakens','Tell us what you came for. Los Angeles, 21 and over.','jungle','The park|awakens','enter'),
 ('enter/all.html','Five offers','One page, five offers.','rainbow','Five|offers','offers'),
 ('midway/index.html','The ticket','Spin the wheel, keep the ticket.','midway/still.webp','All the way|around','midway'),
 ('front-row/index.html','Front row','Scroll and you are in the first car.','front-row/still.webp','Front|row','front-row'),
 ('map/index.html','Park map','The park at night. Tap a ride or a stage and build your route.','r1-aerial','Park|map','map'),
 ('email/index.html','Seventeen emails','Three each for Acid, Chrome and Headliners, and eight more.','grip','Seventeen|emails','emails'),
 ('bio/index.html','Links','Every Thrill City link in one place.','eclipse','All the|links','bio'),
 ('park/index.html','Plan a visit','Rides, music and practical answers.','r1-moon','Plan a|visit','park'),
] + [(f'v{n}/index.html',t,d,p,h,f'v{n}') for n,t,d,p,h in [
 (1,'The first ride','One coaster, one scroll.','v-jungle','The first|ride'),(2,'The island','The park as a floating island.','v-uv','The|island'),(3,'The valley','The real park at full scale in its valley.','r1-aerial','The|valley'),
 (4,'The Park','The full visitor site: a 3D park, stages, rides, art and tickets.','gate-loop','Every thrill|begins here'),(5,'The poster wall','Full-screen pictures, one command on each.','grip','Hold|tight'),(6,'The walk','Move sideways through the park, from the gate to the last ride.','loop-stage','The|walk'),
 (7,'The park after dark','Coasters at night, house and techno, art. Los Angeles, 21 and over.','sky','The park|after dark'),(8,'Countdown','Get in line before the drop.','dots','Get in line')]]
if sys.argv[1:] == ['--tags']:
    for f, t, d, *_ , o in P:
        if not os.path.exists(f): print('missing', f); continue
        s = open(f).read(); img = f'{LIVE}home/og/{o}.jpg'
        if 'og:image"' in s:
            if '/home/og/' in s: s = re.sub(r'https://n333k0\.github\.io/thrill-city/home/og/[\w-]+\.jpg', img, s); open(f, 'w').write(s)
            continue
        tag = f'<meta property="og:type" content="website"><meta property="og:title" content="Thrill City 2027 · {t}"><meta property="og:description" content="{d}"><meta property="og:url" content="{LIVE}{f.replace("index.html", "")}"><meta property="og:image" content="{img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">'
        n, k = re.subn(r'(</title>)', lambda m: m[1] + '\n' + tag, s, count=1); print(f, 'ok' if k else 'NO TITLE'); open(f, 'w').write(n)
else:
    json.dump([dict(url='http://localhost:8766/thrill-city/colour/src/og.html?d=' + p[7:] if p.startswith('colour:') else 'http://localhost:8766/thrill-city/home/og.html?' + urllib.parse.urlencode(dict(p=p, t=h, pos={'run': '50% 6%', 'half-ticket': '50% 60%'}.get(p, '50% 45%'))), w=1200, h=630, out=f'home/og/{o}.jpg', q=84, wait=80) for f, t, d, p, h, o in P], open(sys.argv[1], 'w'))
