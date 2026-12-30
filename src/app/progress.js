/* roadmap state helpers */
function regionIdx(id) {
  return D.regions.findIndex(r => r.id === id);
}
function regUnlocked(i) {
  if (i === 0) return true;
  const prev = D.regions[i - 1];
  return !!(S.bosses[prev.id] || S.tested[D.regions[i].id] || (S.tested[prev.id] && regDone(prev)));
}
function regDone(r) {
  return r.nodes.every(n => S.nodes[n.id]);
}
function regPct(r) {
  return r.nodes.filter(n => S.nodes[n.id]).length / r.nodes.length;
}
function nodeAvail(r, i) {
  const ri = regionIdx(r.id);
  return regUnlocked(ri) && (i === 0 || !!S.nodes[r.nodes[i - 1].id]);
}
function cracked(id) {
  const n = S.nodes[id];
  if (!n) return false;
  return Date.now() - (n.last || n.done) > (n.crowns >= 3 ? 21 : 7) * DAY;
}
function items(r) {
  const a = [];
  r.nodes.forEach((n, i) => {
    a.push({ t: 'node', n, i });
    if ((i + 1) % 3 === 0 && i < r.nodes.length - 1) a.push({ t: 'chest', key: r.id + '-' + i, after: i });
  });
  a.push({ t: 'proj' });
  a.push({ t: 'boss' });
  return a;
}
function totalDone() {
  return Object.keys(S.nodes).length;
}
function currentRegion() {
  for (let i = 0; i < D.regions.length; i++) {
    const r = D.regions[i];
    if (regUnlocked(i) && !S.bosses[r.id]) return r;
  }
  return D.regions[D.regions.length - 1];
}
