# the blue hour films: takes, cuts and lines. Times in seconds; VO = (line, when it starts in the film)
FILMS = {}
FILMS['still'] = dict(
  vo='vo_raw.mp3',
  lines=[(0.161, 4.081), (4.668, 6.961), (7.334, 11.001), (11.521, 13.041), (13.521, 15.401), (15.788, 18.241), (18.534, 20.801), (20.921, 23.361), (23.681, 25.001), (25.361, 28.961)],
  text=['Have you ever been awake when everyone else is asleep?', "There's an hour nobody talks about.", 'The roads go empty. Even the birds go quiet.', 'Most people sleep through it.',
        'Some of us hear something.', 'A chain, pulling a train up a hill.', 'In a park that should be closed.', 'It only wakes up for the ones who come looking.', 'Thrill seekers.', 'When the world sleeps, the park awakens.'],
  X=dict(q01=.60, q02=.50, q03=.77, q04=.42, q05=.50, q06=.66, q07=.40, q08=.50, q09=.62, q10=.62, q11=.55),
  INP=dict(q01=.2, q02=.5, q04=.1, q03=1.5, q05=1.0, q06=.6, q07=.4, q08=.9, q09=1.0, q10=0, q11=.9),
  long=dict(SH=['q01', 'q02', 'q04', 'q03', 'q05', 'q06', 'q07', 'q08', 'q09', 'q10', 'q11'], CUT=[0, 4.6, 7.5, 11.7, 13.9, 16.6, 19.6, 22.6, 25.6, 27.8, 32.8],
            VO=[(0, .4), (1, 4.9), (2, 7.8), (3, 12.0), (4, 14.3), (5, 16.9), (6, 19.9), (7, 22.9), (8, 26.0), (9, 28.2)], CB=8),
  short=dict(SH=['q01', 'q03', 'q05', 'q06', 'q08', 'q09', 'q10', 'q11'], CUT=[0, 4.6, 7.5, 10.2, 13.2, 16.2, 18.4, 23.4], VO=[(0, .4), (1, 4.9), (4, 7.9), (5, 10.5), (7, 13.5), (8, 16.6), (9, 18.8)], CB=6))
