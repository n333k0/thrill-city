"""The films. Every time is in beats (124 a minute). a = the 2025 reel (vertical), b = the night film, c = the 2025 showcase (both wide).
b and c are only used in windows, strips and letters, where they stay sharp; the full screen belongs to a and the photos."""
from cut import CREAM, INK, PINK, AMBER, TEAL, VIOLET, LIME, RED
def S(src, t=0, v=1, **k): return dict(src=src, t=t, v=v, **k)
END = S('a', 14.6, .5, dim=.36, hit=0)
FILMS = {}
# The night in order: the park shuts, the music starts, everything in one place.
FILMS['after-dark'] = dict(beats=26, poster=17.6, flash=[8],
  shots=[(0, S('a', 19.52, .40, cx=.7, gain=1.5)), (3, S('a', 18.5, .5, gain=1.7)), (6, S('a', 21.54, .30, gain=1.2)), (8, S('a', 8.3, .8)), (10, S('a', 17.45, .9)), (12, S('a', 5.12, .85, gain=1.15)), (14, S('a', 7.28, .8)), (16, S('a', 13.0, 1)), (18, S('a', 23.45, .4, dim=.6)), (20, END)],
  text=[dict(b=(0, 3), lines=['THE PARK', 'CLOSES'], at='b', when=[0, .5, 1]), dict(b=(3, 6), lines=['THE LIGHTS', 'GO OUT'], at='b', when=[3, 3.5, 4, 4.5]), dict(b=(6, 8), lines=['AND THEN'], at='b', when=[6, 7]),
        dict(b=(8, 10), lines=['COASTERS'], at='b', how='slam', col=AMBER), dict(b=(10, 12), lines=['HOUSE'], at='t', how='slam', maxh=460), dict(b=(12, 14), lines=['TECHNO'], at='b', how='slam', col=TEAL), dict(b=(14, 16), lines=['ART'], at='b', how='slam', maxh=460),
        dict(b=(16, 20), lines=['ALL IN', 'ONE NIGHT'], at='t', when=[16, 16.5, 17, 17.5])],
  end=dict(b=20), sound=dict(kick=[(8, 24)], tops=[(4, 6), (8, 25)], bass=[(8, 24)], stab=[(8, 25)], pad=[(0, 8), (16, 26)], rise=[(4, 8)], hit=[0, 8, 20], whoosh=[3, 6]))
# Three strips: ride, dance, ride again.
D = dict(dim=.62)                                                      # lit strips, dark enough for the words
W1, W2, W3, W4 = ('b', 1.52), ('b', 4.02), ('b', 10.02), ('c', 6.3)      # coasters
P1, P2, P3, P4, P5, P6 = ('c', 25.86), ('c', 12.27), ('c', 13.02), ('b', 7.7), ('b', 9.4), ('c', 24.84)   # dance floors
r0 = [(0, S(*W1, .6, **D)), (2, S(*W2, .4, **D)), (4, S(*W4, .8, gain=1.4, dim=.8)), (6, S(*W3, .35, **D)), (8, S(*W1, .65, **D)), (10, S(*W2, .4, **D)), (12, S(*P5, .5, **D)), (13, S(*P6, .4, **D)), (14, S(*P1, .5, **D)), (15, S(*P2, .6, **D)), (16, S(*P4, .5, **D)), (18, S(*P3, .33, **D))]
r1 = [(0, S('c', 10.6, .3, cy=0, z=1.35, dim=.25)), (4, S(*P1, .26, **D)), (6, S(*P2, .36, **D)), (8, S(*P3, .33, **D)), (10, S(*P4, .5, **D)), (12, S(*P2, .6, **D)), (13, S(*P4, .8, **D)), (14, S(*W2, .8, **D)), (15, S(*W3, .7, **D)), (16, S(*W1, .65, **D)), (18, S(*W4, .9, gain=1.4, dim=.8))]
r2 = [(0, S('b', 3.27, .27, dim=.25)), (4, S('b', 1.52, .32, dim=.25)), (8, S('c', 24.27, .33, **D)), (10, S('b', 3.27, .55, **D)), (12, S(*W1, 1, **D)), (13, S(*W2, .8, **D)), (14, S(*W3, .7, **D)), (15, S('b', 3.27, 1, **D)), (16, S('c', 24.27, .33, **D)), (18, S(*W2, .4, **D))]
FILMS['one-more'] = dict(beats=26, poster=11.4,
  shots=[(0, dict(lay='stack', rows=[r0, r1, r2], hit=0)), (20, S('a', 13.4, .5, dim=.36, hit=0))],
  text=[dict(b=(0, 12), lines=['RIDE'], at=1 / 6, maxh=230, how='slam', when=[0]), dict(b=(4, 12), lines=['DANCE'], at=.5, maxh=230, how='slam', when=[4]), dict(b=(8, 12), lines=['RIDE AGAIN'], at=5 / 6, maxh=230, how='slam', when=[8]),
        dict(b=(12, 20), lines=['ONE MORE SONG'], at=1 / 6, how='rise', when=[12, 12.25, 12.5]), dict(b=(14, 20), lines=['ONE MORE RIDE'], at=.5, how='rise', when=[14, 14.25, 14.5]), dict(b=(16, 20), lines=['THEN ONE MORE'], at=5 / 6, how='rise', when=[16, 16.25, 16.5])],
  end=dict(b=20), sound=dict(key=2, kick=[(0, 10), (12, 24)], tops=[(4, 25)], bass=[(4, 10), (12, 24)], stab=[(8, 25)], pad=[(16, 26)], rise=[(10, 12)], hit=[0, 12, 20]))
