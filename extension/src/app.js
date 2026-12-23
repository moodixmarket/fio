// Spuštění: přečte původní stránku, vykreslí nové rozhraní a při jakékoli chybě vrátí původní vzhled.
var EBX = (typeof EBX !== 'undefined' && EBX) || {};

(function () {
  'use strict';
  if (window.top !== window || window.__ebxLoaded) return;
  var root = document.documentElement;
  var TEST = root.hasAttribute('data-ebx-test');
  if (!TEST && !/\/e-(portfolio|pokyny|obchody|penize)\.cgi$/.test(location.pathname)) return;
  window.__ebxLoaded = true;

  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  // Mezipaměť jen pro tuto kartu prohlížeče; po zavření karty zmizí.
  EBX.cache = {
    get: function (k) { try { return JSON.parse(sessionStorage.getItem('ebx-' + k)); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem('ebx-' + k, JSON.stringify(v)); } catch (e) {} }
  };

  function theme() { return store.get('ebx-theme') || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'); }
  function reveal() { root.classList.remove('ebx-on'); }
  function hideOriginal() {
    if (!document.getElementById('ebx-early')) {
      var st = document.createElement('style');
      st.id = 'ebx-early';
      st.textContent = 'html.ebx-on:not(:has(#login_table)){overflow:hidden!important}html.ebx-on:not(:has(#login_table)) body>*:not(#ebx-root){display:none!important}';
      root.appendChild(st);
    }
    root.classList.add('ebx-on');
  }
  function unmount() {
    var el = document.getElementById('ebx-root'); if (el) el.remove();
    var pill = document.getElementById('ebx-pill'); if (pill) pill.remove();
  }

  // Na původní stránce nabídne návrat k novému vzhledu.
  function pill() {
    var b = document.createElement('button');
    b.id = 'ebx-pill';
    b.type = 'button';
    b.textContent = 'Nový vzhled';
    b.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:2147483000;padding:9px 16px;border:0;border-radius:20px;background:#00458A;color:#fff;font:700 12px Arial,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.3)';
    b.addEventListener('click', function () { store.set('ebx-off', '0'); unmount(); mount(); });
    document.body.appendChild(b);
  }

  // ── Udržování přihlášení ─────────────────────────────────
  // e-Broker odhlásí zhruba po čtvrt hodině bez načtení stránky. Dokud s aplikací pracujete (myš, klávesnice,
  // kolečko), stránka se v klidné chvíli sama obnoví – stejný požadavek jako tlačítko Obnovit, žádné požadavky
  // na pozadí. Bez vaší činnosti se neobnoví nic: když od počítače odejdete, ochranné odhlášení Fio proběhne.
  var KEEP = { first: 4 * 60e3, urgent: 8 * 60e3, calm: 20e3, short: 2e3, tick: 5e3 };
  if (TEST) { try { Object.assign(KEEP, JSON.parse(sessionStorage.getItem('ebx-keep-test') || '{}')); } catch (e) {} }
  var loadedAt = Date.now(), lastAct = 0, pressed = false, keepTimer = 0;
  function keepOn() { return store.get('ebx-keep') !== '0'; }
  function act() { lastAct = Date.now(); }
  function keepTick() {
    var host = document.getElementById('ebx-root'), now = Date.now(), age = now - loadedAt;
    if (!host || !keepOn() || document.hidden || pressed || age < KEEP.first || lastAct <= loadedAt) return;
    if (EBX.busy && EBX.busy()) return;                    // otevřený formulář pokynu se nesmí ztratit
    var f = host.shadowRoot.activeElement;
    if (f && /^(INPUT|SELECT|TEXTAREA)$/.test(f.tagName)) return;   // rozepsané hledání nebo filtr
    if (now - lastAct < (age >= KEEP.urgent ? KEEP.short : KEEP.calm)) return;   // počkat na chvíli klidu
    clearInterval(keepTimer);
    EBX.reload();
  }
  function keepStart(host) {
    ['pointermove', 'pointerdown', 'keydown', 'wheel'].forEach(function (ev) { host.addEventListener(ev, act, { passive: true, capture: true }); });
    host.addEventListener('pointerdown', function () { pressed = true; }, true);
    window.addEventListener('pointerup', function () { pressed = false; }, true);
    window.addEventListener('pointercancel', function () { pressed = false; }, true);
    clearInterval(keepTimer);
    keepTimer = setInterval(keepTick, KEEP.tick);
  }
  // Po obnovení vrátit stránku na místo, kde byla.
  function restoreScroll(sh) {
    try {
      var sv = JSON.parse(sessionStorage.getItem('ebx-scroll') || 'null');
      sessionStorage.removeItem('ebx-scroll');
      var v = sh.querySelector('.view');
      if (sv && v && sv.u === location.href && Date.now() - sv.t < 20000) v.scrollTop = sv.y;
    } catch (e) {}
  }

  var api = {
    theme: theme,
    keep: keepOn,
    toggleKeep: function () { store.set('ebx-keep', keepOn() ? '0' : '1'); unmount(); mount(); },
    toggleTheme: function () { store.set('ebx-theme', theme() === 'dark' ? 'light' : 'dark'); unmount(); mount(); },
    turnOff: function () { store.set('ebx-off', '1'); unmount(); reveal(); pill(); }
  };

  function mount() {
    try {
      var page = EBX.readPage(document);
      var host = document.createElement('div');
      host.id = 'ebx-root';
      host.setAttribute('data-theme', theme());
      var sh = host.attachShadow({ mode: 'open' });
      var st = document.createElement('style');
      st.textContent = EBX.CSS;
      sh.appendChild(st);
      sh.appendChild(EBX.render(page, api));
      document.body.appendChild(host);
      hideOriginal();
      restoreScroll(sh);
      keepStart(host);
    } catch (e) {
      console.error('[e-Broker nový vzhled] Vykreslení selhalo, ponechávám původní stránku.', e);
      unmount();
      reveal();
    }
  }

  function start() {
    // Přihlašovací stránka a stránky bez hlavního menu zůstávají beze změny.
    if (document.querySelector('#login_table') || !document.querySelector('#main-menu')) { reveal(); return; }
    if (store.get('ebx-off') === '1') { reveal(); pill(); return; }
    mount();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
