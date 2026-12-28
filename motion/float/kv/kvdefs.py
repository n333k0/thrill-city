# The takes and the cuts of the shorts made from the owner's ten pictures (kv.py reads this).
# pre = quiet shots (take, in, seconds, options); burst = one take on every eighth note (take, in); post = (take, in, beats, options)
# VO = (line, time): seconds, or 'b4' = four beats after the track opens. Options: sp speed, fv/fw focus of the crop (vertical/wide), z push, shake
CLIPS = dict(
  k01=dict(f='kv/m/k01.mp4', w=(.5, .40)), k02=dict(f='kv/m/k02.mp4', w=(.5, .37)), k03=dict(f='kv/m/k03.mp4', w=(.5, .34)), k04=dict(f='kv/m/k04.mp4', w=(.5, .43)),
  k05=dict(f='kv/m/k05.mp4', w=(.5, .50)), k06=dict(f='kv/m/k06.mp4', w=(.5, .56)), k07=dict(f='kv/m/k07.mp4', w=(.5, .44)), k08=dict(f='kv/m/k08.mp4', w=(.5, .42)),
  k09=dict(f='kv/m/k09.mp4', w=(.5, .47)), k10=dict(f='kv/m/k10.mp4', w=(.5, .45)),
  n1=dict(f='real/N1.mp4', w=(.5, .38)), n3=dict(f='real/N3.mp4', w=(.5, .40)), n4=dict(f='real/N4.mp4', w=(.5, .40)), n5=dict(f='real/N5.mp4', w=(.5, .52)), n6=dict(f='real/N6.mp4', w=(.5, .62)),
  q08=dict(f='v4/q/m/q08.mp4', v=(.50, .5)), q06=dict(f='v4/q/m/q06.mp4', v=(.66, .5)), q11=dict(f='v4/q/m/q11.mp4', v=(.55, .5)),
)
DUP = dict(song='tc/DU_PiGpicSz-48.wav', bpm=132, t0=1.84); FYI = dict(song='fyi/a.wav', bpm=124, t0=7.62); DV8 = dict(song='tc/DV8-GI7DNaV-48.wav', bpm=125, t0=2.39)
DR5 = dict(song='tc/DR5-48.wav', bpm=123.94, t0=7.188); DUQ = dict(song='tc/DUqoEBeD5qd-48.wav', bpm=129, t0=4.05)
FILMS = {}
# 1. black and white, the horse speaks
FILMS['gate'] = dict(grade='bw', track=DUP, vo='vo/gate_fix.wav',
  lines=[(0.19, 3.03), (3.56, 5.63), (6.08, 9.14), (9.55, 11.67), (12.21, 14.58)],
  text=['Forty years, I ran in a circle.', 'Same song. Same view.', 'Then one night, somebody left the gate open.', 'Turns out, I have legs.', 'Now I only run toward things.'],
  pre=[('k06', 0, 6.2, dict(sp=.8)), ('q08', 1.3, 3.3, dict(sp=.8, z=.04, mid=.115))],
  burst=[('k05', 2.3), ('n1', .3), ('k08', 1.0), ('k07', 4.0), ('n3', 1.0), ('k09', .5), ('k03', 1.0), ('n5', 1.0), ('k05', 3.7), ('k07', 4.5), ('n1', 1.4), ('k10', 3.6), ('k09', 3.0), ('n5', 2.6), ('k04', 3.2), ('n3', 2.6)],
  post=[('k05', .2, 8), ('k04', .2, 8), ('n4', .2, 4)], end=dict(kind='card', beats=10),
  VO=[(0, .5), (1, 3.75), (2, 6.35), (3, 'b8.7'), (4, 'b16.7')],
  amb=[('v5/sfx/rain.wav', 0, 9.6, .024, dict(fi=.3, fo=.5)), ('creak', .2, 5.8, .007, dict(fo=1.5)), ('night', 5.6, 4.0, .008)], far=3.2)