# Dress code: a list people save and send to a friend.
card = lambda col, src, t, v, **k: dict(lay='card', col=col, src=src, t=t, v=v, hit=0, **k)
pair = lambda a, z, up, dn, col=INK: [dict(b=(a, z), lines=[up], at='above', maxh=205, how='grow', step=0, col=col), dict(b=(a + 1, z), lines=[dn], at='below', maxh=205, how='grow', col=col)]
FILMS['dress-code'] = dict(beats=26, poster=2.6,
  shots=[(0, S('a', 11.92, .35)), (4, card(PINK, 'c', 16.82, .5)), (8, card(TEAL, 'c', 19.82, .28)), (12, card(AMBER, 'a', 25.52, .32, cy=.40)), (14, card(AMBER, 'a', 26.0, .4, cy=.40)), (16, card(LIME, 'b', 1.5, .5)), (18, card(LIME, 'b', 4.0, .42)), (20, S('a', 14.2, .5, dim=.36, hit=0))],
  text=[dict(b=(0, 4), lines=['WHAT TO WEAR'], at='b', when=[0, 1, 1.5])] + pair(4, 8, 'SOMETHING', 'THAT GLOWS') + pair(8, 12, 'SOMETHING', 'WITH WINGS') + pair(12, 16, 'SHADES', 'AT MIDNIGHT') + pair(16, 20, 'SHOES', 'THAT STAY ON'),
  end=dict(b=20), sound=dict(key=-2, kick=[(4, 24)], tops=[(0, 25)], bass=[(4, 24)], stab=[(4, 25)], pad=[(16, 26)], rise=[(2, 4)], hit=[0, 4, 20], whoosh=[8, 12, 16]))
