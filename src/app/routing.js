/* routing */
const VIEWS = ['map', 'dojo', 'arena', 'quests', 'league', 'shop', 'profile'];
function go(v) {
  if (!VIEWS.includes(v)) v = 'map';
  VIEW = v;
  if (location.hash !== '#' + v) {
    try {
      history.replaceState(null, '', '#' + v);
    } catch {}
  }
  $$('.view').forEach(e => e.classList.toggle('on', e.id === 'v-' + v));
  $$('#nav button').forEach(b => b.setAttribute('aria-current', b.dataset.v === v));
  renderView();
  if (v !== 'map') scrollTo({ top: 0 });
}
function renderView() {
  if (VIEW === 'map') renderMap();
  else if (VIEW === 'dojo') {
    window.DJ && DJ.render ? DJ.render() : 0;
  } else if (VIEW === 'arena') renderArena();
  else if (VIEW === 'quests') renderQuests();
  else if (VIEW === 'league') renderLeague();
  else if (VIEW === 'shop') renderShop();
  else renderProfile();
}
function renderAll() {
  renderHUD();
  renderView();
  renderSide();
}
$$('#nav button').forEach(
  b =>
    (b.onclick = () => {
      SFX.tap();
      go(b.dataset.v);
    }),
);
addEventListener('hashchange', () => go(location.hash.slice(1)));
let mw = 0;
const mapObs = new ResizeObserver(() => {
  const w = $('#map').clientWidth;
  if (VIEW === 'map' && D && Math.abs(w - mw) > 4) {
    mw = w;
    renderMap();
  }
});
mapObs.observe($('#map'));