# 2. blue, the second before the drop
FILMS['second'] = dict(grade='blue', track=FYI, vo='vo/second.mp3',
  tone=dict(k03=dict(mix=.93), k10=dict(mix=.90, keep=.2), k07=dict(keep=.4), k01=dict(mix=.9), n4=dict(keep=.15), n5=dict(keep=.15)),
  lines=[(0.15, 2.25), (2.55, 5.0), (5.35, 7.95), (8.25, 9.95)],
  text=['You know the second before the drop.', 'When the whole train forgets to breathe.', 'We built a city inside that second.', 'Come in, thrill seeker.'],
  pre=[('k08', .3, 4.2), ('k07', 0, 3.4, dict(z=.02))],
  burst=[('k07', 3.4), ('k07', 3.9), ('n1', .3), ('k07', 4.3), ('k09', .5), ('k05', 2.4), ('n3', 1.0), ('k04', 1.0), ('k07', 4.6), ('n5', 1.0), ('k09', 3.0), ('k03', 1.0), ('n4', 1.0), ('k06', 4.0), ('n6', 1.0), ('n1', 1.4)],
  post=[('k10', 1.3, 8, dict(keep=.25))], end=dict(kind='sign', clip='k02', beats=14, o=dict(sp=.56, z=0, push=.03), rowyv=.80, rowyw=.93, row_at=1.9, wide=dict(clip='k07', i=.2, o=dict(sp=.6, z=0))),
  VO=[(0, .5), (1, 4.6), (2, 'b8.8'), (3, 'b16.8')],
  amb=[('crowd', 0, 7.6, .009, dict(lp=1200)), ('v5/sfx/chain.wav', .6, 7.0, .020, dict(loop=False, fi=.2)), ('night', 0, 7.6, .006)], far=2.0)
# 3. warm, from above
FILMS['awake'] = dict(grade='warm', track=DV8, vo='vo/awake.mp3',
  tone=dict(k05=dict(mix=.93), k03=dict(mix=.92), k10=dict(mix=.80), k07=dict(mix=.80), k01=dict(mix=.74), n6=dict(mix=.7)),
  lines=[(0.10, 3.50), (3.85, 6.95), (7.28, 8.15), (8.58, 11.90)],
  text=['From up here, it looks like the sun forgot to set.', "It's only people. Awake at the same time.", 'Come down.', 'When the world sleeps, the park awakens.'],
  pre=[('k10', 0, 8.0, dict(sp=.61, z=.05))],
  burst=[('n5', .5), ('k09', 1.0), ('n1', .5), ('k08', 1.0), ('n3', .5), ('k04', 1.0), ('n4', 1.5), ('k07', 3.6), ('k05', 2.5), ('n6', 1.0), ('k09', 3.0), ('n1', 1.5), ('k03', 1.0), ('n5', 2.5), ('k07', 4.2), ('n4', 3.0)],
  post=[('k07', 3.2, 4)], end=dict(kind='sign', clip='k01', beats=12, o=dict(sp=.66, z=0, push=.03), rowyv=.86, rowyw=.93, row_at=2.0, wide=dict(clip='k10', i=1.0, o=dict(sp=.6, z=.05))),
  VO=[(0, 1.0), (1, 4.7), (2, 'b8.3'), (3, 'b12.8')],
  amb=[('v5/sfx/air.wav', 0, 8.2, .016, dict(lp=900, fi=1.2)), ('night', 0, 8.0, .007)], far=3.0)

# ---- 4. the handheld essay: a man's voice over phone footage, a fast run of old prints in the middle ------------------
for k_, w_ in dict(e01=(.5, .45), e02=(.5, .52), e03=(.5, .33), e04=(.5, .62), e05=(.5, .33), e06=(.5, .52), e07=(.5, .36), e08=(.5, .52), e09=(.5, .30), e10=(.5, .45)).items():
    CLIPS[k_] = dict(f='v5/em/%s.mp4' % k_, w=w_)
for k_ in ('ice1817', 'stockholm1830', 'roule1816', 'beaujon', 'belleville1818', 'loop1903', 'switchback1884', 'patent1898'):
    CLIPS[k_] = dict(f='v5/archc/%s.png' % k_)
def A(name, dur, fx=.5, fy=.5, z0=.10, rot=0., **k):       # an old print filmed by hand in low light
    return (name, 0, dur, dict(dict(grade='print', gam=1.0, fv=(fx, fy), fw=(.5 + (fx - .5) * .55, fy), z0=z0, push=.05, shake=1.0, rot=rot), **k))
def V(name, i, dur, **k): return (name, i, dur, k)
ESSAY_TEXT = ['Nobody needs a roller coaster.', 'It takes you nowhere.', 'It drops you exactly where you started.', "And we've been building them for more than three hundred years.",
  'Hills of ice in Russia.', 'Wheels in Paris.', 'A nickel a ride on Coney Island.', 'Every generation makes it taller.', 'Why?', 'Because for three seconds at the top,',
  'nothing else exists.', 'Some people hate that feeling.', 'The rest of us line up for it.', 'At night.', 'Thrill City.', 'When the world sleeps, the park awakens.']