# Last time sold out, this time be in it.
FILMS['be-in-it'] = dict(beats=26, poster=2.6, flash=[8],
  shots=[(0, S('a', 5.12, .70, gain=1.15)), (4, card(INK, 'b', 10.56, .52)), (8, S('a', 13.2, 1)), (10, S('a', 23.45, .8, dim=.6)), (11, S('a', 23.0, .8, dim=.6)), (12, S('a', 17.45, .9)), (14, S('a', 8.3, .8)), (16, S('a', 3.4, .38, dim=.55)), (18, S('a', .05, .9, dim=.6)), (20, S('a', 17.5, .32, dim=.36, hit=0))],
  text=[dict(b=(0, 4), lines=['LAST TIME', 'SOLD OUT'], at='b', when=[0, .5, 2, 2.5])] + pair(4, 8, 'YOU SAW IT', 'ON YOUR PHONE', CREAM) +
       [dict(b=(8, 12), lines=['THIS TIME', 'BE IN IT'], at='b', when=[8, 8.5, 10, 10.5, 11], cols=[CREAM, AMBER]), dict(b=(12, 14), lines=['FRONT ROW'], at='t', how='slam', when=[12, 12.5]), dict(b=(14, 16), lines=['FRONT SEAT'], at='b', how='slam', when=[14, 14.5], col=AMBER), dict(b=(16, 20), lines=['BRING THE', 'WHOLE GROUP'], at='b', when=[16, 16.5, 17, 17.5])],
  end=dict(b=20), sound=dict(key=1, kick=[(0, 4), (8, 24)], tops=[(0, 4), (8, 25)], bass=[(8, 24)], stab=[(8, 25)], pad=[(4, 8), (16, 26)], rise=[(4, 8)], hit=[0, 8, 20]))
# How the presale works, in four counts.
num = lambda n, src, t, v, col: dict(lay='letters', lines=[n], src=src, t=t, v=v, col=col, hit=0)
FILMS['get-in-first'] = dict(beats=30, poster=2.6,
  shots=[(0, S('a', 13.6, 1)), (4, num('1', 'a', 17.45, .9, PINK)), (5, S('a', 17.9, .38)), (8, num('2', 'a', 7.28, .8, TEAL)), (9, S('a', 7.45, .45)), (12, num('3', 'a', 3.4, .8, AMBER)), (13, S('a', 3.45, .45, dim=.55)), (16, num('4', 'a', 8.3, .8, LIME)), (17, S('a', 8.3, .5)), (20, S('a', 23.45, .45, dim=.6)), (22, S('a', 14.0, .5, dim=.36, hit=0))],
  text=[dict(b=(0, 4), lines=['HOW TO', 'GET IN', 'FIRST'], at='b', when=[0, .5, 1, 1.5, 2], cols=[CREAM, CREAM, AMBER]), dict(b=(5, 8), lines=['JOIN', 'THE LIST'], at='t', when=[5, 5.5, 6], maxh=620), dict(b=(9, 12), lines=['GET THE LINK', 'BEFORE ANYONE'], at='b', when=[9, 9.25, 9.5, 10, 10.5]), dict(b=(13, 16), lines=['PAY THE', 'LOWEST PRICE'], at='b', when=[13, 13.5, 14, 14.5]), dict(b=(17, 20), lines=['PICK YOUR', 'SEAT'], at='b', when=[17, 17.5, 18], maxh=620), dict(b=(20, 22), lines=['THAT IS IT'], at='b', when=[20, 20.5, 21])],
  end=dict(b=22), sound=dict(key=3, kick=[(4, 20), (22, 28)], tops=[(0, 29)], bass=[(4, 20), (22, 28)], stab=[(4, 29)], pad=[(0, 4), (20, 30)], rise=[(2, 4), (20, 22)], hit=[0, 4, 22], tick=[8, 12, 16]))
# The painted giant changes its face.
FILMS['at-the-gate'] = dict(beats=20, poster=8.6,
  shots=[(0, card(INK, 'b', 4.5, .22, cx=.65)), (6, card(RED, 'b', 5.98, .23, cx=.42, z=1.12)), (14, S('a', 13.8, .5, dim=.36, hit=0))],
  text=pair(0, 6, 'YOU', 'AT THE GATE', CREAM) + pair(6, 14, 'YOU', 'AFTER ONE RIDE'),
  end=dict(b=14), sound=dict(key=-1, kick=[(6, 18)], tops=[(6, 19)], bass=[(6, 18)], stab=[(6, 19)], pad=[(0, 6), (12, 20)], rise=[(3, 6)], hit=[6, 14], tick=[0, 1, 2, 3]))
