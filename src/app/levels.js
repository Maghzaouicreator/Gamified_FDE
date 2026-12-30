/* levels & ranks */
const RANKS = [
  [1, 'Recruit'],
  [3, 'Cadet'],
  [5, 'Field Intern'],
  [8, 'Junior Operative'],
  [12, 'Operative'],
  [16, 'Senior Operative'],
  [20, 'Delta'],
  [25, 'Lead Delta'],
  [30, 'Principal FDE'],
  [40, 'Legendary FDE'],
];
function lvl(xp) {
  let l = 1,
    acc = 0,
    need = 100;
  while (xp >= acc + need) {
    acc += need;
    l++;
    need = 80 + 20 * l;
  }
  return { l, into: xp - acc, need };
}
const rank = l => RANKS.filter(r => l >= r[0]).pop()[1];
const COLORS = ['#FF7A6B', '#7FB2FF', '#A88BF7', '#F7A8CF', '#7FDDB0', '#FFC14D'];
const CLASSES = {
  eng: {
    n: 'Software Engineer',
    d: 'You can build. Now learn to translate.',
    perk: '+15% XP in technical regions',
    regs: ['forge', 'citadel', 'bazaar', 'core', 'labyrinth', 'arsenal', 'depths', 'skyport', 'foundry'],
    m: 1.15,
    sym: 'M8 9l-4 3 4 3M16 9l4 3-4 3',
  },
  con: {
    n: 'Consultant',
    d: 'You can talk to execs. Now learn to ship.',
    perk: '+25% XP in client & business regions',
    regs: ['origin', 'warroom', 'boardroom', 'frontier', 'vault'],
    m: 1.25,
    sym: 'M5 16l4-5 3 3 6-7',
  },
  pm: {
    n: 'Product Manager',
    d: 'You can scope. Now learn to build and deploy.',
    perk: '+20% XP in product & AI regions',
    regs: ['warroom', 'frontier', 'boardroom', 'bazaar', 'arsenal', 'core'],
    m: 1.2,
    sym: 'M12 5v14M5 12h14M8 8l8 8',
  },
};
const TIERS = {
  lab: { n: 'AI Lab FDE', d: 'Deep model fluency, agents, evals. OpenAI, Anthropic tier.' },
  ent: { n: 'Enterprise FDE', d: 'Integration, legacy systems, stakeholders at scale.' },
  start: { n: 'Startup FDE', d: 'Ship fast, wear every hat, own the customer.' },
};
const FRAMES = {
  none: { n: 'No frame', c: 'transparent', p: 0 },
  ember: { n: 'Ember', c: '#ff8a1f', p: 300 },
  circuit: { n: 'Circuit', c: '#2fd4c8', p: 500 },
  aurora: { n: 'Aurora', c: '#9b6bff', p: 800 },
  legend: { n: 'Legend', c: '#ffc83d', p: 1500 },
};
const BOSSTITLE = {
  origin: 'Field Ready',
  forge: 'Code Smith',
  citadel: 'API Warden',
  bazaar: 'Pixel Diplomat',
  core: 'Context Sorcerer',
  labyrinth: 'Agent Wrangler',
  arsenal: 'Vibe Master',
  depths: 'Data Diver',
  skyport: 'Cloud Walker',
  foundry: 'Incident Commander',
  vault: 'Vault Keeper',
  frontier: 'Legacy Tamer',
  warroom: 'Scope Slayer',
  boardroom: 'Boardroom Closer',
};

function avatar(col = S.col, cls = S.cls, frame = S.frame, sz = '') {
  col = (+col | 0) % 6;
  const f = FRAMES[frame] || FRAMES.none;
  const k = CLASSES[cls] ? cls : 'eng';
  return `<svg viewBox="-2 -2 28 30" ${sz} style="shape-rendering:crispEdges">${frame !== 'none' ? `<rect x="-1.5" y="-1.5" width="27" height="29" rx="9" fill="none" stroke="${f.c}" stroke-width="1.5"/>` : ''}<use href="#av-${col}" width="24" height="26"/><use href="#x-${k}" x="5" y="4.5" width="14" height="14"/></svg>`;
}
