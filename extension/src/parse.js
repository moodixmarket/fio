// Čtení dat z původní stránky e-Brokeru. Nic nemění, jen čte DOM.
var EBX = (typeof EBX !== 'undefined' && EBX) || {};

(function () {
  'use strict';

  var HIDDEN = '[style*="display:none"],[style*="display: none"]';
  var clean = function (s) { return String(s == null ? '' : s).replace(/[\s\u00a0]+/g, ' ').trim(); };

  // Viditelný text prvku: bez skriptů, výběrových polí a skrytých částí, <br> jako mezera.
  function textOf(el) {
    if (!el.querySelector('script,style,select,br,[style*="display"]')) return clean(el.textContent);
    var c = el.cloneNode(true);
    Array.prototype.forEach.call(c.querySelectorAll('script,style,select,' + HIDDEN), function (n) { n.remove(); });
    Array.prototype.forEach.call(c.querySelectorAll('br'), function (b) { b.replaceWith(' '); });
    return clean(c.textContent);
  }

  // "23 391,98" → 23391.98, "-0,11%" → -0.11, jinak null
  EBX.num = function (s) {
    s = String(s == null ? '' : s).replace(/[\s\u00a0]/g, '').replace('%', '').replace(',', '.');
    return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(s) ? parseFloat(s) : null;
  };

  function parseLink(a) {
    var img = a.querySelector('img');
    var oc = a.getAttribute('onclick') || '';
    var m = oc.match(/okno\w*\(\s*(\d+)\s*,\s*(\d+)/);
    return {
      href: a.href,
      text: clean(a.textContent),
      icon: img ? clean(img.alt || img.title) : '',
      target: a.target || '',
      popup: m ? { w: +m[1], h: +m[2] } : null
    };
  }

  function parseCell(td) {
    var kurz = td.querySelector('.kurz');
    var text = kurz ? clean(kurz.textContent) : textOf(td);
    var cls = ' ' + td.className + ' ';
    return {
      text: text,
      num: EBX.num(text),
      links: Array.prototype.map.call(td.querySelectorAll('a[href]'), parseLink),
      imgs: Array.prototype.filter.call(td.querySelectorAll('img'), function (i) { return !i.closest('a'); })
        .map(function (i) { return clean(i.alt || i.title); }).filter(Boolean),
      hint: Array.prototype.map.call(td.querySelectorAll(HIDDEN), function (n) { return clean(n.textContent); }).filter(Boolean).join(' '),
      sign: cls.indexOf(' pos ') >= 0 ? 1 : cls.indexOf(' neg ') >= 0 ? -1 : 0,
      right: cls.indexOf(' r ') >= 0,
      sum: cls.indexOf(' sum ') >= 0,
      span: td.colSpan || 1
    };
  }

  function parseTable(table, idx) {
    var trs = Array.prototype.filter.call(table.rows, function (r) { return r.closest('table') === table; });
    var titleTr = trs.filter(function (r) { return /(^|\s)title_row/.test(r.className); })[0];
    var colTrs = trs.filter(function (r) { return r.classList.contains('col_row'); });
    var colTr = colTrs[colTrs.length - 1];
    var labels = colTr ? Array.prototype.map.call(colTr.cells, textOf) : [];
    var seen = {};
    var keys = labels.map(function (l) { seen[l] = (seen[l] || 0) + 1; return seen[l] > 1 ? l + '#' + seen[l] : l; });
    // Data jsou až za řádkem se záhlavím sloupců; řádky před ním jsou nadpisy skupin.
    var from = colTr ? trs.indexOf(colTr) + 1 : 0;
    var rows = trs.slice(from).filter(function (r) { return r !== titleTr && r.cells.length; }).map(function (r) {
      var cells = Array.prototype.map.call(r.cells, parseCell), by = {}, ci = 0;
      cells.forEach(function (c) { if (keys[ci] != null && !(keys[ci] in by)) by[keys[ci]] = c; ci += c.span; });
      // Třída "sum" na jediné buňce znamená jen tučné písmo; součtový řádek jich má víc.
      return { cells: cells, by: by, sum: cells.filter(function (c) { return c.sum; }).length >= 2 };
    }).filter(function (r) {
      return r.cells.some(function (c) { return c.text || c.links.length || c.imgs.length; });
    });
    var parts = [];
    (function walk(node) {
      Array.prototype.forEach.call(node.childNodes, function (n) {
        if (n.nodeType === 3) { var t = clean(n.textContent); if (t) parts.push({ text: t }); }
        else if (n.nodeType === 1) {
          if (/^(SCRIPT|STYLE|SELECT|IMG)$/.test(n.tagName) || n.matches(HIDDEN)) return;
          // Blok s výběrovým polem (např. "Refresh:") je ovládací prvek, ne nadpis.
          if (Array.prototype.some.call(n.children, function (c) { return c.tagName === 'SELECT'; })) return;
          if (n.tagName === 'A' && n.getAttribute('href') != null) parts.push({ link: parseLink(n) });
          else walk(n);
        }
      });
    })(titleTr || document.createDocumentFragment());
    return {
      id: table.id || 't' + idx,
      title: parts.filter(function (p) { return p.text; }).map(function (p) { return p.text; }).join(' '),
      titleParts: parts,
      labels: labels, keys: keys, rows: rows, el: table
    };
  }

  function links(doc, sel) {
    return Array.prototype.map.call(doc.querySelectorAll(sel), parseLink).filter(function (l) { return l.text || l.icon; });
  }

  EBX.readPage = function (doc) {
    var page = { tables: {}, list: [] };
    Array.prototype.forEach.call(doc.querySelectorAll('table.data_table'), function (t, i) {
      var p = parseTable(t, i);
      page.list.push(p);
      if (!page.tables[p.id]) page.tables[p.id] = p;
    });
    var T = page.tables;
    page.type =
      T.portfolio_vyvoj_table ? 'vyvoj' :
      T.graph_cp_table1 ? 'detail' :
      T.portfolio_table ? 'stav' :
      T.pokyny_full_table ? 'pokyny' :
      T.obchody_full_table ? 'obchody' :
      T.penize_table ? 'penize' : 'other';

    var tm = doc.title.match(/^(.*?)(?:\s+-\s+(\S+))?\s+-\s+(\d\d:\d\d:\d\d)\s*$/);
    page.title = tm ? tm[1] : doc.title;
    page.user = tm && tm[2] ? tm[2] : '';
    page.time = tm ? tm[3] : '';

    var navLinks = function (sel) {
      // Rozbalovací nabídky (.popup) opakují podmenu, do hlavní navigace nepatří.
      return Array.prototype.filter.call(doc.querySelectorAll(sel), function (a) { return !a.closest('.popup'); }).map(function (a) {
        var l = parseLink(a);
        var box = a.closest('.menu-item, .menu-item-selected') || a;
        l.on = /selected/.test(box.className);
        return l;
      }).filter(function (l) { return l.text; });
    };
    page.mainNav = navLinks('#main-menu a[href]');
    page.subNav = navLinks('#sub-menu a[href]');
    // Podmenu nemá v HTML označenou aktuální položku, určí se z parametru menu.
    if (!page.subNav.some(function (s) { return s.on; })) {
      var cur = new URLSearchParams(location.search).get('menu');
      if (cur == null) cur = { stav: '0', detail: '1', vyvoj: '2' }[page.type];
      page.subNav.forEach(function (s) { var m = s.href.match(/[?&]menu=(\d+)/); s.on = !!m && m[1] === cur; });
    }
    page.topLinks = links(doc, '.top-menu a[href]');
    page.portfolios = Array.prototype.map.call(doc.querySelectorAll('#portf_list a[href]'), function (a) {
      var l = parseLink(a), prev = a.previousElementSibling;
      l.on = !!prev && prev.tagName === 'IMG';
      return l;
    });

    // Indexy v hlavičce: název + hodnota, pod tím čas + změna v %. Přeškrtnutý název = zavřený trh.
    page.indices = [];
    Array.prototype.forEach.call(doc.querySelectorAll('.top-menu td.index, .top-menu .top-menu-item'), function (el) {
      var L = el.querySelectorAll('.f-left'), R = el.querySelectorAll('.f-right'), name, value, pct;
      if (L.length && R.length >= 2) { name = clean(L[0].textContent); value = clean(R[0].textContent); pct = clean(R[1].textContent); }
      else {
        var txt = clean(el.textContent), p = txt.match(/-?\d+,\d+\s?%/), n = txt.match(/^[^\d\s-]+/);
        if (!p || !n) return;
        var v = txt.replace(p[0], ' ').replace(n[0], ' ').match(/\d[\d \u00a0]*,\d\d/);
        if (!v) return;
        name = n[0]; value = clean(v[0]); pct = p[0];
      }
      if (!name || EBX.num(pct) == null) return;
      page.indices.push({ name: name, value: value, ch: EBX.num(pct), closed: !!L.length && /line-through/.test(L[0].getAttribute('style') || '') });
    });

    page.goForm = (doc.querySelector('input[name="jdi_na_cenina"]') || {}).form || null;
    page.filterForms = Array.prototype.filter.call(doc.querySelectorAll('#main-left form'), function (f) {
      return f !== page.goForm && !f.querySelector('input[name="Find_Ticker"]') &&
        f.querySelector('input:not([type=hidden]), select');
    });

    page.charts = Array.prototype.map.call(doc.querySelectorAll('img[src*="e-graph"]'), function (img) {
      var box = img.closest('td, div, p') || img.parentNode;
      var around = box.closest('table') || box;
      var as = Array.prototype.filter.call(around.querySelectorAll('a[href]'), function (a) { return /^\d+\s?[DMR]$/i.test(clean(a.textContent)); });
      var anyNormal = as.some(function (a) { return /normal/.test(a.getAttribute('style') || ''); });
      return { img: img, periods: as.map(function (a) {
        var l = parseLink(a);
        l.on = anyNormal && !/normal/.test(a.getAttribute('style') || '');
        return l;
      }) };
    });

    var txt = doc.body ? doc.body.textContent : '';
    page.notes = [];
    (txt.match(/Kurzy a objemy [^.\n]{3,60}? zpožděny o \d+ minut/g) || []).forEach(function (n) {
      n = clean(n); if (page.notes.indexOf(n) < 0) page.notes.push(n);
    });
    var warn = txt.match(/Údaje uvedené ve vývoji portfolia[^\n]*?operace\./);
    if (warn) page.notes.push(clean(warn[0]));

    return page;
  };

  // Pozice z tabulky #portfolio_table (Stav i seznam na stránce Investice)
  EBX.positions = function (t) {
    if (!t) return { list: [], cash: [], sum: null };
    var n = function (r, a, b) { var c = r.by[a] || (b && r.by[b]); return c ? c.num : null; };
    var out = { list: [], cash: [], sum: null };
    t.rows.forEach(function (r) {
      if (r.sum) {
        var cur = r.cells.map(function (c) { return (c.text.match(/\(([A-Z]{3})\)/) || [])[1]; }).filter(Boolean)[0];
        out.sum = { val: n(r, 'Majetek'), chv: n(r, 'Změna proti close'), chp: n(r, 'Změna proti close v %', 'Změna v %'), cur: cur || '' };
        return;
      }
      var all = r.cells.reduce(function (a, c) { return a.concat(c.links); }, []);
      var symC = r.by['Symbol'], nameC = r.by['Název CP'];
      var sym = symC ? symC.text : '';
      if (!sym) return;
      var p = {
        sym: sym, name: nameC ? nameC.text : '',
        link: symC.links[0] || (nameC && nameC.links[0]) || null,
        qty: n(r, 'Množství'), price: n(r, 'Kurz'), priceText: r.by['Kurz'] ? r.by['Kurz'].text : '',
        chp: n(r, 'Změna proti close v %', 'Změna v %'), chv: n(r, 'Změna proti close'),
        val: n(r, 'Majetek'), vol: n(r, 'Objem v tis. ks.'), div: n(r, 'Dividendy'),
        buy: all.filter(function (l) { return /pokyn_univ/.test(l.href) && /smer=1(&|$)/.test(l.href); })[0] || null,
        sell: all.filter(function (l) { return /pokyn_univ/.test(l.href) && /smer=-1(&|$)/.test(l.href); })[0] || null
      };
      if (!p.buy && !p.sell && /^(CZK|EUR|USD|PLN|HUF|GBP|CHF)(\b|\()/.test(sym)) out.cash.push(p); else out.list.push(p);
    });
    return out;
  };

  EBX.clean = clean;
})();