# The night seen through the words.
let = lambda lines, src, t, v, **k: dict(lay='letters', lines=lines, src=src, t=t, v=v, hit=0, **k)
FILMS['los-angeles'] = dict(beats=26, poster=1.8,
  shots=[(0, let(['LOS', 'ANGELES'], 'a', 13.0, 1, gain=1.35)), (4, let(['AFTER', 'DARK'], 'a', 17.45, .5, gain=1.2)), (8, let(['RIDE', 'FAST'], 'a', 3.4, .52)), (11, let(['DANCE', 'HARD'], 'b', 10.56, .5, gain=1.3)), (14, let(['SLEEP', 'LATER'], 'a', 13.6, .8, gain=1.6)), (18, S('a', 15.4, 1)), (20, S('a', 14.8, .5, dim=.36, hit=0))],
  text=[dict(b=(18, 20), lines=['ONE BIG NIGHT'], at='t', how='slam', when=[18, 18.5, 19])], end=dict(b=20), sound=dict(key=-3, kick=[(0, 16), (18, 24)], tops=[(2, 25)], bass=[(4, 16), (18, 24)], stab=[(8, 25)], pad=[(14, 26)], rise=[(16, 18)], hit=[0, 8, 18]))
# One short film for every moment of the sale: what happened, what it means for you, and the button of that page.
def moment(a, b, one, two, cta, title, key, col=CREAM):
    n1, n2 = sum(len(l.split()) for l in one), sum(len(l.split()) for l in two)
    return dict(beats=15, poster=2.8, shots=[(0, a), (4, b), (9, dict(a, dim=.34, hit=0, v=a['v'] * .5))],
      text=[dict(b=(0, 4), lines=one, at='t' if a['src'] != 'a' or a['t'] > 17 else 'b', when=[i * .5 for i in range(n1)], cols=[CREAM] + [col] * (len(one) - 1)), dict(b=(4, 9), lines=two, at='t' if b['src'] not in 'abc' else 'b', when=[4 + i * .5 for i in range(n2)])],
      end=dict(b=9, cta=cta, lines=[title]), sound=dict(key=key, kick=[(0, 13)], tops=[(0, 14)], bass=[(0, 13)], stab=[(4, 14)], pad=[(9, 15)], rise=[(7, 9)], hit=[0, 9], whoosh=[4]))
FILMS['m-live'] = moment(S('a', 17.45, .5), S('p-lights', cx=.52, dz=.05, dim=.7), ['PRESALE', 'IS LIVE'], ['THE LIST', 'BUYS FIRST'], 'GET PRESALE ACCESS', 'LIVE NOW', 0, TEAL)
FILMS['m-24h'] = moment(S('p-sea', cx=.55, dz=.05, dim=.7), S('a', 23.45, .18, dim=.6), ['24 HOURS', 'LEFT'], ['THEN THIS', 'PRICE ENDS'], 'SIGN UP BEFORE IT CLOSES', '24 HOURS LEFT', 2, AMBER)
FILMS['m-tier'] = moment(S('a', 13.0, .9), S('a', 3.4, .3, dim=.55), ['TIER 1', 'IS GONE'], ['TIER 2', 'IS OPEN'], 'GET TIER 2', 'LOWEST PRICE LEFT', -2, AMBER)
FILMS['m-sale'] = moment(S('p-blue', cx=.6, dz=.05, dim=.7), S('a', 8.3, .3), ['TICKETS', 'ARE OUT'], ['NO LIST', 'NEEDED'], 'GET TICKETS', 'ON SALE NOW', 1, AMBER)
FILMS['m-last'] = moment(S('p-red', cx=.55, dz=.05, dim=.7), S('a', 7.28, .35), ['LAST', 'TICKETS'], ['THEN IT IS', 'THE WAITLIST'], 'GET THE LAST TICKETS', 'FINAL RELEASE', 3, AMBER)
FILMS['m-out'] = moment(S('p-show', cx=.35, dz=.05, dim=.7), S('a', 14.6, .8), ['WE ARE', 'SOLD OUT'], ['RETURNED', 'TICKETS GO TO', 'THE WAITLIST'], 'JOIN THE WAITLIST', 'STAY CLOSE', -3, AMBER)
