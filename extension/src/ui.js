// Vykreslení nového rozhraní z přečtených dat. Veškerý text se vkládá jako text (ne jako HTML).
var EBX = (typeof EBX !== 'undefined' && EBX) || {};

(function () {
  'use strict';
  var SVG = { svg: 1, path: 1 };

  function h(tag, attrs) {
    var el = SVG[tag] ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
    for (var k in attrs || {}) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v);
    }
    (function add(kids) {
      for (var i = 0; i < kids.length; i++) {
        var c = kids[i];
        if (c == null || c === false || c === '') continue;
        if (Array.isArray(c)) add(c);
        else el.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
      }
    })(Array.prototype.slice.call(arguments, 2));
    return el;
  }

  var ICON = {
    pie: 'M11 4a8.5 8.5 0 1 0 9 9h-9zM14 3.2A7.6 7.6 0 0 1 20.8 10H14z',
    list: 'M8 6h13M8 12h13M8 18h9M3.5 6h.01M3.5 12h.01M3.5 18h.01',
    swap: 'M7 20V4M7 4L3.5 7.5M7 4l3.5 3.5M17 4v16M17 20l-3.5-3.5M17 20l3.5-3.5',
    cash: 'M3 7h15a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H3zM3 7V5.5A2.5 2.5 0 0 1 5.5 3H16M16 13.5h2',
    star: 'M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6L12 16.8 6.7 19.6l1.1-6L3.4 9.4l6-.8z',
    search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
    sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',
    moon: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z',
    back: 'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',
    reload: 'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7',
    dot: 'M12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2z',
    x: 'M6 6l12 12M18 6L6 18',
    out: 'M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l4-4-4-4M14 12H4'
  };
  function icon(n) { return h('svg', { class: 'i', viewBox: '0 0 24 24' }, h('path', { d: ICON[n] || ICON.dot })); }

  function fmt(n, d) {
    if (n == null || isNaN(n)) return '—';
    d = d == null ? 2 : d;
    return n.toLocaleString('cs-CZ', { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  function sg(n, d) { return n == null ? '—' : (n > 0 ? '+' : n < 0 ? '−' : '') + fmt(Math.abs(n), d); }
  function cl(n) { return n > 0 ? 'up' : n < 0 ? 'dn' : ''; }
  function sum(a, f) { return a.reduce(function (s, x) { return s + (f(x) || 0); }, 0); }

  // ── Okna pokynů Fio jako vrstva v aplikaci ───────────────
  // Stejná adresa, jakou by otevřelo vyskakovací okno, se načte do rámu ve vysouvacím panelu. Formulář, jeho
  // kontroly i odeslání zůstávají na Fio; rozšíření do něj nic nevyplňuje a nic neodesílá.
  function store(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {}
    return null;
  }
  var layer = null;
  var notice = null;                                   // úvodní upozornění při prvním spuštění
  EBX.busy = function () { return !!layer || !!notice; };
  // Obnovení stránky se zachováním místa, kam bylo odrolováno.
  EBX.reload = function () {
    try {
      var v = document.getElementById('ebx-root').shadowRoot.querySelector('.view');
      sessionStorage.setItem('ebx-scroll', JSON.stringify({ u: location.href, y: v ? v.scrollTop : 0, t: Date.now() }));
    } catch (e) {}
    location.reload();
  };
  function isOrder(l) {
    return !!l.popup && /\/e-pokyn_\w+\.cgi(\?|$)/.test(l.href);
  }
  function openLayer(l) {
    var host = document.getElementById('ebx-root'), sh = host && host.shadowRoot;
    if (!sh) return false;
    if (layer) return true;                                // jeden formulář najednou
    var key = String(Math.random()).slice(2) + Date.now(), L = { dirty: false, busy: true, closing: false, timer: 0 };
    var fr = document.createElement('iframe');
    fr.name = l.target || 'orders';
    fr.title = 'Formulář Fio';
    fr.setAttribute('data-ebx-layer', '1');
    fr.setAttribute('data-ebx-key', key);
    fr.setAttribute('data-ebx-theme', host.getAttribute('data-theme') || 'dark');
    var x = h('button', { class: 'ly-x', type: 'button', title: 'Zavřít (Esc)', 'aria-label': 'Zavřít', onclick: function () { close(); } }, icon('x'));
    var wait = h('div', { class: 'ly-w' }, 'Načítám formulář Fio…');
    L.el = h('div', { class: 'ly busy', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Pokyn' },
      h('div', { class: 'ly-p' },
        h('div', { class: 'ly-h' }, h('b', null, label(l) || 'Pokyn'), h('span', null, 'formulář Fio'), x),
        h('div', { class: 'ly-b' }, wait, fr),
        h('div', { class: 'ly-f' }, 'Formulář patří Fio. Rozšíření mění jen jeho vzhled, nic nevyplňuje ani neodesílá.')));
    function setBusy(b) { L.busy = b; L.el.classList.toggle('busy', b); }
    function finish() {
      if (layer !== L) return;
      layer = null;
      clearTimeout(L.timer);
      window.removeEventListener('message', onMsg);
      document.removeEventListener('keydown', onKey, true);
      L.el.remove();
      if (L.dirty) EBX.reload();                           // po odeslání pokynu obnovit stránku, jako to dělá okno Fio
    }
    // Zavření uprostřed načítání by přerušilo požadavek na Fio; počká se, až odpověď dorazí.
    function close() {
      if (L.busy && !L.closing) { L.closing = true; L.el.classList.add('hide'); L.timer = setTimeout(finish, 15000); return; }
      finish();
    }
    function loaded() {
      clearTimeout(L.timer);
      setBusy(false);
      if (L.closing) finish();
    }
    function onMsg(e) {
      var d = e.data;
      if (e.origin !== location.origin || !d || d.key !== key) return;
      if (d.ebx === 'ready') loaded();
      else if (d.ebx === 'busy') { setBusy(true); wait.textContent = 'Čekám na odpověď Fio…'; }
      else if (d.ebx === 'reload') L.dirty = true;
      else if (d.ebx === 'close') close();
      else if (d.ebx === 'expired') { L.dirty = true; L.busy = false; finish(); }
    }
    function onKey(e) { if (e.key === 'Escape') { e.preventDefault(); close(); } }
    window.addEventListener('message', onMsg);
    document.addEventListener('keydown', onKey, true);
    fr.addEventListener('load', loaded);                   // pojistka, kdyby se skript v rámu nespustil
    L.timer = setTimeout(function () { wait.textContent = 'Formulář se nenačetl. Zavřete panel a zkuste to znovu.'; }, 20000);
    layer = L;
    sh.appendChild(L.el);
    // zkušební stránky (test/) nemají server Fio: místo skutečné adresy se načte zkušební formulář
    fr.src = document.documentElement.hasAttribute('data-ebx-test') ? l.href.replace(/e-pokyn_\w+\.cgi/, 'pokyn.html') : l.href;
    x.focus();
    return true;
  }

  function open(l, ev) {
    if (!l) return;
    // s klávesou Shift, Ctrl nebo Cmd se otevře původní vyskakovací okno Fio
    if (isOrder(l) && !(ev && (ev.shiftKey || ev.ctrlKey || ev.metaKey)) && openLayer(l)) return;
    if (l.popup || (l.target && l.target !== '_self' && l.target !== '_top')) {
      window.open(l.href, l.target || '_blank', l.popup ? 'width=' + l.popup.w + ',height=' + l.popup.h + ',scrollbars=yes,resizable=yes' : '');
    } else location.href = l.href;
  }
  function A(l, attrs) {
    var a = h.apply(null, ['a', Object.assign({ href: l.href }, attrs || {})].concat(Array.prototype.slice.call(arguments, 2)));
    a.addEventListener('click', function (e) { if (l.popup || l.target) { e.preventDefault(); open(l, e); } });
    return a;
  }
  var isBuy = function (s) { return /^(nákup|koup|buy)/i.test(s); }, isSell = function (s) { return /^(prodej|prod|sell)/i.test(s); };
  // Popisek tlačítka z původní ikony; stejně pojmenované ikony Fio se rozliší podle cílové stránky.
  function label(l) {
    var s = l.icon || l.text || '';
    if (/pokyn_smenarna/.test(l.href)) return 'Směna';
    if (/pokyn_detail/.test(l.href)) return 'Detail';
    if (/[?&]export=/.test(l.href)) return 'Export';
    if (/pokyn_prevod_cp/.test(l.href)) return 'Převod CP';
    if (/pokyn_prevod_cm/.test(l.href)) return s + ' CM';
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  function actBtn(l) {
    var b = isBuy(l.icon), s = isSell(l.icon);
    return h('button', { class: b ? 'b' : s ? 's' : '', title: l.icon, onclick: function (e) { e.stopPropagation(); open(l, e); } }, b ? 'K' : s ? 'P' : label(l));
  }
  function statusCls(t) {
    t = t.toLowerCase();
    return /uspokojen|proveden|filled/.test(t) ? 'up' : /odmítnut|chyb|reject/.test(t) ? 'dn' : /zrušen|stornov|expir|cancel/.test(t) ? '' : /část/.test(t) ? 'wr' : 'bl';
  }
  function dateKey(t) {
    var m = t.match(/^(\d\d?)\.\s?(\d\d?)\.\s?(\d{2,4})(?:\s+(\d\d?):(\d\d))?/);
    return m ? (+(m[3].length === 2 ? '20' + m[3] : m[3])) * 1e8 + (+m[2]) * 1e6 + (+m[1]) * 1e4 + (+(m[4] || 0)) * 100 + (+(m[5] || 0)) : null;
  }

  // Tabulka s řazením kliknutím na záhlaví
  function dataTable(cols, rows, foot) {
    var st = { i: -1, asc: false }, tb = h('tbody');
    var ths = cols.map(function (c, i) {
      return h('th', { class: (c.right ? 'r' : '') + (c.label.length > 22 ? ' wr' : ''), onclick: function () {
        if (!c.sort) return;
        st = st.i === i ? { i: i, asc: !st.asc } : { i: i, asc: !!c.asc };
        draw();
      } }, c.label);
    });
    function draw() {
      var rs = rows.slice();
      if (st.i >= 0) {
        var f = cols[st.i].sort;
        rs.sort(function (a, b) {
          var x = f(a), y = f(b), r;
          if (x == null && y == null) return 0;
          if (x == null) return 1;
          if (y == null) return -1;
          r = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'cs');
          return st.asc ? r : -r;
        });
      }
      tb.replaceChildren.apply(tb, rs.map(function (r) {
        return h('tr', null, cols.map(function (c) {
          return h('td', { class: (c.right ? 'r ' : '') + (c.cls ? c.cls(r) : '') }, c.render(r));
        }));
      }));
      ths.forEach(function (th, i) { th.classList.toggle('s', st.i === i); th.classList.toggle('asc', st.i === i && st.asc); });
    }
    draw();
    return h('table', null, cols.some(function (c) { return c.label; }) ? h('thead', null, h('tr', null, ths)) : null, tb, foot || null);
  }

  function cellNode(c, label) {
    var out = [], icons = c.links.filter(function (l) { return l.icon; });
    var tl = c.links.filter(function (l) { return l.text; })[0];
    if (c.text) {
      if (tl) out.push(A(tl, { class: 't' }, c.text));
      else if (/^stav/i.test(label)) out.push(h('span', { class: 'chip ' + statusCls(c.text) }, c.text));
      else out.push(c.text);
    } else if (c.imgs.length) {
      out.push(h('span', { class: 'side ' + (isBuy(c.imgs[0]) ? 'b' : isSell(c.imgs[0]) ? 's' : '') }, c.imgs[0].toUpperCase()));
    }
    if (icons.length) out.push(' ', h('span', { class: 'qa' }, icons.map(actBtn)));
    if (c.hint) out.push(' ', h('span', { class: 'hint', title: c.hint }, 'i'));
    return out;
  }

  // Obecné vykreslení libovolné tabulky e-Brokeru
  function genericTable(t) {
    var body = t.rows.filter(function (r) { return !r.sum; }), sums = t.rows.filter(function (r) { return r.sum; });
    if (!body.length && !sums.length) return h('div', { class: 'empty' }, 'Žádné záznamy.');
    var n = Math.max.apply(null, [t.labels.length].concat(t.rows.map(function (r) { return r.cells.length; })));
    var cols = [], full = function (c) { return c && (c.text || c.links.length || c.imgs.length); };
    var flat = !t.rows.some(function (r) { return r.cells.some(function (c) { return c.span > 1; }); });
    var keep = [];
    for (var i = 0; i < n; i++) (function (i) {
      if (flat && !t.rows.some(function (r) { return full(r.cells[i]); })) return;
      keep.push(i);
      var label = t.labels[i] || '';
      // Fio barví zeleně každé kladné číslo; tady jen sloupce, kde znaménko něco říká.
      var signed = /zisk|^výnos$|změna/i.test(label);
      var cs = body.map(function (r) { return r.cells[i]; }).filter(function (c) { return c && c.text; });
      var numeric = cs.length > 0 && cs.filter(function (c) { return c.num != null || c.right; }).length >= cs.length / 2;
      cols.push({
        label: label, right: numeric,
        render: function (r) { var c = r.cells[i]; return c ? cellNode(c, label) : ''; },
        cls: function (r) { var c = r.cells[i]; return c ? (c.sign > 0 && signed ? 'up' : c.sign < 0 ? 'dn' : dateKey(c.text) != null ? 'n mut' : '') : ''; },
        sort: function (r) { var c = r.cells[i]; if (!c) return null; if (c.num != null) return c.num; var d = dateKey(c.text); return d != null ? d : (c.text || c.imgs[0] || null); }
      });
    })(i);
    var foot = sums.length ? h('tfoot', null, sums.map(function (r) {
      return h('tr', null, r.cells.filter(function (c, i) { return !flat || keep.indexOf(i) >= 0; }).map(function (c) {
        return h('td', { colspan: c.span > 1 ? c.span : null, class: (c.num != null || c.right ? 'r ' : '') + (c.sign < 0 ? 'dn' : '') }, c.text);
      }));
    })) : null;
    return dataTable(cols, body, foot);
  }

  function panel(cls, title, body, right) {
    return h('section', { class: 'panel ' + (cls || 'c12') },
      title || right ? h('div', { class: 'ph' }, title ? h('h2', null, title) : null, right ? h('div', { class: 'r' }, right) : null) : null, body);
  }
  function titleNodes(t) {
    return t.titleParts.map(function (p) {
      if (p.text) return p.text + ' ';
      return p.link.text ? [A(p.link, { class: 'link' }, p.link.text), ' '] : p.link.icon ? [h('span', { class: 'qa' }, actBtn(p.link)), ' '] : null;
    });
  }
  function tablePanel(t, cls) {
    return h('section', { class: 'panel ' + (cls || 'c12') },
      t.titleParts.length ? h('div', { class: 'ph' }, h('h2', null, titleNodes(t))) : null,
      h('div', { class: 'pb flush' }, genericTable(t)));
  }

  // Kopie již načteného obrázku grafu (žádný další požadavek na server)
  function chartCopy(img) {
    var box = h('div', { class: 'imgbox' });
    function draw() {
      try {
        var c = document.createElement('canvas');
        c.width = img.naturalWidth; c.height = img.naturalHeight;
        c.getContext('2d').drawImage(img, 0, 0);
        box.replaceChildren(c);
      } catch (e) { box.replaceChildren(h('div', { class: 'empty' }, 'Graf se nepodařilo zobrazit.')); }
    }
    if (img.complete && img.naturalWidth) draw();
    else {
      box.appendChild(h('div', { class: 'empty' }, 'Načítám graf…'));
      img.addEventListener('load', draw, { once: true });
      img.addEventListener('error', function () { box.replaceChildren(h('div', { class: 'empty' }, 'Graf není k dispozici.')); }, { once: true });
    }
    return box;
  }
  // Nový graf z čísel odečtených z obrázku; když odečtení selže, zůstane původní obrázek.
  function chartPanel(ch, cls, title, meta) {
    var orig = chartCopy(ch.img), body = h('div', { class: 'pb' }), mine = null, showOrig = false;
    var sw = h('button', { class: 'link', type: 'button', onclick: function () {
      showOrig = !showOrig;
      sw.textContent = showOrig ? 'Nový graf' : 'Původní graf';
      body.replaceChildren(showOrig ? orig : mine);
    } }, 'Původní graf');
    if (meta && EBX.chart) {
      mine = h('div', null, h('div', { class: 'empty' }, 'Načítám graf…'));
      body.appendChild(mine);
      EBX.chart(ch.img, meta, mine, function () { mine = null; sw.remove(); body.replaceChildren(orig); });
    } else { body.appendChild(orig); sw = null; }
    return panel(cls, title, body, [sw,
      ch.periods.length ? h('div', { class: 'seg' }, ch.periods.map(function (l) { return A(l, { class: l.on ? 'on' : '' }, l.text); })) : null]);
  }

  function treemap(it, x, y, w, hh) {
    if (it.length === 1) return [Object.assign({}, it[0], { x: x, y: y, w: w, h: hh })];
    var t = sum(it, function (i) { return i.val; }), a = 0, i = 0;
    while (i < it.length - 1 && a + it[i].val <= t / 2) { a += it[i].val; i++; }
    if (!i) { a = it[0].val; i = 1; }
    var r = a / t;
    return w >= hh
      ? treemap(it.slice(0, i), x, y, w * r, hh).concat(treemap(it.slice(i), x + w * r, y, w * (1 - r), hh))
      : treemap(it.slice(0, i), x, y, w, hh * r).concat(treemap(it.slice(i), x, y + hh * r, w, hh * (1 - r)));
  }

  function tk(p) {
    var inner = [h('span', { class: 'lg' }, p.sym.replace(/^BA[AB]/, '').slice(0, 4)), h('span', null, h('b', null, p.sym), p.name ? h('small', null, p.name) : null)];
    return p.link ? A(p.link, { class: 'tk' }, inner) : h('div', { class: 'tk' }, inner);
  }
  function positionsTable(pos, perf) {
    var L = pos.list, has = function (k) { return L.some(function (p) { return p[k] != null; }); };
    var mx = Math.max.apply(null, L.map(function (p) { return p.val || 0; }).concat([1]));
    var num = function (k, d, signed) {
      return { right: true, render: function (p) { return p[k] == null ? '' : signed ? sg(p[k], d) : fmt(p[k], d); }, sort: function (p) { return p[k]; }, cls: signed ? function (p) { return cl(p[k]); } : null };
    };
    var cols = [{ label: 'Cenný papír', render: tk, sort: function (p) { return p.sym; }, asc: true }];
    if (has('qty')) cols.push(Object.assign({ label: 'Množství' }, num('qty', 0)));
    if (has('price')) cols.push({ label: 'Kurz', right: true, render: function (p) { return p.priceText; }, sort: function (p) { return p.price; } });
    if (has('chp')) cols.push({ label: 'Dnes %', right: true, render: function (p) { return p.chp == null ? '' : sg(p.chp) + ' %'; }, sort: function (p) { return p.chp; }, cls: function (p) { return cl(p.chp); } });
    if (has('chv')) cols.push(Object.assign({ label: 'Dnes' }, num('chv', 0, true)));
    if (has('val')) cols.push({ label: 'Majetek', right: true, sort: function (p) { return p.val; }, render: function (p) {
      return p.val == null ? '' : [h('b', null, fmt(p.val, 0)), h('span', { class: 'wbar' }, h('i', { style: 'width:' + Math.max(0, p.val / mx * 100).toFixed(1) + '%' }))];
    } });
    if (perf) {
      var pv = function (p, k) { var x = perf.bySym[p.sym]; return x ? x[k] : null; };
      cols.push({ label: 'Zisk', right: true, render: function (p) { var v = pv(p, 'zisk'); return v == null ? '' : sg(v, 0); }, sort: function (p) { return pv(p, 'zisk'); }, cls: function (p) { return cl(pv(p, 'zisk')); } });
      cols.push({ label: 'Výnos', right: true, render: function (p) { var v = pv(p, 'vynos'); return v == null ? '' : sg(v, 1) + ' %'; }, sort: function (p) { return pv(p, 'vynos'); }, cls: function (p) { return cl(pv(p, 'vynos')); } });
    }
    if (has('div')) cols.push(Object.assign({ label: 'Dividendy' }, num('div', 2)));
    if (has('vol')) cols.push(Object.assign({ label: 'Objem tis. ks' }, num('vol', 2)));
    cols.push({ label: '', right: true, render: function (p) {
      return h('span', { class: 'qa' }, p.buy ? actBtn(p.buy) : null, p.sell ? actBtn(p.sell) : null);
    } });
    return dataTable(cols, L);
  }

  // Změna portfolia za období. Období se počítají z křivky zisku přečtené z grafu na stránce Vývoj (přibližně),
  // „Celkem“ je přesně ze součtového řádku téže stránky.
  function perfStats(perf, serie, majetek, noTotal) {
    var out = [], M = perf.majetek || majetek;
    var pct = function (d) { return M && M - d > 0 ? d / (M - d) * 100 : null; };
    if (serie && serie.pts && serie.pts.length > 3) {
      var P = serie.pts, end = P[P.length - 1], ref = new Date(serie.ts || end[0]);
      var at = function (t) {
        if (t <= P[0][0]) return P[0][1];
        for (var i = 1; i < P.length; i++) if (P[i][0] >= t) { var a = P[i - 1], b = P[i]; return a[1] + (b[1] - a[1]) * ((t - a[0]) / ((b[0] - a[0]) || 1)); }
        return end[1];
      };
      var q = serie.res >= 10 ? Math.pow(10, Math.floor(Math.log(serie.res) / Math.LN10)) : 1;
      var back = function (n) { var d = new Date(ref.getTime()); d.setMonth(d.getMonth() - n); return d.getTime(); };
      [['1 měsíc', back(1)], ['3 měsíce', back(3)], ['6 měsíců', back(6)], ['Letos', new Date(ref.getFullYear(), 0, 1).getTime()], ['1 rok', back(12)]].forEach(function (p) {
        if (p[1] < P[0][0] - 5 * 864e5) return;            // portfolio je mladší než období
        var d = Math.round((end[1] - at(p[1])) / q) * q;
        out.push({ l: p[0], v: d, p: pct(d), approx: true, res: serie.res });
      });
    }
    if (perf.zisk != null && !noTotal) out.push({ l: 'Celkem', v: perf.zisk, p: pct(perf.zisk), irr: perf.vynos, total: true });
    return out;
  }
  function statGrid(stats, cur) {
    return h('div', { class: 'stats' }, stats.map(function (s) {
      var tip = s.approx ? 'Rozdíl hodnot v grafu na stránce Vývoj, přesnost asi ±' + fmt(+s.res.toPrecision(2), 0) + ' ' + cur + '. Procenta: změna vůči dnešnímu majetku bez této změny; vklady a výběry během období se nezohledňují.'
        : s.total ? 'Zisk ze stránky Vývoj. Procenta: zisk vůči majetku bez zisku, tedy vůči penězům, které jste čistě vložil.' + (s.irr != null ? ' „Ročně“ je výnos IRR, jak ho počítá Fio.' : '')
        : 'Změna od včerejšího závěru, jak ji uvádí Fio.';
      return h('div', { title: tip }, h('span', { class: 'lbl' }, s.l),
        h('b', { class: cl(s.v) }, (s.approx ? '≈ ' : '') + sg(s.v, 0), h('small', null, ' ' + cur)),
        h('span', { class: 'pc ' + cl(s.v) }, s.p != null ? sg(s.p, s.dp != null ? s.dp : 1) + ' %' : '',
          s.irr != null ? h('i', null, sg(s.irr, 1) + ' % ročně') : null));
    }));
  }

  var perfNote = function (perf) { return perf ? 'Zisk a výnos jsou ze stránky Vývoj, naposledy otevřené v ' + perf.time + '.' : 'Sloupce Zisk a Výnos se doplní po otevření stránky Vývoj.'; };

  // ── Stránky ──────────────────────────────────────────────
  function viewStav(page) {
    var T = page.tables, pos = EBX.positions(T.portfolio_table), L = pos.list.filter(function (p) { return p.val > 0; });
    var inv = sum(pos.list, function (p) { return p.val; }), cash = sum(pos.cash, function (p) { return p.val; });
    var total = pos.sum && pos.sum.val != null ? pos.sum.val : inv + cash;
    var day = pos.sum && pos.sum.chv != null ? pos.sum.chv : sum(pos.list, function (p) { return p.chv; });
    var dayp = pos.sum ? pos.sum.chp : null, cur = (pos.sum && pos.sum.cur) || 'CZK';
    var perf = EBX.cache.get('vyvoj'), divs = sum(pos.list, function (p) { return p.div; });
    var sorted = L.slice().sort(function (a, b) { return b.val - a.val; });
    var tiles = sorted.length ? treemap(sorted, 0, 0, 100, 100) : [];
    var topPos = sorted.slice(0, 6), restVal = sum(sorted.slice(6), function (p) { return p.val; });

    var hero = h('section', { class: 'panel c7 hero' },
      h('div', { class: 'ph' }, h('h2', null, 'Hodnota účtu')),
      h('div', { class: 'pb' },
        h('div', { class: 'big' }, h('span', null, fmt(total, 0)), h('small', null, cur)),
        statGrid([{ l: 'Dnes', v: day, p: dayp, dp: 2 }].concat(perf ? perfStats(perf, EBX.cache.get('vyvoj-serie'), total) : []), cur),
        perf ? null : h('div', { class: 'cx-note' }, 'Změna za měsíc, rok a celkem se doplní po otevření stránky Vývoj.'),
        // Proužek: šest největších pozic (každá svou barvou, stejnou jako tečka u štítku pod ním) a zbytek dohromady.
        sorted.length ? h('div', { class: 'lbl bl' }, 'Největší pozice · podíl na investovaném majetku') : null,
        sorted.length ? h('div', { class: 'bars' }, topPos.map(function (p, i) { return h('i', { class: 'k' + i, style: 'width:' + (p.val / inv * 100).toFixed(2) + '%', title: p.sym + ' · ' + fmt(p.val / inv * 100, 1) + ' %' }); }),
          restVal > 0 ? h('i', { class: 'kr', style: 'width:' + (restVal / inv * 100).toFixed(2) + '%', title: 'Ostatní pozice · ' + fmt(restVal / inv * 100, 1) + ' %' }) : null) : null,
        sorted.length ? h('div', { class: 'row' }, topPos.map(function (p, i) { return h('span', { class: 'chip' }, h('i', { class: 'dot k' + i }), p.sym.replace(/^BA[AB]/, '') + ' ' + fmt(p.val / inv * 100, 1) + ' %'); }),
          restVal > 0 ? h('span', { class: 'chip' }, h('i', { class: 'dot kr' }), (sorted.length - topPos.length) + ' dalších ' + fmt(restVal / inv * 100, 1) + ' %') : null) : null),
      h('div', { class: 'kpis' },
        h('div', null, h('span', { class: 'lbl' }, 'Investováno'), h('b', null, fmt(inv, 0))),
        h('div', null, h('span', { class: 'lbl' }, 'Hotovost'), h('b', null, pos.cash.length ? fmt(cash, 0) : '—')),
        h('div', null, h('span', { class: 'lbl' }, 'Počet pozic'), h('b', null, String(pos.list.length))),
        h('div', null, h('span', { class: 'lbl' }, 'Dividendy'), h('b', { class: divs ? 'up' : '' }, divs ? fmt(divs, 0) : '—'))));

    // Mapa rozložení: plocha = majetek v pozici, barva = dnešní změna, nebo celkový zisk (ze stránky Vývoj).
    var heat = perf && store('ebx-heat') === 'total' ? 'total' : 'day';
    var tm = h('div', { class: 'tm' }), heatSub = h('span', { class: 'sub' }), heatNote = h('div', { class: 'cx-note' });
    var heatBtn = function (mode, text) {
      var off = mode === 'total' && !perf;
      return h('button', { type: 'button', disabled: off ? '' : null, 'data-m': mode, onclick: function () { if (off) return; heat = mode; store('ebx-heat', mode); drawTiles(); },
        title: off ? 'Celkový zisk se bere ze stránky Vývoj. Otevřete ji jednou a vraťte se sem.' : mode === 'total' ? 'Barva podle celkového zisku pozice' : 'Barva podle dnešní změny kurzu' }, text);
    };
    var heatSw = h('div', { class: 'seg' }, heatBtn('day', 'Dnes'), heatBtn('total', 'Celkem'));
    function drawTiles() {
      var total = heat === 'total';
      Array.prototype.forEach.call(heatSw.children, function (b) { b.classList.toggle('on', b.getAttribute('data-m') === heat); });
      heatSub.textContent = total ? 'barva = celkový zisk' : 'barva = dnešní změna';
      heatNote.textContent = total ? 'Zisk a výnos jsou ze stránky Vývoj, naposledy otevřené v ' + perf.time + '.' : '';
      heatNote.hidden = !total;
      tm.replaceChildren.apply(tm, tiles.map(function (t) {
        var pf = total ? perf.bySym[t.sym] : null;
        // síla barvy: dnes podle změny v %, celkem podle výnosu v % (bez něj podle zisku vůči majetku v pozici)
        var v = total ? (pf ? (pf.vynos != null ? pf.vynos : pf.zisk != null && t.val ? pf.zisk / t.val * 100 : null) : null) : t.chp;
        var sgn = total ? (pf && pf.zisk != null ? pf.zisk : v) : t.chp;
        var pct = v == null ? 0 : Math.min(14 + Math.abs(v) * (total ? 0.9 : 42), 72).toFixed(0);
        var text = total ? (pf && pf.zisk != null ? sg(pf.zisk, 0) : '') : (t.chp != null ? sg(t.chp) + ' %' : '');
        var attrs = {
          class: (t.w * t.h < 70 ? 'sm ' : '') + (t.h < 17 ? 'fl ' : '') + (t.w < 13 ? 'nr' : ''),
          title: (t.name || t.sym) + ' · ' + fmt(t.val, 0) + ' ' + cur + (t.chp != null ? ' · dnes ' + sg(t.chp) + ' %' : '') +
            (perf && perf.bySym[t.sym] && perf.bySym[t.sym].zisk != null ? ' · zisk ' + sg(perf.bySym[t.sym].zisk, 0) + ' ' + cur + (perf.bySym[t.sym].vynos != null ? ' (' + sg(perf.bySym[t.sym].vynos, 1) + ' %)' : '') : ''),
          style: 'left:' + t.x + '%;top:' + t.y + '%;width:' + t.w + '%;height:' + t.h + '%;background:' +
            (v == null ? 'var(--panel-2)' : 'color-mix(in oklab,var(--' + ((sgn || 0) >= 0 ? 'up' : 'dn') + ') ' + pct + '%,var(--panel-2))')
        };
        var kids = [h('b', null, t.sym.replace(/^BA[AB]/, '')), h('span', null, text)];
        return t.link ? A(t.link, attrs, kids) : h('a', attrs, kids);
      }));
    }
    if (tiles.length) drawTiles();
    var map = h('section', { class: 'panel c5' },
      h('div', { class: 'ph' }, h('h2', null, 'Rozložení'), tiles.length ? heatSub : null, tiles.length ? h('div', { class: 'r' }, heatSw) : null),
      h('div', { class: 'pb' }, tiles.length ? [tm, heatNote] : h('div', { class: 'empty' }, 'Žádné pozice.')));

    var posPanel = h('section', { class: 'panel c12' },
      h('div', { class: 'ph' }, h('h2', null, T.portfolio_table ? titleNodes(T.portfolio_table) : 'Pozice'), h('div', { class: 'r' }, h('span', { class: 'mut', style: 'font-size:11px' }, perfNote(perf)))),
      h('div', { class: 'pb flush' }, pos.list.length ? positionsTable(pos, perf) : h('div', { class: 'empty' }, 'Žádné pozice.')));

    var cashPanel = pos.cash.length ? panel('', 'Hotovost', h('div', { class: 'pb' }, pos.cash.map(function (c) {
      var code = c.sym.slice(0, 3), own = c.qty != null && code !== cur;
      return h('div', { class: 'li' }, h('span', { class: 'flag' }, code), h('div', { class: 'g' }, h('b', null, c.sym), own ? h('small', { class: 'mut', style: 'display:block;font-size:11px' }, fmt(c.val) + ' ' + cur) : null),
        h('b', { class: 'num' }, fmt(own ? c.qty : c.val), ' ', h('span', { class: 'mut' }, own ? code : cur)));
    }))) : null;

    var rest = page.list.filter(function (t) { return t.id !== 'portfolio_table'; });
    var news = rest.filter(function (t) { return t.id === 'zpravy_table'; })[0];
    var others = rest.filter(function (t) { return t !== news; });
    return [h('div', { class: 'grid' }, hero, map, posPanel,
      others.length ? h('div', { class: 'stack ' + (news || cashPanel ? 'c7' : 'c12') }, others.map(function (t) { return tablePanel(t, ''); })) : null,
      news || cashPanel ? h('div', { class: 'stack ' + (others.length ? 'c5' : 'c12') }, cashPanel, news ? tablePanel(news, '') : null) : null)];
  }

  function viewDetail(page) {
    var first = page.list[0] && !/^graph_cp/.test(page.list[0].id) && page.list[0].id !== 'portfolio_table' ? page.list[0] : null;
    var headText = first ? (first.title || first.rows.map(function (r) { return r.cells.map(function (c) { return c.text; }).join(' '); }).join(' ')) : '';
    var m = headText.match(/^(.*?)\s*\(([^():]*?)\s*:\s*([^)]+?)\)/);
    var name = m ? m[1] : (headText || page.title), market = m ? m[2].replace(/^[\s\/]+/, '') : '', sym = m ? m[3] : ((page.title.match(/\(([^)]+)\)/) || [])[1] || '');
    var acts = first ? first.titleParts.map(function (p) { return p.link; }).filter(Boolean)
      .concat(first.rows.reduce(function (a, r) { return a.concat(r.cells.reduce(function (b, c) { return b.concat(c.links); }, [])); }, [])).filter(function (l) { return l.icon; }) : [];
    var kv = [];
    page.list.forEach(function (t) {
      if (!/^graph_cp_table/.test(t.id) || !t.rows[0]) return;
      t.labels.forEach(function (l, i) { var c = t.rows[0].cells[i]; if (l && c) kv.push({ l: l, c: c }); });
    });
    var get = function (l) { return (kv.filter(function (k) { return k.l === l; })[0] || {}).c; };
    // u pražských titulů se pole jmenuje „Kurz (hloubka trhu)“
    var kurz = get('Kurz') || (kv.filter(function (k) { return /^Kurz\b/.test(k.l); })[0] || {}).c, zm = get('Změna');
    // Kurz chodí jako "čas - cena"; změna jako "částka (procenta)" bez barevné třídy.
    var km = kurz && kurz.text.match(/^(.+?)\s+-\s+(\S.*)$/), price = km ? km[2] : kurz ? kurz.text : '', priceAt = km ? km[1] : '';
    var signOf = function (c) { if (c.sign) return c.sign; var v = EBX.num(c.text.split(/[\s(]/)[0]); return v > 0 ? 1 : v < 0 ? -1 : 0; };
    kv.forEach(function (k) { if (/^Změna/.test(k.l)) k.c = Object.assign({}, k.c, { sign: signOf(k.c) }); });
    if (zm) zm = get('Změna');
    var main = acts.filter(function (l) { return isBuy(l.icon) || isSell(l.icon); }), minor = acts.filter(function (l) { return main.indexOf(l) < 0; });
    var head = h('div', { class: 'dh' },
      h('span', { class: 'lg' }, sym.replace(/^BA[AB]/, '').replace(/\*$/, '').slice(0, 5) || '—'),
      h('div', null, h('div', { class: 'crumb' }, [market, sym].filter(Boolean).join(' · ')), h('h1', null, name || 'Cenný papír')),
      h('div', { class: 'px' }, h('b', null, price || '—'), h('div', null,
        zm && zm.text ? h('span', { class: 'chip ' + (zm.sign > 0 ? 'up' : zm.sign < 0 ? 'dn' : '') }, zm.text) : null,
        priceAt ? h('span', { class: 'mut', style: 'font-size:11px;margin-left:8px' }, 'v ' + priceAt) : null)),
      main.map(function (l) { return h('button', { class: 'btn ' + (isBuy(l.icon) ? 'pri' : 'red'), onclick: function (e) { open(l, e); } }, isBuy(l.icon) ? 'Koupit' : 'Prodat'); }),
      minor.length ? h('span', { class: 'qa' }, minor.map(actBtn)) : null);

    var used = [first].concat(page.list.filter(function (t) { return /^graph_cp_table/.test(t.id); }));
    var rest = page.list.filter(function (t) { return used.indexOf(t) < 0; });
    var pt = page.tables.portfolio_table, pos = pt ? EBX.positions(pt) : null;
    var side = rest.filter(function (t) { return t !== pt; });
    return [head, h('div', { class: 'grid' },
      h('div', { class: 'stack c8' },
        page.charts[0] ? chartPanel(page.charts[0], '', 'Vývoj kurzu', { price: EBX.num(price), priceText: price, at: priceAt, sym: sym, multi: true }) : null,
        kv.length ? panel('', 'Klíčové údaje', h('div', { class: 'pb' }, h('div', { class: 'kv' }, kv.map(function (k) {
          return h('div', null, h('span', { class: 'lbl' }, k.l), h('b', { class: k.c.sign > 0 ? 'up' : k.c.sign < 0 ? 'dn' : '' }, k.c.text || '—'));
        })))) : null,
        pt ? h('section', { class: 'panel' }, h('div', { class: 'ph' }, h('h2', null, titleNodes(pt))),
          h('div', { class: 'pb flush' }, pos.list.length ? positionsTable(pos, null) : genericTable(pt))) : null),
      h('div', { class: 'stack c4' }, side.map(function (t) { return tablePanel(t, ''); })))];
  }

  function viewVyvoj(page) {
    var t = page.tables.portfolio_vyvoj_table, sumRow = t.rows.filter(function (r) { return r.sum; })[0];
    var bySym = {};
    t.rows.forEach(function (r) {
      var s = r.by['Symbol'], z = r.by['Zisk'], v = r.by['Výnos'];
      if (!r.sum && s && s.text && z) bySym[s.text] = { zisk: z.num, vynos: v ? v.num : null };
    });
    var S = function (k) { return sumRow && sumRow.by[k] ? sumRow.by[k] : null; };
    // Vlastní rozsah Od–Do: čísla platí jen pro něj, do mezipaměti pro Přehled nepatří.
    var ranged = /[?&]portf_DAT_(od|do)=[^&]/.test(location.search);
    var perfNow = { time: page.time, ts: Date.now(), bySym: bySym, zisk: S('Zisk') ? S('Zisk').num : null, vynos: S('Výnos') ? S('Výnos').num : null,
      majetek: S('Majetek#2') && S('Majetek#2').num > 0 ? S('Majetek#2').num : null };
    if (!ranged) EBX.cache.set('vyvoj', perfNow);
    var curM = ((sumRow && sumRow.by['Symbol'] ? sumRow.by['Symbol'].text : '').match(/\(([A-Z]{3})\)/) || [])[1] || 'CZK';
    // Panel se změnami za období se ukáže, až když se je podaří dopočítat z grafu; celkový zisk je v kartách nahoře.
    var statsBody = h('div', { class: 'pb' });
    var statsPanel = h('section', { class: 'panel c12', hidden: '' }, h('div', { class: 'ph' }, h('h2', null, 'Změna za období')), statsBody);
    var fillStats = function (serie) {
      var st = perfStats(perfNow, serie, null, true);
      if (!st.length) return;
      var gap = serie.exact || perfNow.zisk == null ? '' : ' Graf končí na ' + fmt(serie.pts[serie.pts.length - 1][1], 0) + ' ' + curM + ', součtový řádek uvádí zisk ' + fmt(perfNow.zisk, 0) + ' ' + curM + '; období jsou rozdíly uvnitř grafu.';
      statsBody.replaceChildren(statGrid(st, curM), h('div', { class: 'cx-note' },
        'Odečteno z grafu vývoje, přesnost asi ±' + fmt(+serie.res.toPrecision(2), 0) + ' ' + curM + '.' + gap +
        ' Procenta jsou vůči dnešnímu majetku bez dané změny a nezohledňují vklady a výběry v období. Přesná čísla za libovolné období dá Fio po zadání Od–Do nahoře.'));
      statsPanel.hidden = false;
    };
    var pctIn = perfNow.zisk != null && perfNow.majetek && perfNow.majetek - perfNow.zisk > 0 ? perfNow.zisk / (perfNow.majetek - perfNow.zisk) * 100 : null;
    var subs = { 'Zisk': pctIn != null ? sg(pctIn, 1) + ' % k vloženým penězům' : null, 'Výnos': 'ročně (IRR podle Fio)' };
    var tips = { 'Zisk': 'Procenta: zisk vůči majetku bez zisku, tedy vůči penězům, které jste čistě vložil.' };
    var cards = [['Majetek na konci', S('Majetek#2')], ['Výnosy (dividendy)', S('Výnosy')], ['Zisk', S('Zisk')], ['Výnos', S('Výnos')]].filter(function (c) { return c[1] && c[1].text; });
    var rest = page.list.filter(function (x) { return x !== t && x.rows.length; });
    var chartT = page.charts[0] ? page.charts[0].img.closest('table.data_table') : null;
    // Graf vývoje začíná na nule a končí na zisku ze součtového řádku: když poslední bod sedí, popíše se jako Zisk.
    var zk = S('Zisk'), vMeta = { zero: true, label: 'Hodnota', aria: 'Graf vývoje portfolia' };
    if (zk && zk.text && isFinite(zk.num)) vMeta = { zero: true, price: zk.num, priceText: zk.text, label: 'Zisk', labelAlt: 'Hodnota', aria: 'Graf vývoje portfolia' };
    // Křivka zisku v čase. Graf Fio nemusí končit přesně na zisku ze součtového řádku (bývá o pár procent jinde);
    // bere se, když končí poblíž. Období se pak počítají jako rozdíly uvnitř grafu.
    vMeta.onData = function (m, pinned) {
      if (ranged || perfNow.zisk == null || !m.time || !m.time.ms) return;
      var lastV = m.pts[m.pts.length - 1].v;
      if (!pinned && Math.abs(lastV - perfNow.zisk) > Math.max(m.res * 2.5, Math.abs(perfNow.zisk) * 0.15)) return;
      var serie = { ts: perfNow.ts, res: m.res, exact: !!pinned, pts: m.pts.map(function (p) { return [Math.round(m.time.ms(p.x)), Math.round(p.v * 100) / 100]; }) };
      EBX.cache.set('vyvoj-serie', serie);
      fillStats(serie);
    };
    rest = rest.filter(function (x) { return x.el !== chartT; });
    return [h('div', { class: 'grid' },
      cards.map(function (c) {
        var tone = c[1].sign < 0 ? 'dn' : c[1].sign > 0 && /^(Zisk|Výnos)$/.test(c[0]) ? 'up' : '';
        return h('section', { class: 'panel c3 kcard', title: tips[c[0]] || null }, h('span', { class: 'lbl' }, c[0]), h('b', { class: tone }, c[1].text),
          subs[c[0]] ? h('small', { class: c[0] === 'Zisk' ? tone : 'mut' }, subs[c[0]]) : null);
      }),
      statsPanel,
      page.charts[0] ? chartPanel(page.charts[0], rest.length ? 'c5' : 'c12', 'Vývoj portfolia', vMeta) : null,
      rest.length ? h('div', { class: 'stack ' + (page.charts[0] ? 'c7' : 'c12') }, rest.map(function (x) { return tablePanel(x, ''); })) : null,
      tablePanel(t, 'c12'))];
  }

  function viewPenize(page) {
    var t = page.tables.penize_table, ok = t.keys.indexOf('Měna') >= 0 && t.keys.indexOf('Celkem') >= 0;
    if (!ok) return viewGeneric(page);
    var rows = t.rows.filter(function (r) { return !r.sum && r.by['Měna'] && r.by['Měna'].text; });
    var fields = ['Kupní síla', 'V nákupech', 'V prodejích', 'Na cestě', 'Peníze k výběru'].filter(function (k) { return t.keys.indexOf(k) >= 0; });
    var cards = rows.map(function (r) {
      var acts = r.cells.reduce(function (a, c) { return a.concat(c.links.filter(function (l) { return l.icon; })); }, []);
      return h('section', { class: 'panel c3' },
        h('div', { class: 'ph' }, h('span', { class: 'flag' }, r.by['Měna'].text.slice(0, 3)), h('h2', null, r.by['Měna'].text)),
        h('div', { class: 'pb' }, h('div', { class: 'big m', style: 'margin:0 0 6px' }, h('span', null, r.by['Celkem'].text || '0,00')),
          fields.map(function (k) { return h('div', { class: 'li' }, h('div', { class: 'g mut' }, k), h('b', { class: 'num' }, (r.by[k] && r.by[k].text) || '—')); }),
          acts.length ? h('div', { class: 'qa wrap' }, acts.map(actBtn)) : null));
    });
    var rest = page.list.filter(function (x) { return x !== t; });
    return [h('div', { class: 'grid' }, cards, rest.map(function (x, i) { return tablePanel(x, rest.length === 2 ? (i ? 'c8' : 'c4') : 'c12'); }))];
  }

  function viewGeneric(page) {
    return [h('div', { class: 'grid' }, page.list.length ? page.list.map(function (t) { return tablePanel(t, 'c12'); })
      : panel('c12', null, h('div', { class: 'pb empty' }, 'Na této stránce nejsou žádné tabulky. Původní zobrazení otevřete tlačítkem „Původní“ vlevo dole.')))];
  }

  // ── Kostra ───────────────────────────────────────────────
  var MAIN = [[/e-portfolio\.cgi/, 'pie', 'Portfolio', 'e-portfolio.cgi'], [/e-pokyny\.cgi/, 'list', 'Pokyny', 'e-pokyny.cgi'], [/e-obchody\.cgi/, 'swap', 'Obchody', 'e-obchody.cgi'], [/e-penize\.cgi/, 'cash', 'Peníze', 'e-penize.cgi'], [/e-ipos\.cgi/, 'star', 'Úpisy', 'e-ipos.cgi']];
  var TITLES = { stav: 'Přehled', vyvoj: 'Výkonnost', pokyny: 'Pokyny', obchody: 'Obchody', penize: 'Peníze' };

  EBX.render = function (page, api) {
    var here = location.pathname;
    var nav = [h('div', { class: 'sec' }, 'e-Broker')];
    MAIN.forEach(function (m) {
      var l = page.mainNav.filter(function (x) { return m[0].test(x.href); })[0] || { href: m[3], text: m[2] };
      var on = page.mainNav.some(function (x) { return x.on; }) ? !!l.on : m[0].test(here);
      nav.push(A(l, { class: on ? 'on' : '' }, icon(m[1]), h('span', null, l.text || m[2])));
      if (on) page.subNav.forEach(function (s) { nav.push(A(s, { class: 'sub' + (s.on ? ' on' : '') }, h('span', null, s.text))); });
    });
    var extra = page.topLinks.filter(function (l) { return /e-(gsetting|smlouvy|zpravy|vypisy|fio_servis)\.cgi|pruvodce/.test(l.href) && l.text; });
    var logout = page.topLinks.filter(function (l) { return /e-logout\.cgi/.test(l.href); })[0];
    if (extra.length || logout) nav.push(h('div', { class: 'sec' }, 'Původní stránky Fio'));
    extra.forEach(function (l) { nav.push(A(l, null, icon('dot'), h('span', null, l.text))); });
    if (logout) nav.push(A(logout, null, icon('out'), h('span', null, logout.text || 'Odhlášení')));

    var acctName = (page.portfolios.filter(function (p) { return p.on; })[0] || page.portfolios[0] || {}).text || '';
    var rail = h('aside', { class: 'rail' },
      h('div', { class: 'brand' }, h('div', { class: 'mark' }, h('b', null, 'eB')), h('div', null, h('div', { class: 'name' }, 'e‑Broker'), h('div', { class: 'tag' }, 'neoficiální vzhled'))),
      h('nav', { class: 'nav' }, nav),
      h('div', { class: 'foot' },
        page.portfolios.length > 1 ? h('select', { class: 'btn sec', style: 'width:100%;font-weight:600', onchange: function (e) { if (e.target.value) location.href = e.target.value; } },
          h('option', { value: '' }, 'Přepnout portfolio…'), page.portfolios.map(function (p) { return h('option', { value: p.href }, (p.on ? '✓ ' : '') + p.text); })) : null,
        h('div', { class: 'switch' },
          h('button', { title: 'Vrátit původní vzhled e-Brokeru', onclick: api.turnOff }, icon('back'), h('span', null, 'Původní')),
          h('button', { title: 'Přepnout světlý / tmavý režim', onclick: api.toggleTheme }, icon(api.theme() === 'dark' ? 'sun' : 'moon'), h('span', null, api.theme() === 'dark' ? 'Světlý' : 'Tmavý')),
          h('button', { class: 'wide' + (api.keep() ? ' on' : ''), 'aria-pressed': api.keep() ? 'true' : 'false', onclick: api.toggleKeep,
            title: 'Dokud s aplikací pracujete, stránka se v klidné chvíli sama obnoví, aby vás e-Broker neodhlásil. Když od počítače odejdete, odhlášení Fio proběhne jako dřív.' },
            icon('reload'), h('span', null, 'Udržovat přihlášení: ' + (api.keep() ? 'zap.' : 'vyp.')))),
        h('div', { class: 'acct' }, h('div', { class: 'av' }, (page.user || '?').slice(0, 2).toUpperCase()), h('div', null, h('b', null, page.user || 'Přihlášen'), acctName ? h('small', null, acctName) : null))));

    var go = null;
    if (page.goForm) {
      var inp = h('input', { placeholder: 'Jdi na CP (symbol)', autocomplete: 'off', spellcheck: 'false' });
      go = h('form', { class: 'go', onsubmit: function (e) {
        e.preventDefault();
        var v = inp.value.trim(); if (!v) return;
        page.goForm.querySelector('input[name="jdi_na_cenina"]').value = v;
        page.goForm.submit();
      } }, icon('search'), inp);
    }
    var top = h('header', { class: 'top' },
      h('div', { class: 'tape' }, page.indices.map(function (i) { return h('span', { class: 'it' }, h('b', null, i.name), h('span', null, i.value), h('span', { class: cl(i.ch) }, sg(i.ch) + ' %')); })),
      page.time ? h('span', { class: 'stamp' }, 'Data z ' + page.time) : null,
      go,
      h('button', { class: 'btn sec', title: 'Načíst stránku znovu', onclick: function () { EBX.reload(); } }, icon('reload'), 'Obnovit'));

    var body = page.type === 'stav' ? viewStav(page) : page.type === 'detail' ? viewDetail(page) : page.type === 'vyvoj' ? viewVyvoj(page)
      : page.type === 'penize' ? viewPenize(page) : viewGeneric(page);
    var filters = page.filterForms.length ? h('div', { class: 'filters' }, page.filterForms.map(function (f) {
      var c = f.cloneNode(true);
      Array.prototype.forEach.call(c.querySelectorAll('br'), function (b) { b.replaceWith(' '); });
      return c;
    })) : null;
    var head = page.type === 'detail' ? (filters ? h('div', { class: 'vh' }, h('div', { class: 'act' }, filters)) : null)
      : h('div', { class: 'vh' }, h('div', null, h('div', { class: 'crumb' }, page.title), h('h1', null, TITLES[page.type] || page.title)), h('div', { class: 'act' }, filters));

    var app = h('div', { class: 'app' }, rail, h('div', { class: 'main' }, top,
      h('main', { class: 'view' }, head, body, page.notes.map(function (n) { return h('p', { class: 'note' + (/Údaje uvedené/.test(n) ? ' w' : '') }, n); }))));
    notice = null;
    if (store('ebx-notice') !== '1') app.appendChild(firstRun(api));
    return app;
  };

  // Úvodní upozornění: ukáže se, dokud ho uživatel jednou nepotvrdí. Jde zavřít jen jedním ze dvou tlačítek.
  function firstRun(api) {
    var ok = h('button', { class: 'btn pri', type: 'button', onclick: function () { store('ebx-notice', '1'); notice.remove(); notice = null; } }, 'Rozumím, pokračovat');
    notice = h('div', { class: 'fr', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ebx-fr-t' },
      h('div', { class: 'fr-p' },
        h('span', { class: 'chip wr' }, 'Experimentální verze'),
        h('h2', { id: 'ebx-fr-t' }, 'Než začnete'),
        h('ul', null,
          h('li', null, h('b', null, 'Tohle je experimentální rozšíření.'), ' Není od Fio banky a Fio ho neschválila. Může zobrazit údaj špatně nebo přestat fungovat, když Fio stránky změní.'),
          h('li', null, h('b', null, 'Za nic neručíme.'), ' Ani za správnost zobrazených čísel, ani za škodu vzniklou používáním. Používáte ho na vlastní odpovědnost.'),
          h('li', null, h('b', null, 'Na zkoušení použijte demo účet.'), ' Fio ho nabízí zdarma: ',
            h('a', { class: 'link', href: 'https://www.fio.cz/akcie-investice/e-broker/demo-e-broker', target: '_blank', rel: 'noopener noreferrer' }, 'demo e-Broker'),
            '. Na skutečném účtu si před odesláním pokynu vždy přečtěte potvrzení Fio.')),
        h('div', { class: 'fr-a' }, ok,
          h('button', { class: 'btn sec', type: 'button', onclick: function () { notice = null; api.turnOff(); } }, 'Zůstat u původního vzhledu')),
        h('p', { class: 'fr-n' }, 'Původní vzhled jde kdykoli vrátit tlačítkem Původní vlevo dole.')));
    setTimeout(function () { try { ok.focus(); } catch (e) {} }, 0);
    return notice;
  }

  EBX.h = h;
})();
