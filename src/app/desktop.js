/* desktop app */
let DESK = null,
  INAPP = false,
  PERM = {},
  trayKey = '',
  badgeKey = '',
  shortcutOn = false;
function planePath(x, k, ox, oy) {
  x.beginPath();
  x.moveTo(ox + 4 * k, oy + 20 * k);
  x.lineTo(ox + 36 * k, oy + 4 * k);
  x.lineTo(ox + 26 * k, oy + 36 * k);
  x.lineTo(ox + 20 * k, oy + 24 * k);
  x.closePath();
}
function drawIcon() {
  return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAAEACAYAAABccqhmAAAFOklEQVR42u3dQWqVSRSA0VtFxk4FIShuwlEgGbmMKFmXqMtwFMFRNiFKwAW4gecKJJWkXr2quueMm+6OTX3//V9u1yuxkdv7wyHgyK7OS9nlZykOOuQNQ3HoIW8MikMPeWNQHHrIG4Pi4EPeEBQHH/KGoDj4kDcExcGHvCGoDj9E2g/Bi4MPeaeB6vBD3mmgOvyQNwLFwYe8rwTV4Ye800B1+CFvBKrDD3kjUB1+yBuB6vBD3ghUhx/yRqA6/JA3AtXhh7wRqP7oIK/q6Q95p4Dq8EPeCFSHH/JGwGcA4DMAT3/IOAVUhx/yRsArAHgF8PSHjFOACQASK7s9/S//XDT9dd9f/fBfn8h+nZgJAHwG4N0fMn4WYAIAE4CnP2ScAkwAYAIA0gfA+A+5XgNMAGACAFIHwPgP+V4DTABgAgDSBsD4DzlfA0wA4BUAyOjMHwH83/XN3YN/zddP70wAgAAAKwXAbwAg0v4m4GyVO/xm/+e6YxCvAIAAAAIACAAQFoEgplrgafH728NLPq/fr7ssZAIArwCAAAACAIQPAUfovUHn24HBBAAIACAAgEUgIs2ST8sCDyYAEABAAAABAAQAEABAAAABAMIiEMTUt/T8/Pvw3+fti+hy28/HD29MAIAAAAIACAAgAIAAAOHXgLHSHYNgAgBMAIQFnjjuAk+LXks+vVxevDQBAAIACAAgAIAAAAIACAAgAEBYBCKyLPC0aLmBZ+SNQCYAQAAAAQAEABAAQAAAAQAEAAiLQMSJl3xmu4FntiWf3b/2ywQACAAgAIAAAAIACAAIACAAQFgEInzNVvRfqunF136ZAAABAAQAEABAAAABAAQAEAAgLAJFoq/Zmm3JZ7avGNv9th8TACAAgAAAAgAIACAAIACAAABhESgs8MTsN/DsuuTT6+cKt/2YAAABAAQAEABAAAABAAEABAAIi0Cx05LPijfwRFjycduPCQAQAEAAAAEABAAQAEAAAAEAYo9FoMxLPr0WeGLTm3zCbT8mAEAAAAEABAAQAEAAAAEABACIZRaBWm50GXnjzcgln5af/fOXX1su+bjtxwQACAAgAIAAAAIACAAgAIAAALHXItDIG11G3sDTssTS8rO3LALFwCWfkctCbvsxAQACAAgAIACAAAACAAgAIABArLMIFJsuhMz279xrOafl7+O2HxMAIACAAAACAAgAIACAAAACAIRFoEi0nHN9c9fla79G3nTU62vI3PZjAgAEABAAQAAAAQAEABAAQACAsAhEHOWryiLc9mMCAAQAEABAAAABAAQAEABAAICwCESc6LaflsWbkTfwuO3HBAAIACAAwGkDcHVeij8GyOfqvBQTAHgFAAQAEAAgLAIRJ7mBx5IPQycAvwmASPcbAK8AYAIA0gfAawDkGv9NAGACAATAawCkGv9NABAWgRio18KMxRuO8hmA1wDIMf57BQATQFspgL2e/iYAMAE8rhjAHk9/EwCYAJ5WDmDtp78JAJJresLf3h8O/qhgr6d/8wTgVQD2O/xeASB8CBimAMj39H/0BCACsM/hf9IrgAjAHoffZwDgM4AxpQHmevo/awIQAVj78D/7FUAEYN3D3+UzABGANQ9/tw8BRQDWO/xdfwsgArDW4e/+a0ARgHUO/1H2AEQA1jj8EY3/O/BT+d+IYe6Hal31Xxwc/gW+HFQEYN6zM/RweiWAuR6addcfDBz+ySYA0wDM9XA8+RNZCHDwY+5bgYUA9nwdnu6dXAhw8BMHQAxw6AVADHDoBUAMcOgFQBhw0I/iH2u9umkntfXsAAAAAElFTkSuQmCC';
}
function trayIcon() {
  return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACQAAAAkCAYAAADhAJiYAAAAe0lEQVR42u2XSwrAMAhEtfT+V55uusmmBiuiZh5kE/LjMfmJENIXvGXhqrbKO9mIyVGG4OlUzpAmmFGjfn6GYNjHcRnC5pjwzNkyQ8jcsa0y5DWDPwZbZCjazPy7DEZbRO6+lueQZi6onKHwX8NHvfBNHZG5URkihOzwAADVFTMepQBEAAAAAElFTkSuQmCC';
}
const show = () => DESK && DESK.window.show().catch(() => {});
function continueMission() {
  go('map');
  setTimeout(() => {
    const c = $('.nd.cur');
    if (c) {
      c.scrollIntoView({ block: 'center' });
      c.click();
    }
  }, 350);
}
async function deskInit() {
  try {
    DESK = await (window.claude?.use ? window.claude.use('desktop') : null);
  } catch {
    DESK = null;
  }
  if (!DESK) {
    renderDeskBox();
    return;
  }
  INAPP = !!(DESK.window && DESK.tray && DESK.permissions);
  if (!INAPP) {
    renderDeskBox();
    return;
  }
  document.documentElement.classList.add('desk');
  let plat = '';
  try {
    plat = await DESK.os.platform();
  } catch {}
  if (plat === 'darwin') document.documentElement.classList.add('mac');
  DESK.app.dock.setIcon(drawIcon()).catch(() => {});
  if (plat === 'darwin') {
    try {
      const o = await DESK.window.getOptions();
      if (o.applied.titleBarStyle !== 'hiddenInset' || o.applied.minWidth !== 380)
        await DESK.window.setOptions({ titleBarStyle: 'hiddenInset', minWidth: 380, minHeight: 560 });
    } catch {}
  }
  const nav = [
    ['Map', 'map', '1'],
    ['Dojo', 'dojo', '7'],
    ['Arena', 'arena', '2'],
    ['Quests', 'quests', '3'],
    ['League', 'league', '4'],
    ['Shop', 'shop', '5'],
    ['Operative file', 'profile', '6'],
  ];
  DESK.Menu.setApplicationMenu([
    {
      label: 'Campaign',
      submenu: [
        { label: 'Continue mission', accelerator: 'CmdOrCtrl+Enter', click: continueMission },
        { label: 'Lightning Round', accelerator: 'CmdOrCtrl+L', click: () => lightning() },
        {
          label: 'Ask Sensei',
          accelerator: 'CmdOrCtrl+K',
          click: () =>
            AI ? sensei(null, null) : toast('Sensei needs Claude, which is off in this window.', 'brain'),
        },
        { type: 'separator' },
        ...nav.map(([l, v, k]) => ({ label: l, accelerator: 'CmdOrCtrl+' + k, click: () => go(v) })),
        { type: 'separator' },
        {
          label: 'Toggle sound',
          accelerator: 'CmdOrCtrl+M',
          click: () => {
            S.sound = !S.sound;
            save();
            renderHUD();
          },
        },
      ],
    },
    { role: 'editMenu' },
  ]).catch(() => {});
  try {
    PERM = await DESK.permissions.state();
  } catch {
    PERM = {};
  }
  perks();
  renderDeskBox();
  setInterval(nudge, 60000);
  setTimeout(nudge, 4000);
}
async function perks() {
  if (!INAPP) return;
  if (PERM['shortcuts'] === 'granted' && !shortcutOn) {
    try {
      shortcutOn = await DESK.globalShortcut.register('Alt+Shift+F', () => {
        show();
        continueMission();
      });
    } catch {}
  }
  trayKey = '';
  badgeKey = '';
  deskSync();
}
function deskSync() {
  if (!INAPP || !S) return;
  const t = S.days[today()] || 0,
    left = Math.max(0, S.goal - t),
    L = lvl(S.xp).l;
  const bk = left ? left + ' XP' : '';
  if (bk !== badgeKey) {
    badgeKey = bk;
    DESK.app.dock.setBadge(bk).catch(() => {});
  }
  if (PERM['menu-bar'] !== 'granted') return;
  const title = `${S.streak}d · L${L}`;
  const k = title + '|' + left + '|' + S.gems;
  if (k === trayKey) return;
  trayKey = k;
  DESK.tray
    .set({
      icon: trayIcon(),
      title,
      toolTip: left
        ? `${left} XP to today's goal. Keep the ${S.streak}-day streak alive.`
        : `Daily goal done. ${S.streak}-day streak.`,
      menu: [
        { label: `${S.streak}-day streak · ${Math.min(t, S.goal)}/${S.goal} XP today`, enabled: false },
        { label: `Level ${L} ${rank(L)} · ${fmt(S.gems)} gems`, enabled: false },
        { type: 'separator' },
        {
          label: 'Continue mission',
          click: () => {
            show();
            continueMission();
          },
        },
        {
          label: 'Lightning Round',
          click: () => {
            show();
            lightning();
          },
        },
        {
          label: 'Daily quests',
          click: () => {
            show();
            go('quests');
          },
        },
        {
          label: 'League',
          click: () => {
            show();
            go('league');
          },
        },
        { type: 'separator' },
        { label: 'Open FORWARD', click: show },
      ],
    })
    .catch(() => {});
}
function nudge() {
  if (!INAPP || !S || !S.onb || PERM['notifications'] !== 'granted') return;
  const d = today(),
    h = new Date().getHours();
  if (!S.notif || S.notif.date !== d) S.notif = { date: d, sent: [] };
  const sent = S.notif.sent,
    t = S.days[d] || 0,
    left = S.goal - t;
  const send = (id, body) => {
    if (sent.includes(id)) return;
    sent.push(id);
    save();
    DESK.notification.show({ body }).catch(() => {});
  };
  if (h >= 9 && h < 19 && S.spin !== d)
    send('am', 'Fresh daily quests and a free spin are waiting in FORWARD.');
  else if (h >= 19 && h < 22 && left > 0)
    send(
      'pm',
      S.streak
        ? `Your ${S.streak}-day streak ends at midnight. ${left} XP to go: one mission does it.`
        : `${left} XP to hit today's goal and start a streak. One mission does it.`,
    );
  else if (h >= 22 && left > 0 && S.streak > 0)
    send(
      'late',
      `Last call: ${left} XP saves your ${S.streak}-day streak. A 60-second Lightning Round gets you close.`,
    );
}
async function renderDeskBox() {
  const box = $('#deskBox');
  if (!box || !S) return;
  if (!DESK) {
    box.innerHTML = '';
    return;
  }
  const img = `<img alt="" src="${drawIcon()}">`;
  if (INAPP) {
    const need = ['notifications', 'menu-bar', 'shortcuts'].filter(k => PERM[k] === 'prompt'),
      denied = ['notifications', 'menu-bar', 'shortcuts'].filter(k => PERM[k] === 'denied');
    if (!need.length && !denied.length) {
      box.innerHTML = '';
      return;
    }
    box.innerHTML = `<div class="dapp">${img}<div class="grow"><b class="dsp" style="font-size:22px">${need.length ? 'Switch on your desktop perks' : 'Some desktop perks are off'}</b><p>Streak reminders before midnight, a streak counter in your menu bar, and Alt+Shift+F to jump into your next mission from anywhere.</p></div><button class="btn g" id="dperk">${need.length ? 'Turn them on' : 'Manage'}</button></div>`;
    $('#dperk').onclick = async () => {
      try {
        PERM = need.length
          ? await DESK.permissions.request(need)
          : (await DESK.permissions.manage(), await DESK.permissions.state());
      } catch {}
      perks();
      renderDeskBox();
      if (PERM['notifications'] === 'granted')
        DESK.notification
          .show({ body: 'Reminders on. FORWARD will nudge you before your streak runs out.' })
          .catch(() => {});
    };
    return;
  }
  let st = 'unavailable';
  try {
    st = await DESK.install.state();
  } catch {}
  if (st === 'available' || (st === 'installed' && DESK.install.open)) {
    box.innerHTML = `<div class="dapp">${img}<div class="grow"><b class="dsp" style="font-size:22px">${st === 'installed' ? 'FORWARD is on your desktop' : 'Get FORWARD as a desktop app'}</b><p>Its own window and icon, streak reminders, a menu bar streak counter and a global shortcut. Your progress comes with you.</p></div><button class="btn g" id="dinst">${st === 'installed' ? 'Open app' : 'Install app'}</button></div>`;
    $('#dinst').onclick = async () => {
      let r = '';
      try {
        r = await (st === 'installed' ? DESK.install.open() : DESK.install.request());
      } catch {}
      if (r === 'installed') {
        toast('Installing FORWARD. Open it from your apps when it is ready.', 'check', 'var(--ok)');
        syncOut();
      }
      renderDeskBox();
    };
  } else box.innerHTML = '';
}
