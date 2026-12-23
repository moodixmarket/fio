// Styly nového rozhraní. Vkládají se do shadow DOM, takže se nemíchají s původním CSS e-Brokeru.
var EBX = (typeof EBX !== 'undefined' && EBX) || {};

EBX.CSS = `
:host{all:initial;position:fixed;inset:0;z-index:2147483000;display:block;
  --sans:"Archivo","Helvetica Neue",Helvetica,Arial,sans-serif;
  --mono:"Red Hat Mono",ui-monospace,"SF Mono",Menlo,Consolas,monospace;
  --fio-blue:#00458A;--fio-sky:#6998D8;--fio-green:#9CC12B;--r:14px}
:host([data-theme="dark"]){
  --bg:#05090F;--bg-2:#080E18;--panel:#0C1522;--panel-2:#111D2E;--panel-3:#16263B;
  --line:rgba(125,165,225,.13);--line-2:rgba(125,165,225,.24);
  --text:#E8EFF9;--muted:#8496B0;--dim:#52637C;
  --brand:#3F8CFF;--brand-soft:rgba(63,140,255,.14);
  --accent:#B6DE3C;--accent-ink:#0F1C00;--up:#B6DE3C;--dn:#FF5A6E;--warn:#FFB84D;
  --glow:radial-gradient(900px 500px at 12% -10%,rgba(0,90,190,.32),transparent 60%),radial-gradient(700px 420px at 100% 0%,rgba(156,193,43,.07),transparent 60%);
  --grid:rgba(125,165,225,.045);--imgf:invert(1) hue-rotate(180deg) contrast(.92);color-scheme:dark}
:host([data-theme="light"]){
  --bg:#E9EEF2;--bg-2:#F0F4F7;--panel:#FFFFFF;--panel-2:#F4F7FA;--panel-3:#E9EEF3;
  --line:#D6DFE7;--line-2:#B9C7D4;
  --text:#0F2238;--muted:#566B83;--dim:#8A9BAE;
  --brand:#00458A;--brand-soft:rgba(0,69,138,.08);
  --accent:#9CC12B;--accent-ink:#13240A;--up:#4C7700;--dn:#C8102E;--warn:#A45B00;
  --glow:radial-gradient(900px 500px at 12% -10%,rgba(0,69,138,.10),transparent 60%);
  --grid:rgba(0,69,138,.045);--imgf:none;color-scheme:light}
*{box-sizing:border-box;margin:0;padding:0}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
input,select{font:inherit;color:inherit}
a{color:inherit;text-decoration:none}
:focus-visible{outline:2px solid var(--brand);outline-offset:2px;border-radius:6px}
.num{font-family:var(--mono);font-variant-numeric:tabular-nums}
.up{color:var(--up)}.dn{color:var(--dn)}.mut{color:var(--muted)}
svg.i{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex:none}

.app{display:grid;grid-template-columns:224px 1fr;height:100%;font:400 13px/1.45 var(--sans);color:var(--text);-webkit-font-smoothing:antialiased;
  background:var(--glow),linear-gradient(var(--grid) 1px,transparent 1px) 0 0/100% 32px,linear-gradient(90deg,var(--grid) 1px,transparent 1px) 0 0/32px 100%,var(--bg)}
.rail{display:flex;flex-direction:column;padding:18px 12px 14px;border-right:1px solid var(--line);background:color-mix(in oklab,var(--bg-2) 82%,transparent);overflow:hidden;min-height:0}
.brand{display:flex;align-items:center;gap:10px;padding:2px 8px 14px}
.brand .mark{width:34px;height:34px;border-radius:9px;background:var(--fio-blue);display:grid;place-items:center;position:relative;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(255,255,255,.14);flex:none}
.brand .mark::before{content:"";position:absolute;left:7px;right:7px;bottom:7px;height:4px;background:var(--fio-green);border-radius:2px}
.brand .mark b{font:900 15px var(--sans);color:#fff;transform:translateY(-3px)}
.brand .name{font:900 16px/1 var(--sans);font-stretch:122%;letter-spacing:-.01em}
.brand .tag{font:600 9.5px/1 var(--mono);color:var(--muted);letter-spacing:.09em;text-transform:uppercase;margin-top:5px}
.nav{display:flex;flex-direction:column;gap:2px;flex:1;min-height:0;overflow-y:auto;scrollbar-width:thin;margin:0 -12px;padding:0 12px}
.nav .sec{font:600 9.5px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--dim);padding:14px 10px 6px}
.nav a{display:flex;align-items:center;gap:11px;padding:8px 10px;border-radius:9px;color:var(--muted);font-weight:560;position:relative;transition:.15s}
.nav a:hover,.nav a.on{color:var(--text);background:var(--brand-soft)}
.nav a.on::before{content:"";position:absolute;left:-12px;top:8px;bottom:8px;width:3px;border-radius:0 3px 3px 0;background:var(--accent)}
.nav a.on svg{color:var(--brand)}
.nav a.sub{padding:6px 10px 6px 39px;font-size:12.5px;font-weight:500}
.nav a.sub.on::before{display:none}.nav a.sub.on{color:var(--brand);font-weight:700}
.rail .foot{flex:none;padding-top:14px;display:flex;flex-direction:column;gap:8px}
.acct{display:flex;align-items:center;gap:10px;padding:10px;border:1px solid var(--line);border-radius:11px;background:var(--panel);min-width:0}
.acct .av{width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,var(--fio-blue),var(--fio-sky));display:grid;place-items:center;font:800 11px var(--sans);color:#fff;flex:none}
.acct div{min-width:0}.acct b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.acct small{display:block;color:var(--muted);font:500 10.5px var(--mono)}
.switch{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.switch button{display:flex;align-items:center;justify-content:center;gap:7px;padding:8px 4px;border:1px solid var(--line);border-radius:9px;color:var(--muted);font-size:11.5px;font-weight:600;transition:.15s}
.switch button:hover{color:var(--text);border-color:var(--line-2);background:var(--panel)}
.switch button.wide{grid-column:1/-1;font-size:10.5px}
.switch button.wide.on{color:var(--text)}
.switch button.wide.on svg{color:var(--up)}

.main{display:grid;grid-template-rows:52px 1fr;min-width:0;height:100%;overflow:hidden}
.top{display:flex;align-items:center;gap:12px;padding:0 20px;border-bottom:1px solid var(--line);background:color-mix(in oklab,var(--bg-2) 70%,transparent);min-width:0}
.tape{flex:1;min-width:0;display:flex;gap:26px;overflow:hidden;white-space:nowrap}
.tape .it{display:flex;align-items:baseline;gap:8px;font:500 11.5px var(--mono)}
.tape .it b{font:700 10px var(--sans);letter-spacing:.08em;color:var(--muted)}
.go{display:flex;align-items:center;gap:8px;height:34px;padding:0 11px;border:1px solid var(--line);border-radius:10px;color:var(--muted);background:var(--panel);width:210px}
.go:focus-within{border-color:var(--brand);box-shadow:0 0 0 3px var(--brand-soft)}
.go input{flex:1;min-width:0;background:none;border:0;outline:0;font:500 12.5px var(--sans);color:var(--text)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;height:34px;padding:0 14px;border-radius:10px;font-weight:700;font-size:12.5px;transition:.15s;white-space:nowrap}
.btn.pri{background:var(--accent);color:var(--accent-ink)}
.btn.pri:hover{filter:brightness(1.07)}
.btn.sec{border:1px solid var(--line-2);background:var(--panel)}
.btn.sec:hover{border-color:var(--brand);color:var(--brand)}
.btn.red{background:var(--dn);color:#fff}
.stamp{font:500 11px var(--mono);color:var(--muted);white-space:nowrap}

.view{overflow:auto;padding:22px 24px 40px;scrollbar-width:thin;scrollbar-color:var(--line-2) transparent}
.vh{display:flex;align-items:flex-end;gap:16px;margin-bottom:18px;flex-wrap:wrap}
.vh h1{font:900 30px/1.05 var(--sans);font-stretch:125%;letter-spacing:-.025em}
.vh .crumb{font:600 10px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--muted);margin-bottom:8px}
.vh .act{margin-left:auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.filters form{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font:600 10.5px var(--mono);color:var(--muted);text-transform:uppercase;letter-spacing:.06em}
.filters br{display:none}
.filters input[type=text],.filters input:not([type]),.filters select{height:32px;padding:0 9px;border:1px solid var(--line-2);border-radius:8px;background:var(--panel);font:500 12px var(--mono);color:var(--text);max-width:120px;text-transform:none}
.filters input[type=submit],.filters button{height:32px;padding:0 13px;border-radius:8px;background:var(--brand);color:#fff;font:700 12px var(--sans);border:0;cursor:pointer;text-transform:none;letter-spacing:0}

.grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:14px}
.c3{grid-column:span 3}.c4{grid-column:span 4}.c5{grid-column:span 5}.c6{grid-column:span 6}.c7{grid-column:span 7}.c8{grid-column:span 8}.c12{grid-column:span 12}
.stack{display:flex;flex-direction:column;gap:14px}
.panel{position:relative;background:var(--panel);border:1px solid var(--line);border-radius:var(--r);min-width:0;animation:rise .4s cubic-bezier(.2,.8,.2,1)}
/* jen posun, bez průhlednosti: obsah musí být čitelný, i kdyby animace neproběhla */
@keyframes rise{from{transform:translateY(8px)}}
.ph{display:flex;align-items:center;gap:10px;padding:13px 16px 0;flex-wrap:wrap}
.ph h2{font:800 10.5px var(--sans);letter-spacing:.13em;text-transform:uppercase;color:var(--muted)}
.ph .r{margin-left:auto;display:flex;gap:10px;align-items:center}
.pb{padding:12px 16px 16px}
.pb.flush{padding:4px 6px 6px;overflow-x:auto}
.link{color:var(--brand);font-weight:650;font-size:11.5px;cursor:pointer}
.link:hover{text-decoration:underline}
.empty{color:var(--muted);padding:6px 10px 10px}
.note{font:500 10.5px/1.5 var(--mono);color:var(--dim);margin-top:16px}
.note.w{color:var(--warn)}

.chip{display:inline-flex;align-items:center;gap:6px;padding:3px 9px;border-radius:20px;font:600 10.5px var(--mono);border:1px solid var(--line-2);color:var(--muted);white-space:nowrap}
.chip.up{color:var(--up);border-color:color-mix(in oklab,var(--up) 45%,transparent);background:color-mix(in oklab,var(--up) 10%,transparent)}
.chip.dn{color:var(--dn);border-color:color-mix(in oklab,var(--dn) 45%,transparent);background:color-mix(in oklab,var(--dn) 10%,transparent)}
.chip.bl{color:var(--brand);border-color:color-mix(in oklab,var(--brand) 45%,transparent);background:var(--brand-soft)}
.chip.wr{color:var(--warn);border-color:color-mix(in oklab,var(--warn) 45%,transparent);background:color-mix(in oklab,var(--warn) 10%,transparent)}
.seg{display:inline-flex;padding:3px;border-radius:10px;background:var(--panel-2);border:1px solid var(--line);flex-wrap:wrap}
.seg a{padding:4px 9px;border-radius:7px;font:600 11px var(--mono);color:var(--muted)}
.seg a:hover{background:var(--panel-3);color:var(--text)}
.seg a.on{background:var(--brand);color:#fff}
.seg button{padding:4px 10px;border-radius:7px;font:600 11px var(--mono);color:var(--muted)}
.seg button:hover{background:var(--panel-3);color:var(--text)}
.seg button.on{background:var(--brand);color:#fff}
.seg button:disabled{opacity:.45;cursor:not-allowed}
.hint{display:inline-grid;place-items:center;width:15px;height:15px;border-radius:50%;border:1px solid var(--line-2);font:700 9px var(--mono);color:var(--muted);cursor:help;vertical-align:middle}
.qa.wrap{display:flex;flex-wrap:wrap;margin-top:12px;white-space:normal}

.big{font:900 54px/1 var(--sans);font-stretch:125%;letter-spacing:-.035em;display:flex;align-items:baseline;gap:10px;margin-top:8px}
.big small{font:600 15px var(--mono);color:var(--muted);letter-spacing:0}
.big.m{font-size:30px}
.row{display:flex;gap:10px;align-items:center;margin-top:12px;flex-wrap:wrap}
.hero{display:flex;flex-direction:column}
.kpis{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--line);margin-top:auto}
.kpis div{padding:12px 16px;border-right:1px solid var(--line);min-width:0}
.kpis div:last-child{border:0}
.lbl{display:block;font:600 9.5px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin-bottom:4px}
.kpis b{font:600 15px var(--mono)}
.kcard{padding:14px 16px}
.kcard small{display:block;font:600 11px var(--mono)}
[hidden]{display:none!important}
.kcard b{font:800 24px/1.1 var(--sans);letter-spacing:-.02em;display:block;margin:2px 0 4px}
.lbl.bl{display:block;margin-top:20px}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(124px,1fr));gap:8px;margin-top:14px}
.pb>.stats:first-child{margin-top:0}
.stats>div{padding:9px 11px 10px;border:1px solid var(--line);border-radius:10px;background:var(--panel-2);min-width:0;cursor:help}
.stats b{display:block;font:700 15px/1.25 var(--mono);white-space:nowrap}
.stats b small{font:600 9.5px var(--mono);color:var(--muted)}
.stats .pc{font:600 11px/1.35 var(--mono);display:flex;flex-wrap:wrap;column-gap:8px}
.stats .pc i{font-style:normal;color:var(--muted)}
.bars{display:flex;height:10px;border-radius:5px;overflow:hidden;gap:2px;margin-top:8px}
.bars i{display:block;height:100%;min-width:2px}
.k0{background:var(--brand)}.k1{background:var(--accent)}.k2{background:var(--fio-sky)}
.k3{background:color-mix(in oklab,var(--brand) 55%,var(--text))}.k4{background:color-mix(in oklab,var(--accent) 55%,var(--brand))}.k5{background:color-mix(in oklab,var(--fio-sky) 45%,var(--panel-3))}
.kr{background:var(--panel-3);box-shadow:inset 0 0 0 1px var(--line-2)}
.chip .dot{width:8px;height:8px;border-radius:50%;flex:none}
.ph .sub{font:500 10px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--dim)}

.tm{position:relative;height:300px;border-radius:10px;overflow:hidden}
.panel:has(>.pb>.tm){display:flex;flex-direction:column}
.pb:has(>.tm){flex:1;display:flex;flex-direction:column}
.pb>.tm{flex:1 1 300px;height:auto;min-height:300px}
.tm a{position:absolute;padding:8px 9px;border:1.5px solid var(--panel);border-radius:9px;overflow:hidden;transition:.18s;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer}
.tm a:hover{filter:brightness(1.18);z-index:2}
.tm b{font:800 13px var(--sans)}
.tm span{font:600 10.5px var(--mono);white-space:nowrap}
.tm .sm b{font-size:10.5px}.tm .sm span{display:none}
.tm .fl{flex-direction:row;align-items:center;padding-block:0}
.tm .nr{padding-inline:6px}.tm .nr span{font-size:9.5px;letter-spacing:-.04em}

table{width:100%;border-collapse:collapse;color:var(--text);font:inherit;text-align:left;white-space:normal}
th.wr{white-space:normal;min-width:110px}
tfoot td{white-space:nowrap}
th{font:600 9.5px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--muted);text-align:left;padding:9px 10px;border-bottom:1px solid var(--line);white-space:nowrap;cursor:pointer;user-select:none}
th:hover{color:var(--text)}
th.r,td.r{text-align:right}
th.s::after{content:" ↓";color:var(--brand)}th.s.asc::after{content:" ↑"}
td{padding:9px 10px;border-bottom:1px solid var(--line);font-size:12.5px;vertical-align:middle}
td.r,td.n{font-family:var(--mono);font-variant-numeric:tabular-nums;font-size:12px;white-space:nowrap}
tbody tr{transition:background .12s}
tbody tr:hover{background:var(--brand-soft)}
tbody tr:last-child td{border-bottom:0}
tfoot td{font-weight:700;border-top:1px solid var(--line-2);border-bottom:0;background:var(--panel-2)}
td a.t{font-weight:700;color:var(--text)}
td a.t:hover{color:var(--brand)}
.tk{display:flex;align-items:center;gap:10px;min-width:0}
.tk .lg{width:30px;height:30px;border-radius:8px;display:grid;place-items:center;font:800 9px var(--sans);background:var(--panel-3);color:var(--text);border:1px solid var(--line);flex:none;overflow:hidden}
.tk b{font-weight:750;font-size:13px;display:block;line-height:1.15}
.tk small{color:var(--muted);font-size:11px;display:block;max-width:190px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wbar{display:inline-block;width:52px;height:5px;border-radius:3px;background:var(--panel-3);vertical-align:middle;margin-left:8px;overflow:hidden}
.wbar i{display:block;height:100%;background:var(--brand);border-radius:3px}
.qa{display:inline-flex;gap:4px;white-space:nowrap}
.qa button{min-width:26px;height:24px;padding:0 7px;border-radius:6px;font:800 10.5px var(--sans);background:var(--panel-3);color:var(--muted)}
.qa button.b{background:color-mix(in oklab,var(--up) 20%,transparent);color:var(--up)}
.qa button.s{background:color-mix(in oklab,var(--dn) 18%,transparent);color:var(--dn)}
.qa button:hover{filter:brightness(1.25)}
.side{font:800 10px var(--sans);letter-spacing:.06em;padding:3px 7px;border-radius:5px;background:var(--brand-soft);color:var(--brand);white-space:nowrap}
.side.b{background:color-mix(in oklab,var(--up) 16%,transparent);color:var(--up)}
.side.s{background:color-mix(in oklab,var(--dn) 15%,transparent);color:var(--dn)}

.li{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--line)}
.li:last-child{border:0;padding-bottom:0}.li:first-child{padding-top:2px}
.li .g{flex:1;min-width:0}
.flag{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font:800 9.5px var(--mono);background:var(--panel-3);border:1px solid var(--line);flex:none}
.kv{display:grid;grid-template-columns:repeat(4,1fr);gap:1px;background:var(--line);border-radius:10px;overflow:hidden;border:1px solid var(--line)}
.kv div{background:var(--panel);padding:11px 13px;min-width:0}
.kv b{font:600 13.5px var(--mono)}
.imgbox{border-radius:10px;overflow:hidden;background:#fff;display:flex;justify-content:center}
.imgbox canvas,.imgbox img{max-width:100%;height:auto;display:block;filter:var(--imgf)}
:host([data-theme="dark"]) .imgbox{background:#000}
.cx{position:relative;--cx:var(--brand)}
.cx-svg{display:block;width:100%;height:auto;overflow:visible;touch-action:pan-y}
.cx-svg.up{--cx:var(--up)}.cx-svg.dn{--cx:var(--dn)}
.cx-grid{stroke:var(--line);stroke-width:1}
.cx-base,.cx-tick{stroke:var(--line-2);stroke-width:1}
.cx-day{stroke:var(--line-2);stroke-width:1;stroke-dasharray:2 4}
.cx-ax{font:500 10.5px var(--mono);fill:var(--muted)}
.cx-cap{font:600 9px var(--mono);letter-spacing:.08em;fill:var(--dim)}
.cx-line{fill:none;stroke:var(--cx);stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round}
.cx-area{stroke:none}
.cx-g0{stop-color:var(--cx);stop-opacity:.26}.cx-g1{stop-color:var(--cx);stop-opacity:0}
.cx-vol{fill:var(--brand);opacity:.45}
.cx-ref{stroke:var(--muted);stroke-width:1;stroke-dasharray:5 4}
.cx-last{stroke:var(--cx);stroke-width:1;stroke-dasharray:2 3;opacity:.7}
.cx-dot{fill:var(--cx);stroke:var(--panel);stroke-width:2}
.cx-ext{fill:var(--panel);stroke:var(--muted);stroke-width:1.2}
.cx-pill{fill:var(--cx)}
.cx-pillt{font:700 10.5px var(--mono);fill:var(--panel)}
.cx-cross{stroke:var(--muted);stroke-width:1;stroke-dasharray:3 3;pointer-events:none}
.cx-hov{pointer-events:none}
.cx-hit{fill:transparent;cursor:crosshair}
.cx-tip{position:absolute;z-index:3;pointer-events:none;min-width:168px;padding:9px 11px;border-radius:10px;background:var(--panel-2);border:1px solid var(--line-2);box-shadow:0 10px 28px rgba(0,0,0,.28);font:500 11.5px var(--mono);white-space:nowrap}
.cx-tip[hidden]{display:none}
.cx-tip em{display:block;font:700 10px var(--sans);font-style:normal;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-bottom:5px}
.cx-tip em:empty{display:none}
.cx-tip div{display:flex;justify-content:space-between;gap:16px;line-height:1.65}
.cx-tip span{color:var(--muted)}
.cx-tip b{font-weight:600}
.cx-note{font:500 10px/1.5 var(--mono);color:var(--dim);margin-top:8px}
.dh{display:flex;align-items:center;gap:16px;margin-bottom:18px;flex-wrap:wrap}
.dh .lg{width:52px;height:52px;border-radius:14px;background:var(--panel);border:1px solid var(--line-2);display:grid;place-items:center;font:900 13px var(--sans);overflow:hidden}
.dh h1{font:900 26px/1.05 var(--sans);font-stretch:122%;letter-spacing:-.02em}
.dh .crumb{font:600 10px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--muted);margin-bottom:6px}
.dh .px{margin-left:auto;text-align:right}
.dh .px b{font:900 34px/1 var(--sans);letter-spacing:-.03em}
.dh .btn{height:44px;padding:0 22px}

.fr{position:absolute;inset:0;z-index:80;display:grid;place-items:center;padding:20px;background:rgba(3,8,15,.62);backdrop-filter:blur(6px);overflow:auto}
.fr-p{width:min(540px,100%);background:var(--panel);border:1px solid var(--line-2);border-radius:18px;padding:26px 28px 22px;box-shadow:0 30px 80px rgba(0,0,0,.45)}
.fr h2{font:850 26px/1.1 var(--sans);letter-spacing:-.025em;margin:14px 0 6px}
.fr ul{list-style:none;padding:0;margin:0}
.fr li{padding:13px 0;border-top:1px solid var(--line);font-size:13.5px;line-height:1.5;color:var(--muted)}
.fr li:first-child{border-top:0}
.fr li b{color:var(--text);font-weight:750}
.fr .link{font-size:inherit}
.fr-a{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}
.fr-a .btn{height:40px;padding:0 18px;font-size:13.5px}
.fr-n{font:500 11px/1.5 var(--mono);color:var(--dim);margin-top:14px}
.ly{position:absolute;inset:0;z-index:60;display:flex;justify-content:flex-end;background:rgba(3,8,15,.55);backdrop-filter:blur(3px);font:400 13px/1.45 var(--sans);color:var(--text)}
.ly.hide{display:none}
.ly-p{position:relative;width:min(520px,100%);height:100%;display:flex;flex-direction:column;background:var(--panel);border-left:1px solid var(--line-2);box-shadow:-24px 0 70px rgba(0,0,0,.38);animation:lys .24s cubic-bezier(.2,.8,.2,1)}
.ly-h{display:flex;align-items:center;gap:10px;height:52px;padding:0 12px 0 22px;border-bottom:1px solid var(--line);flex:none}
.ly-h b{font:800 11px var(--sans);letter-spacing:.12em;text-transform:uppercase}
.ly-h span{flex:1;font:500 10px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--dim)}
.ly-x{width:34px;height:34px;border-radius:9px;display:grid;place-items:center;color:var(--muted)}
.ly-x:hover{background:var(--panel-2);color:var(--text)}
.ly-b{position:relative;flex:1;min-height:0}
.ly-b iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:var(--panel);transition:opacity .15s}
.ly-w{position:absolute;inset:0;display:none;place-items:center;font:600 11px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
.ly.busy .ly-w{display:grid}
.ly.busy iframe{opacity:0;pointer-events:none}
.ly.busy .ly-h::after{content:"";position:absolute;left:0;top:51px;height:2px;width:40%;background:var(--brand);animation:lyb 1.1s ease-in-out infinite}
.ly-f{padding:9px 22px 11px;border-top:1px solid var(--line);font:500 10px/1.5 var(--mono);color:var(--dim);flex:none}
@keyframes lys{from{transform:translateX(28px)}}
@keyframes lyb{0%{left:-40%}100%{left:100%}}
@media (max-width:1180px){
  .app{grid-template-columns:64px 1fr}.rail{padding:18px 8px}
  .brand div,.nav a span,.nav .sec,.nav a.sub,.acct div,.switch button span{display:none}
  .nav a{justify-content:center}.switch{grid-template-columns:1fr}.acct{justify-content:center;padding:6px}
  .c7,.c5,.c8,.c4,.c6{grid-column:span 12}.c3{grid-column:span 6}.go{width:150px}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;
