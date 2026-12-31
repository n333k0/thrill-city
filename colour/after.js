// What every sign-up page shows once the email is in: one line and two equal buttons, in place of the form and its heading.
export function after(id) {
  const host = document.querySelector('.low, .band, .ask') || document.querySelector('form');
  host.classList.add('after');
  host.innerHTML = `<div class="done" role="status"><b>You are <br>on the list</b><a class="go" href="../../invite/#of=${id}">Open my invitation</a><button class="go two" type="button" id="sh">Send it to a friend</button></div><span class="nt">Preview. Nothing was saved or sent.</span>`;
  const b = host.querySelector('#sh'), url = new URL(`../../invite/#of=${id}`, location.href).href;
  b.onclick = async () => { try { if (navigator.share) await navigator.share({ title: 'Thrill City', url }); else { await navigator.clipboard.writeText(url); b.textContent = 'Link copied'; } } catch {} };
}
