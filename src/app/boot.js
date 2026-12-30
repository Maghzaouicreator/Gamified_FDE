/* boot */
function boot2() {
  go(VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'map');
  if (!S.onb) onboard();
  else {
    dailyCheck();
    setTimeout(scrollToCur, 300);
  }
}
async function start(hotData) {
  S = load();
  if (hotData && hotData.xp > S.xp) S = merge(hotData);
  try {
    window.claude?.hot?.snapshot?.(() => S);
  } catch {}
  try {
    const [r, sp] = await Promise.all([fetch('data.json'), fetch('sprite.svg')]);
    D = await r.json();
    $('#sprite defs').innerHTML = await sp.text();
  } catch (e) {
    $('#map').innerHTML = '<div class="card">Could not load the campaign data. Reload the page.</div>';
    return;
  }
  D.regions.forEach(r => {
    R[r.id] = r;
    r.nodes.forEach(n => (NODE[n.id] = { r: r.id, n }));
  });
  renderHUD();
  boot2();
  caps();
  deskInit();
}
/* bridge for dojo.js (this script is block-scoped) */ Object.assign(window, {
  $,
  $$,
  esc,
  ic,
  shuffle,
  rnd,
  SFX,
  buzz,
  closeBtn,
});
Object.defineProperties(window, {
  S: { get: () => S, configurable: true },
  AI: { get: () => AI, configurable: true },
  D: { get: () => D, configurable: true },
  VIEW: { get: () => VIEW, configurable: true },
});
const hot = window.claude?.hot;
if (hot && hot.ready) hot.ready(start);
else start(hot?.data ?? null);