ESSAY_LINES = [(0.17, 2.09), (2.54, 3.92), (4.39, 6.70), (7.09, 10.47), (10.86, 12.51), (12.96, 14.31), (14.78, 16.78), (17.21, 19.39), (19.99, 20.44), (20.96, 23.13),
  (23.63, 25.28), (25.60, 27.58), (28.10, 30.63), (31.11, 31.69), (32.15, 33.41), (34.26, 37.60)]
RUN = [('e10', .9), ('n1', .3), ('e10', 1.5), ('n5', 1.0), ('n3', 1.0), ('e10', 2.3), ('n4', .5), ('n6', 1.0), ('n1', 1.4), ('n5', 2.5), ('e10', 3.0), ('n3', 2.6), ('n4', 2.0), ('e09', 3.0), ('n1', 2.4), ('n5', 3.2)]
FILMS['essay'] = dict(grade='real', track=DR5, vo='vo/essay-a.mp3', lines=ESSAY_LINES, text=ESSAY_TEXT, vo_lvl=.10, vo_over=.14, room=.08,
  pre=[V('e02', .1, 3.2, sp=.95), V('e01', .6, 1.9), V('e04', 0, 4.3, sp=.88),
       # "for more than three hundred years"
       A('loop1903', .25, .42, .45), A('ice1817', .25, .22, .55, rot=1.2), A('roule1816', .25, .82, .45, rot=-1), A('patent1898', .25, .37, .5, rot=.8),
       A('stockholm1830', .25, .82, .45, rot=-1.4), A('belleville1818', .25, .22, .45, rot=1), A('switchback1884', .25, .5, .5, rot=-.8), A('beaujon', .25, .52, .5, rot=1.5),
       # Russia, Paris, Coney Island
       A('ice1817', .95, .80, .50, rot=-1.2), A('ice1817', .85, .22, .62, z0=.32, rot=1.0),
       A('roule1816', .75, .82, .42, rot=1.2), A('beaujon', .75, .52, .50, rot=-1.0),
       A('switchback1884', 1.0, .50, .50, rot=.9), A('loop1903', 1.2, .42, .45, rot=-.7),
       # "every generation makes it taller"
       A('belleville1818', .24, .22, .40, rot=-1.2), A('stockholm1830', .24, .15, .45, rot=1), A('roule1816', .24, .36, .50, rot=-.8), A('ice1817', .24, .80, .42, z0=.30, rot=1.3),
       A('switchback1884', .24, .42, .55, z0=.35, rot=-1), A('loop1903', .24, .40, .30, z0=.55, rot=.8),
       V('e04', 1.0, .24), V('e04', 2.6, .24), V('e03', .3, .24), V('e03', 2.2, .24),
       V('e05', .3, 2.6), V('e06', 0, 4.8, sp=.80), V('e07', .2, 2.5), V('e09', .3, 2.8), V('e08', .8, 1.7)],
  burst=RUN, post=[('n5', 1.0, 4), ('n3', .8, 4), ('n6', .2, 2)], end=dict(kind='card', beats=11),
  VO=[(0, .8), (1, 3.45), (2, 5.45), (3, 8.05), (4, 11.55), (5, 13.3), (6, 14.85), (7, 17.0), (8, 20.3), (9, 22.3), (10, 24.95), (11, 26.95), (12, 29.4), (13, 32.5), (14, 'b8.6'), (15, 'b18.5')],
  amb=[('v5/sfx/car.wav', 0, 5.4, .030, dict(fi=.3, fo=.6)), ('v5/sfx/pass.wav', 5.6, 4.4, .020, dict(loop=False, fi=.4, fo=1.4)), ('night', 5.0, 28.9, .008, dict(fi=1.0, fo=.4)),
       ('v5/sfx/chain.wav', 19.6, 7.0, .018, dict(loop=False, fi=.4, fo=.5)), ('v5/sfx/air.wav', 24.6, 4.8, .011, dict(lp=900, fi=1.0, fo=.8)),
       ('v5/sfx/queue.wav', 29.0, 4.7, .016, dict(loop=False, fi=.5, fo=.3))], far=19.3)
