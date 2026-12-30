/* crates */
const RAR = {
  common: { c: '#8aa0b0', n: 'Common' },
  rare: { c: '#2f8fff', n: 'Rare' },
  epic: { c: '#9b6bff', n: 'Epic' },
  legendary: { c: '#ffc83d', n: 'Legendary' },
};
function rollLoot(o = {}) {
  let r = Math.random() - (o.rareBoost || 0);
  let tier = r < 0.02 ? 'legendary' : r < 0.12 ? 'epic' : r < 0.4 ? 'rare' : 'common';
  const ord = ['common', 'rare', 'epic', 'legendary'];
  if (o.min && ord.indexOf(tier) < ord.indexOf(o.min)) tier = o.min;
  const opts = {
    common: [() => ({ g: 20 + Math.floor(Math.random() * 25) }), () => ({ x: 40 })],
    rare: [() => ({ g: 60 + Math.floor(Math.random() * 50) }), () => ({ fr: 1 }), () => ({ boost: 15 })],
    epic: [
      () => ({ g: 180 + Math.floor(Math.random() * 90) }),
      () => ({ boost: 30, g: 80 }),
      () => ({ frame: 'circuit', g: 60 }),
    ],
    legendary: [() => ({ g: 600, frame: 'legend', title: 'The Delta' })],
  };
  return { tier, ...rnd(opts[tier])() };
}
function lootText(l) {
  const a = [];
  if (l.g) a.push(l.g + ' gems');
  if (l.x) a.push(l.x + ' XP');
  if (l.fr) a.push('Streak Freeze');
  if (l.boost) a.push(l.boost + ' min 2x XP boost');
  if (l.frame) a.push(FRAMES[l.frame].n + ' avatar frame');
  if (l.title) a.push('Title: ' + l.title);
  return a.join(' + ');
}
function applyLoot(l, crate = true) {
  if (l.g) gem(l.g, true);
  if (l.x) award(l.x, null, { silent: true });
  if (l.fr) S.freezes = Math.min(5, S.freezes + 1);
  if (l.boost) S.boostUntil = Math.max(Date.now(), S.boostUntil) + l.boost * 6e4;
  if (l.frame && !S.frames.includes(l.frame)) S.frames.push(l.frame);
  if (l.title && !S.titles.includes(l.title)) S.titles.push(l.title);
  if (l.tier === 'legendary') S.stats.legendary++;
  if (crate) {
    S.stats.crates++;
    questTick('chest');
  }
  checkAch();
  save();
  renderHUD();
}
function crateSvg(c) {
  return `<svg class="crate" id="crt" viewBox="0 0 22 22"><use href="#i-chest"/></svg>`;
}
function openCrate(name = 'Crate', o = {}) {
  const l = rollLoot(o),
    R0 = RAR[l.tier];
  const p = layer(
    `<div><p class="dsp" style="font-size:24px">${esc(name)}</p><div class="burst">${crateSvg('#ffc83d')}</div><p>Tap the crate to open it</p></div>`,
    'cel',
  );
  const c = $('#crt', p);
  let n = 0;
  c.onclick = () => {
    n++;
    SFX.tick();
    buzz(20);
    c.classList.add('shk');
    if (n < 3) {
      floatTxt(['Shake!', 'Almost!'][n - 1] || '', innerWidth / 2 - 40, innerHeight / 2 - 120, '#fff');
      return;
    }
    SFX.chest();
    buzz([30, 40, 80]);
    confetti(l.tier === 'legendary' ? 260 : 140);
    applyLoot(l);
    p.innerHTML = `<div class="burst" style="--g:${R0.c}">${ic(l.tier === 'legendary' ? 'crown' : l.frame ? 'user' : l.fr ? 'snow' : l.boost ? 'bolt' : 'gem', 'ic" style="width:120px;height:120px;color:' + R0.c)}</div><span class="rar" style="background:${R0.c};color:#fff">${R0.n}</span><h2 style="margin-top:10px">${esc(lootText(l))}</h2><div class="mt"><button class="btn g" data-x>Collect</button></div>`;
    $$('[data-x]', p).forEach(
      b =>
        (b.onclick = () => {
          SFX.tap();
          p.parentElement._close();
        }),
    );
  };
}
