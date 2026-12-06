CSS = []
CSS.append('''/* VOICE everyday, calm and playful: a learning game that feels premium
   IDEA a white page with pixel-art objects; soft pills frame the game, the world is pixel art
   PICTURE the mission path of pixel badges with pixel trees beside it
   COLOUR white ground, ink text, coral current, mint check, gold done; pastel pixel art
   TYPE Instrument Serif titles + Inter
   LAYOUT pill HUD on top, path centre, quests and live squad right; phone: path full width, pill tab bar */
:root{color-scheme:light dark;--bg:light-dark(#FFFFFF,#121212);--panel:light-dark(#FFFFFF,#1C1C1C);--panel2:light-dark(#F7F7F5,#242424);--ink:light-dark(#1A1A1A,#F2F2F2);--mute:light-dark(#7A7A7A,#A3A3A3);--line:light-dark(#EFEFEF,#2E2E2E);--coral:#FF5A47;--gold:#FFC93C;--gem:#E0509A;--flame:#FF8A3D;--ok:#2BB673;--okdk:#1E8A55;--bad:#FF5A47;--lock:light-dark(#EFEFF4,#2E2E36);--pill:0 0 0 1px light-dark(rgba(0,0,0,.06),rgba(255,255,255,.08)),0 8px 22px light-dark(rgba(0,0,0,.07),rgba(0,0,0,.4));--serif:"Instrument Serif",Georgia,serif}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
html,body{height:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:500 16px/1.5 Inter,system-ui,sans-serif;overflow-x:clip;-webkit-tap-highlight-color:transparent}
h1,h2,h3,.dsp{font-family:var(--serif);font-weight:400;letter-spacing:0;line-height:1.05;margin:0}
button{font:inherit;color:inherit;cursor:pointer;border:0;background:none}
a{color:inherit}
button:focus-visible,a:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid #7FB2FF;outline-offset:2px}
.ic{width:1em;height:1em;flex:none;vertical-align:-.15em;shape-rendering:crispEdges}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}''')
CSS.append('''.hud{position:sticky;top:0;z-index:30;background:color-mix(in srgb,var(--bg) 88%,transparent);backdrop-filter:blur(14px);padding:10px max(2vw,12px);display:flex;align-items:center;gap:10px}
.logo{display:flex;align-items:center;gap:8px;font:700 20px Inter;letter-spacing:-.02em;white-space:nowrap}
.logo svg{width:34px;height:34px;padding:4px;border-radius:11px;background:#EAF7FD}
.lvb{position:relative;width:44px;height:44px;flex:none}
.lvb svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}
.lvb b{position:absolute;inset:0;display:grid;place-items:center;font:700 16px Inter;color:var(--ink)}
.xpw{flex:1 1 180px;max-width:340px}
.xpw small{display:flex;justify-content:space-between;font-size:13px;color:var(--mute);font-weight:600}
.bar{height:12px;border-radius:99px;background:var(--panel2);overflow:hidden;position:relative}
.bar i{display:block;height:100%;border-radius:99px;background:var(--gold);box-shadow:inset 0 3px 0 #FFE18A;transition:width .6s cubic-bezier(.2,1.4,.4,1)}
.chips{display:flex;gap:6px;margin-left:auto;align-items:center}
.chip{display:flex;align-items:center;gap:5px;padding:6px 12px 6px 7px;border-radius:99px;background:var(--panel);box-shadow:var(--pill);font:700 15px Inter;white-space:nowrap;min-height:40px}
.chip.off{filter:grayscale(1);opacity:.55}
.chip .ic{width:24px;height:24px}
.ring{width:24px;height:24px}
.combo{position:fixed;top:70px;left:50%;transform:translate(-50%,-20px);z-index:40;background:var(--ink);color:var(--bg);font:700 16px Inter;padding:8px 16px;border-radius:99px;opacity:0;pointer-events:none;transition:.25s;box-shadow:0 4px 0 #000}
.combo.on{opacity:1;transform:translate(-50%,0)}
.boostb{background:var(--gem);color:#fff;font-size:13px;padding:5px 10px;border-radius:99px;font-weight:700;white-space:nowrap}
@media(max-width:760px){.logo span,.chip.gl,.xpw small span:first-child{display:none}.hud{gap:6px}.chip{padding:5px 10px 5px 6px;font-size:14px}}
@media(max-width:430px){.xpw{display:none}}''')
CSS.append('''.wrap{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:24px;max-width:1240px;margin:0 auto;padding:10px max(2vw,12px) 110px}
.nav{display:flex;gap:4px;flex-wrap:wrap;grid-column:1/-1;align-self:start;justify-self:start;padding:5px;border-radius:99px;background:var(--panel);box-shadow:var(--pill)}
.nav button{display:flex;align-items:center;gap:7px;padding:9px 16px;border-radius:99px;color:var(--mute);font:600 15px Inter;min-height:42px}
.nav button[aria-current=true]{background:var(--ink);color:var(--bg)}
.nav .ic{width:18px;height:18px}
.side{display:flex;flex-direction:column;gap:16px}
.card{background:var(--panel);border-radius:26px;padding:18px;box-shadow:var(--pill)}
.card h3{font-size:26px;display:flex;align-items:center;gap:10px;margin-bottom:10px}
.card h3 .ic{width:24px;height:24px}
.view{display:none}.view.on{display:block}
@media(max-width:960px){.wrap{grid-template-columns:minmax(0,1fr)}.side{display:none}.nav{position:fixed;bottom:calc(14px + env(safe-area-inset-bottom,0px));left:14px;right:14px;z-index:30;justify-content:space-around;flex-wrap:nowrap;gap:2px;justify-self:stretch}.nav button{flex-direction:column;gap:2px;padding:7px 2px;font-size:11px;flex:1;min-width:0;border-radius:20px}.nav .ic{width:20px;height:20px}}
@media(min-width:961px){.nav .mob{display:none}}''')
CSS.append('''.map{max-width:620px;margin:0 auto}
.reg{margin-bottom:22px}
.rb{position:relative;border-radius:26px;padding:16px 18px;background:var(--panel);box-shadow:var(--pill);display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:2px 14px;align-items:center}
.rb .rn{grid-row:span 2;width:54px;height:54px;border-radius:18px;display:grid;place-items:center;font:700 18px Inter;background:color-mix(in srgb,var(--rc) 18%,var(--panel));color:color-mix(in srgb,var(--rc) 70%,var(--ink))}
.rb.lk{opacity:.6}
.rb small{font-weight:600;color:var(--mute);font-size:13px}
.rb h2{font-size:clamp(28px,4.5vw,36px)}
.rb p{margin:0;font-size:14px;color:var(--mute)}
.rb .rp{grid-column:1/-1;display:flex;align-items:center;gap:10px;margin-top:10px;font-size:13px;font-weight:600;color:var(--mute)}
.rb .rp .bar{flex:1;height:8px}
.rb .rp .bar i{background:color-mix(in srgb,var(--rc) 75%,#000 0%);box-shadow:none}
.rb .rb-act{grid-row:span 2}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:13px 22px;min-height:48px;border-radius:99px;font:600 16px Inter;background:var(--ink);color:var(--bg);box-shadow:0 4px 0 #000;transition:transform .08s,box-shadow .08s;text-decoration:none}
.btn:active{transform:translateY(4px);box-shadow:0 0 0 #000}
.btn.g,.btn.k{background:var(--ok);color:#fff;box-shadow:0 4px 0 var(--okdk)}
.btn.b{background:#3B82F6;color:#fff;box-shadow:0 4px 0 #2563C9}
.btn.p{background:var(--gem);color:#fff;box-shadow:0 4px 0 #A8326C}
.btn.w{background:var(--panel);color:var(--ink);box-shadow:var(--pill)}
.btn.w:active{transform:translateY(2px)}
.btn[disabled]{background:var(--panel2);color:#B8B8B8;box-shadow:0 4px 0 var(--line);cursor:not-allowed}
.btn.sm{font-size:14px;padding:8px 14px;min-height:40px}
.btn .ic{width:18px;height:18px}
.path{position:relative;margin-top:10px}
.path svg.ln{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
.nd{position:absolute;width:72px;height:78px;margin:-39px 0 0 -36px;display:grid;place-items:start center;transition:transform .12s}
.nd .ndb{position:absolute;left:0;top:0;width:72px;height:78px}
.nd .ndg{position:relative;width:72px;height:72px;display:grid;place-items:center;color:#fff}
.nd .ndg .ic{width:30px;height:30px}
.nd:hover{transform:translateY(-3px)}
.nd:active{transform:translateY(3px)}
.nd.done .ndg{color:#B4430A}
.nd.lock .ndg{color:#A8A8BC}
.nd.boss,.nd.boss .ndb{width:90px;height:98px}
.nd.boss{margin:-49px 0 0 -45px}
.nd.boss .ndg{width:90px;height:90px}
.nd.boss .ndg .ic{width:50px;height:50px}
.nd.boss.lock{filter:grayscale(1);opacity:.6}
.nd.chest .ndg .ic{width:60px;height:60px}
.nd.chest.lock{filter:grayscale(1);opacity:.45}
.nd.chest.got{opacity:.3}
.nd.chest.ready{animation:wob 1.3s infinite}
.nd.proj .ndg{width:62px;height:62px;margin-top:5px;border-radius:20px;background:var(--panel);box-shadow:var(--pill);color:var(--ink)}
.nd.proj.done .ndg{background:#FFF4C2;color:#B4430A}
.nd.proj.lock .ndg{color:#B8B8B8}
.nd.cur .ndb{animation:hop 1.6s infinite}
.nd .crw{position:absolute;top:66px;left:50%;transform:translateX(-50%);display:flex;gap:1px;background:var(--panel);border-radius:99px;padding:2px 6px;box-shadow:var(--pill)}
.nd .crw .ic{width:13px;height:13px}
.nd .crk{position:absolute;left:4px;top:4px;color:#8A4B1E}
.nd .crk .ic{width:20px;height:20px}
.nd .lbl{position:absolute;top:28px;width:max-content;max-width:150px;font-size:13px;font-weight:600;color:var(--ink);line-height:1.2;pointer-events:none}
.nd.l .lbl{right:calc(100% + 10px);text-align:right}
.nd.r .lbl{left:calc(100% + 10px);text-align:left}
.bub{position:absolute;bottom:calc(100% + 6px);left:50%;transform:translateX(-50%);background:var(--panel);color:var(--coral);font:700 13px Inter;padding:6px 14px;border-radius:99px;white-space:nowrap;box-shadow:var(--pill);animation:bob 1s infinite alternate}
@keyframes hop{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes bob{to{transform:translate(-50%,-5px)}}
@keyframes wob{0%,100%{transform:rotate(0)}10%{transform:rotate(-9deg)}20%{transform:rotate(8deg)}30%{transform:rotate(-5deg)}40%{transform:rotate(0)}}
.mapintro{display:flex;gap:14px;align-items:center;background:var(--panel);border-radius:26px;padding:14px 18px;margin-bottom:18px;box-shadow:var(--pill)}
.mapintro .big{font:400 clamp(36px,6vw,48px) var(--serif);line-height:1}
.mapintro p{margin:0;font-size:14px;color:var(--mute)}
.mapintro .grow{flex:1}
.deco{position:absolute;width:52px;height:52px;pointer-events:none}''')
CSS.append('''.pg h2{font-size:clamp(40px,6vw,56px);margin:10px 0 4px}
.pg>p{color:var(--mute);margin:0 0 18px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:14px}
.mode{position:relative;overflow:hidden;border-radius:26px;padding:20px;background:var(--panel);box-shadow:var(--pill);display:flex;flex-direction:column;gap:8px;min-height:210px}
.mode .ic.big{width:56px;height:56px;padding:10px;border-radius:18px;background:color-mix(in srgb,var(--mc) 16%,var(--panel));color:var(--mc);position:absolute;right:16px;top:16px;box-sizing:content-box;width:36px;height:36px}
.mode h3{font-size:30px;padding-right:72px}
.mode p{margin:0;font-size:15px;color:var(--mute);flex:1}
.mode .tag{align-self:flex-start;background:var(--panel2);border-radius:99px;padding:3px 10px;font-size:12px;font-weight:600;color:var(--mute)}
.mode .btn{align-self:flex-start}
.row{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--line)}
.row:last-child{border:0}
.row .grow{flex:1}
.q{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}
.q:last-of-type{border:0}
.q .qi{width:42px;height:42px;border-radius:14px;display:grid;place-items:center;background:var(--panel2);color:var(--ink);grid-row:span 2}
.q .qi .ic{width:24px;height:24px}
.q b{font-weight:600;font-size:15px}
.q .bar{height:8px}
.q .bar i{background:var(--flame);box-shadow:none}
.q.dn .bar i{background:var(--ok)}
.q small{display:flex;justify-content:space-between;font-size:13px;color:var(--mute)}
.lbrow{display:grid;grid-template-columns:30px 40px minmax(0,1fr) auto;gap:10px;align-items:center;padding:8px 10px;border-radius:18px}
.lbrow.me{background:#FFF7DC}
.lbrow .pos{font:400 22px var(--serif);text-align:center;color:var(--mute)}
.lbrow b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600}
.lbrow small{color:var(--mute);font-size:12px}
.lbrow .sc{font:700 15px Inter;white-space:nowrap}
.tabs{display:inline-flex;gap:4px;padding:4px;border-radius:99px;background:var(--panel2);margin-bottom:12px}
.tabs button{padding:8px 14px;border-radius:99px;font-weight:600;font-size:14px;min-height:38px;color:var(--mute)}
.tabs button[aria-pressed=true]{background:var(--panel);color:var(--ink);box-shadow:var(--pill)}
.shop .it{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px}
.shop .it .ic.big{width:56px;height:56px}
.shop .it h4{margin:0;font:400 24px var(--serif)}
.shop .it p{margin:0;font-size:14px;color:var(--mute);flex:1}
.prof{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px}
@media(max-width:700px){.prof{grid-template-columns:minmax(0,1fr)}}
.opc{background:var(--panel);border-radius:28px;padding:22px;display:flex;gap:18px;align-items:center;box-shadow:var(--pill);grid-column:1/-1;flex-wrap:wrap}
.opc .av{width:104px;height:104px;flex:none}
.opc h2{font-size:clamp(36px,6vw,52px);margin:0}
.opc .tt{background:#FFF4C2;color:#8A4B1E;border-radius:99px;padding:3px 12px;font-size:13px;font-weight:600;display:inline-block;margin:6px 0}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:10px}
.st{background:var(--panel2);border-radius:18px;padding:12px 14px}
.st b{display:block;font:400 30px var(--serif);line-height:1.1}
.st small{color:var(--mute);font-size:13px}
.badges{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:12px}
.bdg{display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px;font-size:12px;line-height:1.2}
.bdg .hx{width:60px;height:60px;display:grid;place-items:center;border-radius:20px;background:color-mix(in srgb,var(--bc) 18%,var(--panel));color:var(--bc)}
.bdg .hx .ic{width:28px;height:28px}
.bdg b{font-weight:600}
.bdg.off .hx{background:var(--panel2);color:#C4C4C4;filter:grayscale(1)}
.bdg.off{color:var(--mute)}
.heat{display:grid;grid-template-rows:repeat(7,14px);grid-auto-flow:column;grid-auto-columns:14px;gap:4px;overflow-x:auto;justify-content:start}
.heat i{width:14px;height:14px;border-radius:4px;background:var(--panel2)}
.fig{position:relative;min-height:300px}.fig>svg{position:absolute;inset:0;width:100%;height:100%}
.fig svg text{paint-order:stroke;stroke:var(--panel);stroke-width:4px;font-size:12px;font-weight:600;fill:var(--ink)}
.live{display:flex;flex-wrap:wrap;gap:6px}
.live .pp{display:flex;align-items:center;gap:6px;background:var(--panel2);padding:4px 10px 4px 4px;border-radius:99px;font-size:13px}
.live .pp svg{width:26px;height:28px}
.dot{width:10px;height:10px;border-radius:50%;background:var(--ok);display:inline-block;box-shadow:0 0 0 0 var(--ok);animation:ping 1.6s infinite}
@keyframes ping{70%{box-shadow:0 0 0 8px transparent}}''')
CSS.append('''.layer{position:fixed;inset:0;z-index:60;background:color-mix(in srgb,var(--bg) 70%,transparent);backdrop-filter:blur(10px);display:grid;place-items:center;padding:12px;animation:fade .2s;overflow-y:auto}
.layer>.pn{width:min(660px,100%);max-height:calc(100% - 8px);overflow-y:auto;background:var(--panel);border-radius:32px;padding:24px;position:relative;animation:pop .35s cubic-bezier(.2,1.4,.4,1);box-shadow:0 0 0 1px rgba(0,0,0,.05),0 30px 70px rgba(0,0,0,.16)}
.layer.wide>.pn{width:min(860px,100%)}
.layer.full>.pn{width:min(760px,100%);min-height:min(520px,100%)}
.layer.cel{background:color-mix(in srgb,var(--bg) 96%,transparent)}
.layer.cel>.pn{text-align:center;background:none;box-shadow:none;overflow:visible}
.xbtn{position:absolute;top:14px;right:14px;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;color:var(--mute);z-index:2;background:var(--panel);box-shadow:var(--pill)}
.xbtn .ic{width:16px;height:16px}
@keyframes fade{from{opacity:0}}
@keyframes pop{from{transform:scale(.92) translateY(10px);opacity:0}}
@media(max-width:600px){.layer{padding:0;place-items:end stretch}.layer>.pn{border-radius:30px 30px 0 0;max-height:96%;padding:20px 16px 28px}.layer.cel{place-items:center}.layer.cel>.pn{border-radius:0}}
.mh{border-radius:24px;padding:18px 20px;background:color-mix(in srgb,var(--rc) 14%,var(--panel));margin:-6px -6px 16px}
.mh small{font-weight:600;color:var(--mute);font-size:13px}
.mh h2{font-size:clamp(34px,6vw,46px);margin-top:4px;padding-right:44px}
.steps{display:flex;gap:6px;margin-top:12px;flex-wrap:wrap}
.steps span{background:var(--panel);border-radius:99px;padding:4px 12px;font-size:12px;font-weight:600;color:var(--mute)}
.steps span.on{background:var(--ink);color:var(--bg)}
.steps span.dn{color:var(--ok)}
.desc{font-size:17px;font-weight:400;line-height:1.65}
.res{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:20px;background:var(--panel);box-shadow:var(--pill);margin-bottom:10px;text-decoration:none}
.res:hover{transform:translateY(-1px)}
.res .ri{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;flex:none;background:color-mix(in srgb,var(--rcol) 16%,var(--panel));color:var(--rcol)}
.res .ri .ic{width:22px;height:22px}
.res .grow{flex:1}
.res b{font-weight:600}
.res small{display:block;color:var(--mute);font-size:13px}
.res .xp{font:700 14px Inter;color:#B98A00;white-space:nowrap}
.res.got .xp{color:var(--ok)}
.res.leg{background:#FFFBEB}
.foot{display:flex;gap:10px;justify-content:space-between;align-items:center;margin-top:18px;flex-wrap:wrap}
.qtop{display:flex;align-items:center;gap:12px;margin-bottom:14px}
.qtop .bar{flex:1;height:14px}
.qtop .bar i{background:var(--ok);box-shadow:inset 0 4px 0 #6FD6A0}
.hearts{display:flex;gap:2px;font:700 15px Inter;align-items:center}
.hearts .ic{width:22px;height:22px}
.hearts .ic.e{filter:grayscale(1);opacity:.3}
.qq{font:400 clamp(30px,4.6vw,38px) var(--serif);line-height:1.1;margin:6px 0 18px}
.opts{display:grid;gap:10px}
.opt{display:flex;align-items:center;gap:12px;text-align:left;padding:15px 18px;border-radius:99px;border:1.5px solid var(--line);background:var(--panel);font-weight:500;font-size:16px;box-shadow:0 6px 16px rgba(0,0,0,.05);min-height:54px}
.opt:hover{border-color:#CFCFCF}
.opt kbd{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:var(--panel2);font:600 12px Inter;flex:none;color:var(--mute)}
.opt.ok{border-color:var(--ok);background:#EEF9F3;color:#16683F}
.opt.no{border-color:var(--bad);background:#FFF1EE;color:#A12B1F;animation:shake .35s}
@keyframes shake{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
.fb{margin-top:14px;padding:18px;border-radius:26px;display:grid;gap:10px;animation:rise .3s cubic-bezier(.2,1.2,.4,1)}
@keyframes rise{from{transform:translateY(24px);opacity:0}}
.fb.ok{background:#EEF9F3;color:#16683F}
.fb.no{background:#FFF1EE;color:#A12B1F}
.fb b{font:400 32px var(--serif)}
.chat{display:flex;flex-direction:column;gap:10px;max-height:46vh;overflow-y:auto;padding:4px}
.msg{padding:12px 16px;border-radius:22px;max-width:88%;white-space:pre-wrap;font-size:15px}
.msg.me{align-self:flex-end;background:var(--ink);color:var(--bg);border-bottom-right-radius:6px}
.msg.ai{align-self:flex-start;background:var(--panel2);border-bottom-left-radius:6px}
.msg.sys{align-self:center;background:none;color:var(--mute);font-size:13px;text-align:center}
.cin{display:flex;gap:8px;margin-top:10px;align-items:flex-end}
textarea,input[type=text]{width:100%;font:500 16px Inter;padding:13px 16px;border-radius:22px;border:1.5px solid var(--line);background:var(--panel2);color:var(--ink);resize:vertical}
.chips2{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
.chips2 button{background:var(--panel);box-shadow:var(--pill);border-radius:99px;padding:7px 14px;font-size:13px;font-weight:600;min-height:36px;display:inline-flex;align-items:center;gap:6px}
.big-num{font:400 clamp(64px,13vw,104px) var(--serif);line-height:1;color:var(--ink)}
.cel h2{font-size:clamp(44px,8vw,64px)}
.cel p{font-size:17px;color:var(--mute)}
.tally{display:grid;gap:6px;max-width:360px;margin:16px auto;text-align:left}
.tally div{display:flex;justify-content:space-between;background:var(--panel);box-shadow:var(--pill);padding:10px 16px;border-radius:99px;animation:pop .4s backwards;font-size:14px}
.burst{width:210px;height:210px;margin:0 auto;position:relative;display:grid;place-items:center}
.burst::before{content:"";position:absolute;inset:-30px;background:repeating-conic-gradient(from 0deg,#FFF4C2 0 10deg,transparent 10deg 20deg);border-radius:50%;animation:spin 14s linear infinite;opacity:.8}
@keyframes spin{to{transform:rotate(1turn)}}
.burst>*{position:relative}
.crate{width:160px;height:160px;cursor:pointer;shape-rendering:crispEdges}
.crate.shk{animation:wob .5s infinite}
.rar{font:600 14px Inter;padding:5px 14px;border-radius:99px;display:inline-block}
.bossfx{display:grid;grid-template-columns:auto minmax(0,1fr);gap:14px;align-items:center;margin-bottom:12px}
.bossfx svg{width:84px;height:91px}
.hp{display:grid;gap:6px}
.hp label{display:flex;justify-content:space-between;font-size:13px;font-weight:600}
.hp .bar{height:12px}
.hp .bh i{background:var(--bad);box-shadow:none}
.hp .ph i{background:var(--ok);box-shadow:none}
.hit{animation:shake .35s}
.onb{text-align:center;display:grid;gap:14px;justify-items:center}
.onb h2{font-size:clamp(40px,7vw,56px)}
.onb .tx{font-size:17px;max-width:520px;min-height:3.2em;color:var(--mute)}
.pick{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:10px;width:100%}
.pick button{border:1.5px solid var(--line);border-radius:24px;padding:16px;text-align:left;background:var(--panel);box-shadow:0 6px 16px rgba(0,0,0,.05);display:flex;flex-direction:column;gap:6px}
.pick button[aria-pressed=true]{border-color:var(--ink);box-shadow:0 0 0 3px color-mix(in srgb,var(--ink) 12%,transparent)}
.pick b{font:400 24px var(--serif)}
.pick small{color:var(--mute);font-size:13px}
.swatch{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.swatch button{width:44px;height:44px;border-radius:50%;border:3px solid transparent}
.swatch button[aria-pressed=true]{border-color:var(--ink)}
.wheel{width:min(300px,80vw);height:min(300px,80vw);margin:10px auto;position:relative}
.wheel svg{width:100%;height:100%;transition:transform 4s cubic-bezier(.15,.85,.2,1)}
.wheel::after{content:"";position:absolute;top:-6px;left:50%;margin-left:-12px;border:12px solid transparent;border-top:22px solid var(--ink)}
.toasts{position:fixed;top:70px;left:50%;transform:translateX(-50%);z-index:80;display:grid;gap:8px;width:min(360px,calc(100% - 24px))}
.toast{background:var(--panel);border-radius:22px;padding:10px 16px;display:flex;gap:10px;align-items:center;box-shadow:0 0 0 1px rgba(0,0,0,.05),0 14px 34px rgba(0,0,0,.12);animation:slide .35s cubic-bezier(.2,1.4,.4,1);font-size:14px}
.toast .ic{width:26px;height:26px;flex:none}
@keyframes slide{from{transform:translateY(-30px);opacity:0}}
.float{position:fixed;z-index:90;font:700 18px Inter;color:var(--ink);background:var(--panel);padding:4px 12px;border-radius:99px;box-shadow:var(--pill);pointer-events:none;animation:up 1.2s forwards}
@keyframes up{to{transform:translateY(-70px);opacity:0}}
#fx{position:fixed;inset:0;pointer-events:none;z-index:95;width:100%;height:100%}
.lt{font:400 clamp(80px,16vw,130px) var(--serif);line-height:1}
.pill{display:inline-flex;align-items:center;gap:5px;background:var(--panel2);border-radius:99px;padding:4px 12px;font-size:12px;font-weight:600}
.muted{color:var(--mute)}
.center{text-align:center}
.mt{margin-top:12px}
.cal{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin:14px 0}
.cal div{background:var(--panel);box-shadow:var(--pill);border-radius:16px;padding:8px 2px;font-size:12px;display:grid;justify-items:center;gap:2px}
.cal div.now{background:#FFF4C2;transform:scale(1.06)}
.cal div.past{opacity:.45}
.cal .ic{width:24px;height:24px}
.dapp{display:flex;gap:14px;align-items:center;background:var(--panel);box-shadow:var(--pill);border-radius:26px;padding:14px 16px;margin-bottom:18px;flex-wrap:wrap}
.dapp .grow{flex:1 1 220px}
.dapp p{margin:2px 0 0;font-size:14px;color:var(--mute)}
.dapp img{width:56px;height:56px;border-radius:14px;flex:none}''')