# the short cut of the essay
FILMS['essay-s'] = dict(grade='real', track=DR5, vo='vo/essay-a.mp3', lines=ESSAY_LINES, text=ESSAY_TEXT, vo_lvl=.10, vo_over=.14, room=.08,
  pre=[V('e02', .1, 2.7, sp=.95), V('e04', .3, 2.9),
       A('loop1903', .257, .42, .45), A('ice1817', .257, .80, .50, rot=1.2), A('roule1816', .257, .82, .45, rot=-1), A('patent1898', .257, .37, .5, rot=.8),
       A('stockholm1830', .257, .82, .45, rot=-1.4), A('belleville1818', .257, .22, .45, rot=1), A('switchback1884', .257, .5, .5, rot=-.8), A('beaujon', .257, .52, .5, rot=1.5),
       A('ice1817', .257, .22, .62, z0=.32, rot=1.0), A('roule1816', .257, .36, .50, rot=-.8), A('loop1903', .257, .40, .30, z0=.55, rot=.8),
       V('e04', 2.6, .257), V('e03', .3, .257), V('e03', 2.2, .259),
       V('e05', .3, 1.7), V('e06', 0, 4.6, sp=.84), V('e09', .3, 2.8), V('e08', .8, 1.5)],
  burst=RUN, post=[('n5', 1.0, 4), ('n6', .2, 2)], end=dict(kind='card', beats=11),
  VO=[(0, .55), (2, 2.95), (3, 5.7), (8, 9.85), (9, 11.2), (10, 13.75), (12, 15.65), (13, 18.75), (14, 'b8.5'), (15, 'b14.5')],
  amb=[('v5/sfx/car.wav', 0, 2.9, .030, dict(fi=.3, fo=.5)), ('v5/sfx/pass.wav', 2.2, 4.4, .020, dict(loop=False, fi=.4, fo=1.4)), ('night', 2.6, 17.4, .008, dict(fi=.8, fo=.4)),
       ('v5/sfx/chain.wav', 9.0, 6.2, .018, dict(loop=False, fi=.4, fo=.5)), ('v5/sfx/queue.wav', 15.3, 4.5, .016, dict(loop=False, fi=.5, fo=.3))], far=9.2)

# ---- 5. the halo: one scene (someone alone in front of the sleeping park, a halo of light, the camera going to them) in every look ----
for k_, f_, v_, w_ in (('ha1', 'a1', (.495, .5), (.5, .5)), ('ha2', 'a2', (.5, .5), (.5, .5)), ('ha3', 'a3', (.495, .5), (.5, .5)), ('ha4', 'a4', (.37, .5), (.5, .5)), ('ha5', 'a5', (.47, .5), (.5, .40)),
                       ('ha6', 'a6', (.50, .5), (.5, .5)), ('hb1', 'b1', (.495, .5), (.5, .5)), ('hb4', 'b4', (.44, .5), (.5, .5)), ('hc', 'c', (.5, .5), (.5, .5))):
    CLIPS[k_] = dict(f='v5/halo/%s.mp4' % f_, v=v_, w=w_)
def HALO(clip, grade, track=DR5, **o):                     # the camera goes to them, the logo lights up, the band opens with it
    return dict(grade=grade, track=track, pre=[(clip, 0, 5.4, dict(dict(sp=.78, z=0, push=.16, gam=1.0), **o))], burst=[], post=[], end=dict(kind='card', beats=8),
                amb=[('night', 0, 5.6, .010, dict(fi=.5)), ('v5/sfx/air.wav', 0, 5.6, .010, dict(lp=700, fi=1.0))], far=.8, far_lvl=.075, fade=1.4)
def WAKE(clip, grade, t_on, beats, track=FYI, pre_o={}, post_o={}):   # the park lights up and the band opens on the same frame
    return dict(grade=grade, track=track, pre=[(clip, 0, t_on, dict(dict(z=0, gam=1.0), **pre_o))], burst=[], post=[(clip, t_on, beats, dict(dict(z=0, gam=1.0), **post_o))], end=dict(kind='card', beats=8),
                amb=[('night', 0, t_on + .2, .010, dict(fi=.5)), ('v5/sfx/air.wav', 0, t_on + .2, .010, dict(lp=700, fi=1.0))], far=.6, far_lvl=.075, fade=1.4)
FILMS['halo-sol'] = HALO('ha1', 'real'); FILMS['halo-blue'] = HALO('ha2', 'blue'); FILMS['halo-bw'] = HALO('ha3', 'bw'); FILMS['halo-warm'] = HALO('ha4', 'warm', mix=.35)
FILMS['halo-phone'] = HALO('ha5', 'real', push=.06); FILMS['halo-roll'] = HALO('ha6', 'real', zb=.09, push=.10)
FILMS['halo-wake'] = WAKE('hb1', 'real', 5.1, 4)
FILMS['halo-wake-warm'] = WAKE('hb4', 'warm', 4.0, 6, pre_o=dict(mix=.35, path=[(0, .37), (1, .40)]), post_o=dict(mix=.35, path=[(0, .40), (.44, .375), (1, .37)]))
FILMS['halo-turn'] = WAKE('hc', 'real', 4.2, 6, pre_o=dict(path=[(0, .31), (1, .355)]), post_o=dict(path=[(0, .355), (.10, .36), (.42, .64), (1, .66)]))
