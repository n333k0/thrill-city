// in-the-loop/?look=colour: the same ride dressed in the colour route. Loaded before site.js; without ?look nothing here runs.
if (new URLSearchParams(location.search).get('look') === 'colour') {
  const L = [['Rays', '#ffd42e', '#ff1a8c', '#5a0a3c'], ['Checks', '#8aff14', '#0a5cff', '#0a1f5c'], ['Rings', '#ff8234', '#ff1a8c', '#3a0a5a'], ['Stars', '#0ad0ff', '#ffd42e', '#4a1a00']];
  window.TC_LOOK = L.map(([n, fx, rim, haze], i) => ({ fx, rim, haze, sun: '#fff6e6', place: [n, `look/${i + 1}.webp`] }));
  document.body.dataset.look = 'colour'; document.querySelectorAll('#sky img').forEach((e, i) => (e.src = `look/${i + 1}.webp`)); document.querySelector('#front').style.backgroundImage = 'url(look/1.webp)';
  document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="look.css?r=1">');
  document.querySelector('#wn').textContent = L[0][0];
  document.title = 'Thrill City 2027 · In the loop, in colour (internal preview)';
  import('./look-live.js?r=2');
}
