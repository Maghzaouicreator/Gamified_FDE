/* core helpers */
const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s =>
  String(s ?? '').replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const ic = (n, c = 'ic') => `<svg class="${c}"><use href="#i-${n}"/></svg>`;
const pad = n => String(n).padStart(2, '0');
const dstr = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => dstr(new Date());
const dayNum = s => {
  const [y, m, d] = s.split('-').map(Number);
  return Date.UTC(y, m - 1, d) / 864e5;
};
const yesterday = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return dstr(d);
};
const weekId = () => {
  const d = new Date();
  const k = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - k);
  return dstr(d);
};
const rnd = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const hash = s => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
};
const seeded = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const fmt = n => Math.round(n).toLocaleString('en-US');
const DAY = 864e5;

let D = null,
  S = null,
  R = {},
  NODE = {};
let AI = null,
  TTS = null,
  DB = null,
  USER = null,
  ROOM = null,
  UID = null,
  DBW = true;
let COMBO = 0,
  VIEW = 'map',
  PEERS = [],
  LB = [],
  LBMODE = 'week';
const KEY = 'fde-forward-v1';
