/* capabilities */
function pushPresence() {
  if (!ROOM) return;
  ROOM.presence({
    cs: (S.cs || 'Operative').slice(0, 20),
    lvl: lvl(S.xp).l,
    col: S.col,
    cls: S.cls,
    reg: currentRegion().name,
    ev: String(S.ev || '').slice(0, 80),
    evAt: S.evAt || 0,
  }).catch(() => {});
}
const seenEv = {};
async function caps() {
  const use = n => {
    try {
      return window.claude?.use
        ? Promise.resolve(window.claude.use(n)).catch(() => null)
        : Promise.resolve(null);
    } catch {
      return Promise.resolve(null);
    }
  };
  use('sample').then(a => {
    AI = a || null;
    if (AI) renderAll();
  });
  use('tts').then(t => {
    TTS = t || null;
  });
  const [u, db, room] = await Promise.all([use('user'), use('db'), use('room')]);
  USER = u || null;
  if (USER) {
    try {
      UID = await USER.id();
    } catch {
      UID = null;
    }
    try {
      const c = await USER.can('data.write');
      if (c === false) DBW = false;
    } catch {}
  }
  if (db && UID) {
    DB = db;
    try {
      const snap = await DB.doc('data/users/' + UID + '/save').get();
      if (snap.exists) {
        const d = snap.data();
        if (d && +d.xp > S.xp) {
          const rs = merge(JSON.parse(d.s));
          S = rs;
          try {
            localStorage.setItem(KEY, JSON.stringify(S));
          } catch {}
          toast('Progress synced from your other device.', 'check', 'var(--ok)');
          if (!S.onb) onboard();
          renderAll();
        }
      }
    } catch {}
    try {
      DB.collection('players')
        .orderBy('xp', 'desc')
        .limit(200)
        .onSnapshot(
          s => {
            LB = s.docs.filter(d => d.exists).map(d => ({ id: d.id, ...d.data() }));
            renderSide();
            if (VIEW === 'league') renderLeague();
          },
          () => {},
        );
    } catch {}
    pushLB();
  } else if (db) {
    DB = db;
  }
  if (room) {
    ROOM = room;
    try {
      ROOM.onPeers(
        ch => {
          PEERS = [...ch.peers];
          for (const p of ch.updated.concat(ch.joined)) {
            if (p.isMe || p.kind !== 'viewer') continue;
            const pr = p.presence || {};
            const k = p.peer;
            if (pr.evAt && seenEv[k] !== pr.evAt) {
              if (seenEv[k] !== undefined && Date.now() - pr.evAt < 60000)
                toast(
                  `<b>${esc(String(pr.cs || 'Operative').slice(0, 20))}</b> ${esc(String(pr.ev || '').slice(0, 80))}`,
                  'spark',
                  'var(--gem)',
                );
              seenEv[k] = pr.evAt;
            }
          }
          renderSide();
        },
        () => {
          ROOM = null;
          renderSide();
        },
      );
      pushPresence();
    } catch {
      ROOM = null;
    }
  }
  renderSide();
}
