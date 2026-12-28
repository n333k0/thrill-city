# Floating camera line: the cuts. (clip, in seconds, length, options). pre = before the track opens, length in seconds.
# shots = on the beat, length in beats. card = the ending under the logo.
films={}
DR5=dict(song='../tc/DR5-48.wav',bpm=123.94,phase=7.188,body=(-4,44),start=0)
DV8=dict(song='../tc/DV8-GI7DNaV-48.wav',bpm=125,phase=.47,body=(4,28),start=4)
FYI=dict(song='../fyi/a.wav',bpm=124,phase=3.75,body=(8,40),start=8)
DUQ=dict(song='../tc/DUqoEBeD5qd-48.wav',bpm=129,phase=.33,body=(4,28),start=4)
DUP=dict(song='../tc/DU_PiGpicSz-48.wav',bpm=132,phase=.02,body=(4,44),start=4)
# THE BALLOON: she ties a balloon to her wrist so her friends can find her. The camera is the balloon.
films['balloon']=dict(DR5,pre=[('b01',0,1.3),('b01b',2.75,1.25),('b02',.3,2.4),('b03',.4,1.95)],
 shots=[('b05',0,6),('b04',0,2),('b08',.3,6,dict(mg=1.5)),('b09',.4,2),('b10',.3,6,dict(cy=1.8,sat=.82)),('b11',.2,4,dict(rot=3,z=1.26)),('b12',.3,6),
        ('b06',.2,4),('b07',.6,2),('b06',2.7,2),('b13',.2,6),('b14b',0,8,dict(z=1.04))],
 card=dict(kind='park',clip='b14b',t=3.87,beats=6,o=dict(z=1.04)))
films['balloon-s']=dict(DR5,shots=[('b02',.3,4),('b05',0,4),('b08',.5,4,dict(mg=1.5)),('b10',.5,4,dict(cy=1.8,sat=.82)),('b12',.6,4),('b07',.6,2),('b13',.2,6),('b14b',0,8,dict(z=1.04))],
 card=dict(kind='park',clip='b14b',t=3.87,beats=6,o=dict(z=1.04)))
# THE HAT: a small drone hooks his hat at the western stage and he runs after it through the whole party.
films['hat']=dict(DV8,pre=[('h01',0,3.6)],
 shots=[('h02',0,4),('h03',.2,6),('h04',.3,4,dict(mg=1.5)),('h05',.6,6),('h06',.2,4,dict(cy=1.8,sat=.82)),('h07',0,4),('h08',.3,6),('h09',.2,6),('h10',.1,6)],
 card=dict(kind='real',beats=6))
films['hat-s']=dict(DV8,shots=[('h01',1.2,4),('h02',0,2),('h03',.5,4),('h04',.5,4,dict(mg=1.5)),('h05',1.2,4),('h07',.2,4),('h09',.3,4),('h10',.1,6)],
 card=dict(kind='real',beats=6))

# 3 WAIT FOR ME: he looks for them everywhere; they were in the quiet tent all along
films['wait']=dict(DUQ,pre=[('w01',0,2.6),('w02',.3,1.9),('w03',.3,2.0)],
 shots=[('w04',.2,4,dict(mg=1.5)),('w05',.2,4,dict(mg=1.5)),('w06',1.1,6),('w07',.3,6),('w08',1.0,8),('w11',.3,6),('w12',.2,8)],
 card=dict(kind='real',beats=6))
films['wait-s']=dict(DUQ,shots=[('w01',.5,4),('w02',.5,4),('w04',.3,4,dict(mg=1.5)),('w06',1.6,4),('w07',.8,4),('w08',2.2,6),('w11',.5,6),('w12',.2,8)],
 card=dict(kind='real',beats=6))
# 4 FRONT ROW: the one who is afraid ends up loving it
films['front']=dict(DUP,pre=[('f01',.3,2.2),('f02',0,2.0),('f03',.3,1.8),('f04',0,2.9)],
 shots=[('f04',2.9,2),('f05',.2,6),('f06',.3,6),('f07',.2,6),('f08',.4,6),('f10',0,4,dict(bl=1.))],
 card=dict(kind='real',beats=8,y=.42,row=.64,lw=.60,o=dict(bl=1.)))
films['front-s']=dict(DUP,shots=[('f02',.2,4),('f03',.5,4),('f04',2.0,4),('f05',.3,6),('f06',.5,6),('f07',.3,6),('f08',.6,4),('f10',0,4,dict(bl=1.))],
 card=dict(kind='real',beats=8,y=.42,row=.64,lw=.60,o=dict(bl=1.)))
# 5 PASS IT ON: one camera, hand to hand, all night (promo)
films['pass']=dict(FYI,shots=[('p01',2.0,4),('p03',.2,4),('p02',2.0,4),('p05',2.0,4),('p07',.2,4),('p09',.8,6,dict(cy=1.7,sat=.85)),('p08',.9,6),('p10',2.5,4)],
 card=dict(kind='real',beats=6))
# 6 THE WHOLE NIGHT: one cut with the best of the four stories (promo)
films['allnight']=dict(DR5,shots=[('b02',.3,4),('h03',.5,4),('f03',.5,4),('f05',.3,4),('b08',.5,4,dict(mg=1.5)),('w07',.8,4),('p07',.2,4),('f06',.5,4),('w11',.5,4),('b13',.2,4),('b14b',0,8,dict(z=1.04))],
 card=dict(kind='park',clip='b14b',t=3.87,beats=6,o=dict(z=1.04)))
