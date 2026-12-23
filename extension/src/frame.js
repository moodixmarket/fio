// Vzhled formuláře Fio uvnitř vrstvy nového rozhraní. Běží jen v rámu, který vrstva vytvořila; samostatná
// vyskakovací okna Fio zůstávají beze změny. Mění jen styly: pole, jejich hodnoty i odeslání zůstávají na Fio.
(function () {
  'use strict';
  var fe = null;
  try { fe = window.top !== window ? window.frameElement : null; } catch (e) { return; }
  if (!fe || fe.getAttribute('data-ebx-layer') !== '1') return;
  var key = fe.getAttribute('data-ebx-key'), theme = fe.getAttribute('data-ebx-theme') === 'light' ? 'light' : 'dark';
  function say(type, extra) {
    var m = { ebx: type, key: key };
    for (var k in extra || {}) m[k] = extra[k];
    try { window.parent.postMessage(m, location.origin); } catch (e) {}
  }

  var R = 'html[data-ebx-frame]';
  var CSS = [
    R + '{--panel:#0C1522;--field:#111D2E;--line:rgba(125,165,225,.26);--text:#E8EFF9;--muted:#8496B0;--brand:#3F8CFF;--soft:rgba(63,140,255,.2);' +
      '--accent:#B6DE3C;--ink:#0F1C00;--up:#B6DE3C;--dn:#FF5A6E;color-scheme:dark;background:var(--panel)!important}',
    R + '[data-ebx-frame="light"]{--panel:#FFFFFF;--field:#F4F7FA;--line:#B9C7D4;--text:#0F2238;--muted:#566B83;--brand:#00458A;--soft:rgba(0,69,138,.14);' +
      '--accent:#9CC12B;--ink:#13240A;--up:#4C7700;--dn:#C8102E;color-scheme:light}',
    R + ' body{margin:0!important;padding:20px 22px 30px!important;min-width:0!important;width:auto!important;background:none!important;color:var(--text)!important;' +
      'font:400 13px/1.45 "Archivo","Helvetica Neue",Helvetica,Arial,sans-serif!important;text-align:left!important;-webkit-font-smoothing:antialiased}',
    // původní barvy, pozadí a stíny pryč: všechno zdědí barvy vrstvy (čitelné ve světlém i tmavém režimu)
    R + ' body *{color:inherit!important;background-color:transparent!important;background-image:none!important;border-color:var(--line)!important;' +
      'box-shadow:none!important;text-shadow:none!important;font-family:inherit!important}',
    R + ' #obal1,' + R + ' #obal2,' + R + ' #obsah{width:auto!important;max-width:none!important;height:auto!important;margin:0!important;padding:0!important;border:0!important;position:static!important;float:none!important}',
    R + ' #help{position:absolute;top:16px;right:18px;opacity:.55}',
    R + '[data-ebx-frame="dark"] #help img{filter:invert(1) hue-rotate(180deg)}',
    R + ' h1{font-size:23px!important;font-weight:800!important;line-height:1.15!important;letter-spacing:-.015em;margin:0 0 3px!important;padding:0!important;text-align:left!important}',
    R + ' h1.nakup{color:var(--up)!important}',
    R + ' h1.prodej{color:var(--dn)!important}',
    R + ' h2{font-size:14px!important;font-weight:600!important;color:var(--muted)!important;margin:0 0 12px!important;padding:0!important;text-align:left!important}',
    R + ' table{max-width:100%}',
    R + ' td,' + R + ' th{font-size:13px!important;text-align:left}',
    R + ' th{font-weight:700!important;color:var(--muted)!important}',
    R + ' table.fields{width:100%!important;border-collapse:separate!important;border-spacing:0!important}',
    R + ' table.fields td{padding:6px 0!important;vertical-align:top!important;border:0!important;height:auto!important}',
    R + ' table.fields td.first,' + R + ' table.fields td.second{width:50%}',
    R + ' table.fields td.pad{width:0!important;padding:0!important;font-size:0!important}',
    R + ' table.fields td.first:not([colspan]){padding-right:7px!important}',
    R + ' table.fields td.second:not([colspan]){padding-left:7px!important}',
    R + ' label{display:block!important;font-size:10.5px!important;font-weight:700!important;line-height:1.3!important;letter-spacing:.07em;text-transform:uppercase;color:var(--muted)!important;margin:0 0 5px!important}',
    R + ' input[type=text],' + R + ' input[type=password],' + R + ' input[type=number],' + R + ' input:not([type]),' + R + ' select,' + R + ' textarea{' +
      'box-sizing:border-box!important;width:100%!important;max-width:100%!important;height:38px!important;margin:0!important;padding:0 11px!important;border:1px solid var(--line)!important;border-radius:9px!important;' +
      'background-color:var(--field)!important;color:var(--text)!important;font:500 14px/1 "Red Hat Mono",ui-monospace,"SF Mono",Menlo,Consolas,monospace!important;outline:0!important}',
    R + ' textarea{height:auto!important;padding:9px 11px!important}',
    R + ' input:focus,' + R + ' select:focus,' + R + ' textarea:focus{border-color:var(--brand)!important;box-shadow:0 0 0 3px var(--soft)!important}',
    R + ' input:disabled,' + R + ' select:disabled{opacity:.45}',
    R + ' #platnost{display:flex!important;flex-wrap:wrap;gap:0 4px;font-size:0!important}',
    R + ' #platnost label{flex:0 0 100%}',
    R + ' #platnost input{flex:1 1 0!important;width:auto!important;min-width:0!important;padding:0 8px!important;font-size:13px!important}',
    R + ' input[type=checkbox],' + R + ' input[type=radio]{width:16px!important;height:16px!important;margin:0 7px 0 0!important;vertical-align:-3px;accent-color:var(--brand)}',
    R + ' input[type=submit],' + R + ' input[type=button],' + R + ' input[type=reset],' + R + ' button{box-sizing:border-box!important;height:40px!important;min-width:96px;padding:0 18px!important;' +
      'border:1px solid var(--line)!important;border-radius:10px!important;background-color:var(--field)!important;color:var(--text)!important;font-size:13px!important;font-weight:700!important;cursor:pointer}',
    R + ' input[type=submit]{background-color:var(--accent)!important;color:var(--ink)!important;border-color:transparent!important}',
    R + ' input[type=submit]:hover,' + R + ' input[type=button]:hover,' + R + ' button:hover{filter:brightness(1.08)}',
    R + ' table.tlacitka{width:100%!important;margin-top:16px!important}',
    R + ' table.tlacitka td{padding:0 4px!important;text-align:center!important;border:0!important}',
    R + ' a{color:var(--brand)!important;text-decoration:none}',
    R + ' a:hover{text-decoration:underline}',
    // upozornění a chyby musí zůstat výrazné i po odstranění původních barev
    R + ' .warning,' + R + ' [class*="warn"],' + R + ' [class*="Warn"]{color:var(--dn)!important;font-weight:700}',
    R + ' .warning{border:1px solid var(--dn)!important;border-radius:9px;padding:9px 11px!important;margin:8px 0!important}',
    R + ' [style*="color: red"],' + R + ' [style*="color:red"],' + R + ' [style*="#ff0000"],' + R + ' [style*="#FF0000"],' + R + ' font[color="red"],' + R + ' font[color="#ff0000"],' + R + ' font[color="#FF0000"],' +
      R + ' .red,' + R + ' .error,' + R + ' .err,' + R + ' .chyba,' + R + ' [class*="error"],' + R + ' [class*="chyb"]{color:var(--dn)!important;font-weight:700}',
    R + ' #objemProdeje{font:600 14px "Red Hat Mono",ui-monospace,Menlo,monospace!important}',
    R + ' hr{border:0!important;border-top:1px solid var(--line)!important}',
    R + ' img{max-width:100%}'
  ].join('\n');

  var root = document.documentElement;
  root.setAttribute('data-ebx-frame', theme);
  var st = document.createElement('style');
  st.id = 'ebx-frame-css';
  st.textContent = CSS;
  root.appendChild(st);

  function ready() {
    // přihlašovací nebo odhlašovací stránka uvnitř vrstvy = relace skončila; vrstva se zavře a stránka se obnoví
    if (document.querySelector('#login_table') || /\/e-logout\.cgi$/.test(location.pathname)) { say('expired'); return; }
    say('ready');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
  window.addEventListener('pagehide', function () { say('busy'); });
})();
