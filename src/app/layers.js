/* layers */
function layer(html, cls = '', onClose) {
  const l = document.createElement('div');
  l.className = 'layer ' + cls;
  l.innerHTML = `<div class="pn" role="dialog" aria-modal="true">${html}</div>`;
  document.body.appendChild(l);
  l._close = () => {
    l.remove();
    onClose && onClose();
    nextCel();
  };
  $$('[data-x]', l).forEach(
    b =>
      (b.onclick = () => {
        SFX.tap();
        l._close();
      }),
  );
  return l.firstElementChild;
}
const closeBtn = '<button class="xbtn" data-x aria-label="Close">' + ic('x') + '</button>';
const CELQ = [];
function celebrate(fn) {
  CELQ.push(fn);
  nextCel();
}
function nextCel() {
  if ($('.layer.cel')) return;
  const f = CELQ.shift();
  if (f) f();
}
addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const ls = $$('.layer');
  const t = ls[ls.length - 1];
  if (t && $('[data-x]', t)) t._close();
});
