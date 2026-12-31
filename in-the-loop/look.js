// in-the-loop/?look=<identity>&cut=frame|colour : the same ride dressed in one of the thirteen identities. Loaded before site.js; without ?look nothing here runs.
// frame = the photographs stay and the identity runs around them; colour = its moving patterns take the place of the photographs. ?look=colour is the first version of the route and opens Blocks.
// Each identity: four sets of [rail, edge light, haze], one per place.
{
  const q = new URLSearchParams(location.search), was = q.get('look'), look = was === 'colour' ? 'blocks' : was;
  const RIDE = {
    acid: [['#dcff2a', '#5a2bff', '#1a0f4a'], ['#5a2bff', '#dcff2a', '#1c2204'], ['#ff5fa8', '#dcff2a', '#2a0f3a'], ['#f4f2ff', '#5a2bff', '#160f33']],
    chrome: [['#b9ff1c', '#e8edf2', '#16202a'], ['#ff3b24', '#fff2a8', '#2a0a06'], ['#2b3cff', '#cbb9ff', '#0a0f3a'], ['#ffb0da', '#ff3b24', '#2a0a14']],
    headliners: [['#ffd21f', '#ff2d5f', '#3a0a2a'], ['#1fd38a', '#ff7a1a', '#08281c'], ['#ff7a1a', '#2b46ff', '#101a4a'], ['#ff2d5f', '#ffd21f', '#3a0f0a']],
    blocks: [['#ffd42e', '#ff1a8c', '#5a0a3c'], ['#8aff14', '#0a5cff', '#0a1f5c'], ['#ff8234', '#ff1a8c', '#3a0a5a'], ['#0ad0ff', '#ffd42e', '#4a1a00']],
    spectrum: [['#ff4fd2', '#25c8ff', '#1a0a3a'], ['#4dff7a', '#ff4fd2', '#0a2a2a'], ['#25c8ff', '#ff6a3a', '#0a1a4a'], ['#ff6a3a', '#b04bff', '#2a0a2a']],
    'two-ink': [['#b9ff1c', '#7a2cff', '#1a0a3a'], ['#7a2cff', '#b9ff1c', '#12200a'], ['#ff7a4a', '#ffd9c4', '#2a0f0a'], ['#ffe04a', '#1f6bff', '#0a1a3a']],
    slide: [['#ff38d0', '#d6ff3a', '#2a0a3a'], ['#38d86a', '#3a8bff', '#0a2a2a'], ['#3a8bff', '#ff38d0', '#0a1a4a'], ['#ff7a1a', '#ff38d0', '#3a120a']],
    foil: [['#7b3dff', '#00d9ff', '#120a3a'], ['#35ff9e', '#ff2fae', '#0a2a2a'], ['#00d9ff', '#fff04a', '#0a1f4a'], ['#ff2fae', '#ff8a1f', '#3a0a2a']],
    dizzy: [['#ffffff', '#ff3a16', '#141414'], ['#ff3a16', '#ffffff', '#2a0a04'], ['#ffffff', '#ff3a16', '#141414'], ['#ff3a16', '#ffffff', '#2a0a04']],
    giants: [['#ff1090', '#ffd52f', '#3a0a5a'], ['#8cff10', '#ff8336', '#0a2a2a'], ['#055eff', '#ff1090', '#0a1a5c'], ['#ffd52f', '#ff1090', '#4a1a00']],
    mosaic: [['#ffd52f', '#055eff', '#1a1a3a'], ['#8cff10', '#a898ff', '#0a2a1a'], ['#a898ff', '#ff1090', '#1a0f4a'], ['#ff1090', '#ffd52f', '#3a0a2a']],
    patterns: [['#ff3f92', '#ffd21f', '#5b0b3c'], ['#c8ff2e', '#8a4dff', '#24104f'], ['#35d9d0', '#ff8f7a', '#1d1747'], ['#ff6a1f', '#2f3dff', '#0c0f4a']],
    cube: [['#055eff', '#ff1090', '#0a1a5c'], ['#8cff10', '#ff8336', '#0a2a1a'], ['#ff8336', '#055eff', '#3a1206'], ['#ff1090', '#8cff10', '#3a0a2a']] };
  if (RIDE[look]) {
    const cut = q.get('cut') || (was === 'colour' ? 'colour' : 'frame'), P = [['Over the clouds', 'saturn'], ['Neon jungle', 'jungle'], ['Under the sea', 'ocean'], ['In your eye', 'eye']];
    window.TC_LOOK = RIDE[look].map(([fx, rim, haze], i) => ({ fx, rim, haze, sun: '#fff6e6', place: P[i] })); window.TC_RIDE = { look, cut, all: Object.keys(RIDE) };
    document.body.dataset.look = look; document.body.dataset.cut = cut;
    document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="look.css?r=2">');
    document.title = `Thrill City 2027 · In the loop, ${look} (internal preview)`;
    import('./look-live.js?r=14');
  }
}
