// Graf: e-Broker posílá graf jen jako obrázek. Tady se z už načteného obrázku odečtou osy, popisky a křivka
// (žádný další požadavek na server) a vykreslí se vlastní graf. Když se odečtení nepovede, zůstane původní obrázek.
var EBX = (typeof EBX !== 'undefined' && EBX) || {};

(function () {
  'use strict';

  // Písmo popisků os má pevné bitmapy 5×7 bodů (ověřeno na živých grafech).
  var GLYPH = {
    '0': ['.###.', '##.##', '#...#', '#...#', '#...#', '##.##', '.###.'],
    '1': ['###..', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'],
    '2': ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
    '3': ['.###.', '#...#', '....#', '.###.', '....#', '#...#', '.###.'],
    '4': ['..##.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
    '5': ['####.', '#....', '####.', '...##', '....#', '...##', '####.'],
    '6': ['..###', '.#...', '#....', '####.', '#...#', '#...#', '.###.'],
    '7': ['#####', '....#', '...#.', '...#.', '..#..', '..#..', '.#...'],
    '8': ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
    '9': ['.###.', '#...#', '#...#', '.####', '....#', '...#.', '###..']
  };
  EBX.GLYPH = GLYPH;

  function matchGlyph(at) {
    var best = null, bd = 99, second = 99;
    for (var ch in GLYPH) {
      var g = GLYPH[ch], dist = 0;
      for (var r = 0; r < 7; r++) for (var c = 0; c < 5; c++) if ((g[r].charAt(c) === '#') !== !!at(r, c)) dist++;
      if (dist < bd) { second = bd; bd = dist; best = ch; } else if (dist < second) second = dist;
    }
    return bd <= 3 && second > bd ? best : null;
  }
  function median(a) { var s = a.slice().sort(function (x, y) { return x - y; }); return s.length ? s[Math.floor(s.length / 2)] : 0; }

  // d = RGBA body obrázku. Vrací souřadnice a hodnoty; při čemkoli nečekaném vyhodí chybu.
  // opt.second: graf smí obsahovat druhou, zelenou křivku (pražské tituly mají BCPPX modře a RM-Systém zeleně).
  function digitize(d, W, H, opt) {
    var second = !!(opt && opt.second);
    function inb(x, y) { return x >= 0 && y >= 0 && x < W && y < H; }
    function dark(x, y) { if (!inb(x, y)) return false; var i = (y * W + x) * 4; return d[i] < 100 && d[i + 1] < 100 && d[i + 2] < 100; }
    function blue(x, y) { var i = (y * W + x) * 4; return d[i + 2] - d[i]; }
    function inkGrid(xa, ya, xb, yb) {
      var w = xb - xa + 1, hh = yb - ya + 1, v = new Uint8Array(w * hh), mx = 0, x, y, i, k;
      for (y = 0; y < hh; y++) for (x = 0; x < w; x++) {
        i = ((ya + y) * W + xa + x) * 4; k = 255 - Math.min(d[i], d[i + 1], d[i + 2]);
        v[y * w + x] = k; if (k > mx) mx = k;
      }
      var th = Math.max(60, mx * 0.5);
      return { w: w, h: hh, at: function (px, py) { return px >= 0 && py >= 0 && px < w && py < hh && v[py * w + px] >= th; } };
    }

    // 1) Svislá osa: sloupec s nejvíc tmavými body v levé polovině; její souvislé úseky jsou panely (kurz, objem).
    var ax = -1, best = 0, x, y, n;
    for (x = 3; x < W / 2; x++) { n = 0; for (y = 0; y < H; y++) if (dark(x, y)) n++; if (n > best) { best = n; ax = x; } }
    if (best < 30) throw new Error('nenalezena svislá osa');
    var runs = [], s = -1;
    for (y = 0; y <= H; y++) {
      var on = y < H && dark(ax, y);
      if (on && s < 0) s = y;
      if (!on && s >= 0) { if (y - s >= 12) runs.push({ a: s, b: y - 1 }); s = -1; }
    }
    if (!runs.length) throw new Error('nenalezen panel grafu');
    var P = runs[0], V = runs[1] || null;

    // 2) Značky na svislé ose a jejich popisky.
    function readY(t) {
      var ya = Math.max(0, t - 5), g = inkGrid(0, ya, ax - 4, Math.min(H - 1, t + 5));
      var blobs = [], cur = null, cx, cy;
      for (cx = 0; cx <= g.w; cx++) {
        var any = false, top = -1, bot = -1;
        if (cx < g.w) for (cy = 0; cy < g.h; cy++) if (g.at(cx, cy)) { any = true; if (top < 0) top = cy; bot = cy; }
        if (any) { if (!cur) { cur = { x0: cx, x1: cx, top: top, bot: bot }; blobs.push(cur); } else { cur.x1 = cx; cur.top = Math.min(cur.top, top); cur.bot = Math.max(cur.bot, bot); } }
        else cur = null;
      }
      var digits = blobs.filter(function (b) { return b.x1 - b.x0 >= 2; });
      if (!digits.length) return null;
      var top0 = Math.min.apply(null, digits.map(function (b) { return b.top; })), out = '';
      for (var i = 0; i < blobs.length; i++) {
        var b = blobs[i], w = b.x1 - b.x0 + 1;
        // znaménko minus: krátká vodorovná čárka uprostřed výšky číslic, jen na začátku
        if (i === 0 && blobs.length > 1 && w >= 2 && w <= 5 && b.bot - b.top <= 1 && b.top >= top0 + 2 && b.bot <= top0 + 4) out += '-';
        else if (w >= 3) {
          if (w > 5) return null;
          var ch = matchGlyph(function (r, c) { return g.at(b.x0 + c, top0 + r); });
          if (!ch) return null;
          out += ch;
        } else if (b.top >= top0 + 5) out += ',';
        else return null;
      }
      if (!/^-?\d+(,\d+)?$/.test(out)) return null;
      return { v: parseFloat(out.replace(',', '.')), dec: out.indexOf(',') < 0 ? 0 : out.length - out.indexOf(',') - 1 };
    }
    function ticksOf(run) {
      var t = [];
      for (var yy = run.a; yy <= run.b; yy++) if (dark(ax - 1, yy) && dark(ax - 2, yy) && dark(ax - 3, yy)) t.push({ y: yy, lab: readY(yy) });
      return t;
    }
    // Popisky tvoří aritmetickou řadu: krok určí většina, chybějící nebo špatně přečtené se dopočítají.
    function fit(ticks) {
      var known = [], i, j, k;
      ticks.forEach(function (t, idx) { if (t.lab) known.push({ i: idx, v: t.lab.v }); });
      if (known.length < 2) return null;
      var cnt = {}, step = null, bestC = 0;
      for (i = 0; i < known.length; i++) for (j = i + 1; j < known.length; j++) {
        k = ((known[i].v - known[j].v) / (known[j].i - known[i].i)).toPrecision(9);
        cnt[k] = (cnt[k] || 0) + 1;
        if (cnt[k] > bestC) { bestC = cnt[k]; step = +k; }
      }
      if (!(step > 0)) return null;
      var ref = null, agree = 0;
      known.forEach(function (a) {
        var c = known.filter(function (b) { return Math.abs(b.v - (a.v - (b.i - a.i) * step)) < step * 1e-3; }).length;
        if (c > agree) { agree = c; ref = a; }
      });
      if (agree < 2 || agree < known.length * 0.6) return null;
      var sx = 0, sy = 0, sxx = 0, sxy = 0, m = ticks.length, dec = 0;
      ticks.forEach(function (t, idx) {
        t.v = ref.v - (idx - ref.i) * step;
        sx += t.y; sy += t.v; sxx += t.y * t.y; sxy += t.y * t.v;
        if (t.lab) dec = Math.max(dec, t.lab.dec);
      });
      var bb = (m * sxy - sx * sy) / (m * sxx - sx * sx), aa = (sy - bb * sx) / m;
      return { a: aa, b: bb, step: step, dec: dec, at: function (py) { return aa + bb * py; } };
    }
    var pTicks = ticksOf(P), pf = fit(pTicks);
    if (!pf) throw new Error('nepřečteny popisky osy kurzu');

    // 3) Vodorovná osa: čára pod panelem kurzu, značky pod ní a otočené popisky.
    var xa = -1, xl = ax + 3, xr = W - 6;
    for (y = P.b + 1; y <= Math.min(H - 1, P.b + 8) && xa < 0; y++) {
      n = 0; for (x = ax; x < W; x++) if (dark(x, y)) n++;
      if (n >= (W - ax) * 0.5) xa = y;
    }
    if (xa < 0) throw new Error('nenalezena vodorovná osa');
    for (x = ax + 1; x < W; x++) if (dark(x, xa)) { xl = x; break; }
    for (x = W - 1; x > ax; x--) if (dark(x, xa)) { xr = x; break; }
    var yEnd = V ? V.a - 9 : H - 1;
    // Otočený popisek se čte po řádcích zdola nahoru. Číslice má 5 řádků; lomítko (3 řádky) navazuje na číslici
    // pod sebou bez mezery, proto se nedělí podle prázdných řádků, ale zkouší se znak po znaku.
    function readX(t) {
      var g = inkGrid(Math.max(0, t - 4), xa + 4, Math.min(W - 1, t + 5), yEnd), rows = [], gx, gy, left = 99;
      for (gy = 0; gy < g.h; gy++) {
        var x0 = -1, x1 = -1, c = 0;
        for (gx = 0; gx < g.w; gx++) if (g.at(gx, gy)) { if (x0 < 0) x0 = gx; x1 = gx; c++; }
        rows.push({ n: c, x0: x0, x1: x1 });
        if (c && x0 < left) left = x0;
      }
      var out = '', y = g.h - 1;
      var blank = function (r) { return r < 0 || !rows[r].n; };
      while (y >= 0) {
        if (!rows[y].n) { y--; continue; }
        var ch = y >= 4 ? matchGlyph(function (r, c2) { return g.at(left + r, y - c2); }) : null;
        if (ch) { out += ch; y -= 5; continue; }
        if (blank(y - 1)) { out += rows[y].n === 1 ? '.' : rows[y].n === 2 && rows[y].x1 - rows[y].x0 > 2 ? ':' : rows[y].n === 2 ? ',' : '?'; y -= 2; continue; }
        if (y >= 2 && rows[y - 1].n && rows[y - 2].n && blank(y - 3)) {
          var lo = Math.min(rows[y].x0, rows[y - 1].x0, rows[y - 2].x0), hi = Math.max(rows[y].x1, rows[y - 1].x1, rows[y - 2].x1);
          if (hi - lo >= 6 && rows[y].n + rows[y - 1].n + rows[y - 2].n <= 14) { out += '/'; y -= 3; continue; }
        }
        out += '?';
        while (y >= 0 && rows[y].n) y--;
      }
      return /\d/.test(out) ? out : '';
    }
    var xTicks = [];
    for (x = xl; x <= xr; x++) if (dark(x, xa + 1) && dark(x, xa + 2)) xTicks.push({ x: x, text: readX(x) });

    // 4) Křivka: body v barvě řady uvnitř panelu kurzu.
    var ya0 = Math.max(0, P.a - 3), yb0 = Math.min(xa - 1, P.b + 2), xs0 = ax + 1, xs1 = W - 1, rw = xs1 - xs0 + 1, rh = yb0 - ya0 + 1;
    var mask = new Uint8Array(rw * rh), mask2 = second ? new Uint8Array(rw * rh) : null, n2 = 0, foreign = 0, i4, mxc, mnc;
    function green(px, py) { var i = (py * W + px) * 4; return Math.min(d[i + 1] - d[i], d[i + 1] - d[i + 2]); }
    for (y = 0; y < rh; y++) for (x = 0; x < rw; x++) {
      i4 = ((ya0 + y) * W + xs0 + x) * 4;
      if (second && d[i4 + 1] - d[i4] > 40 && d[i4 + 1] - d[i4 + 2] > 40) { mask2[y * rw + x] = 1; n2++; }
      else if (d[i4 + 2] - d[i4] > 30) mask[y * rw + x] = 1;
      else { mxc = Math.max(d[i4], d[i4 + 1], d[i4 + 2]); mnc = Math.min(d[i4], d[i4 + 1], d[i4 + 2]); if (mxc - mnc > 70) foreign++; }
    }
    if (foreign > 25) throw new Error('graf obsahuje další řadu jiné barvy');
    // Čárkovaná vodorovná čára (předchozí závěr u denních grafů) má stejnou barvu jako křivka: najít a odstranit.
    // Je jen u denních grafů (popisky HH:MM); u grafů s daty na ose by se za ni mohla splést dlouhá rovná křivka.
    var dated = xTicks.some(function (t) { return /[\/.]/.test(t.text) || /^\d{4}$/.test(t.text); });
    var refRows = [], dashLens = [];
    for (y = 0; !dated && y < rh; y++) {
      var lens = [], run = 0, tot = 0;
      for (x = 0; x <= rw; x++) { if (x < rw && mask[y * rw + x]) { run++; tot++; } else if (run) { lens.push(run); run = 0; } }
      if (lens.length >= 6 && tot >= rw * 0.25 && median(lens) <= 14) { refRows.push(y); dashLens = dashLens.concat(lens); }
    }
    var ref = null;
    if (refRows.length && refRows[refRows.length - 1] - refRows[0] <= 3) {
      // Čárka je tenká: nad sebou ani pod sebou nemá bod křivky. Dlouhý osamocený úsek je naopak rovná křivka.
      var maxDash = median(dashLens) * 2, rt = refRows[0] - 1, rb = refRows[refRows.length - 1] + 1;
      var lone = function (q) { return !(rt >= 0 && mask[rt * rw + q]) && !(rb < rh && mask[rb * rw + q]); };
      refRows.forEach(function (ry) {
        var st = -1;
        for (var cx = 0; cx <= rw; cx++) {
          var o = cx < rw && mask[ry * rw + cx] && lone(cx);
          if (o && st < 0) st = cx;
          if (!o && st >= 0) {
            if (cx - st <= maxDash) for (var q = st; q < cx; q++) mask[ry * rw + q] = 0;
            st = -1;
          }
        }
      });
      var ry0 = ya0 + (refRows[0] + refRows[refRows.length - 1]) / 2;
      ref = { y: ry0, v: pf.at(ry0) };
    }
    var cols = [], runs2 = [], first = -1, last = -1;
    for (x = 0; x < rw; x++) {
      var sw = 0, syw = 0, lo = -1, hi = -1, gr = [], cur2 = null;
      for (y = 0; y < rh; y++) {
        if (mask[y * rw + x]) {
          var wgt = Math.min(1, (blue(xs0 + x, ya0 + y) - 20) / 82);
          sw += wgt; syw += wgt * (ya0 + y); if (lo < 0) lo = ya0 + y; hi = ya0 + y;
        }
        if (mask2 && mask2[y * rw + x]) {
          var wg2 = Math.max(0.1, Math.min(1, (green(xs0 + x, ya0 + y) - 20) / 100));
          if (!cur2) { cur2 = { top: ya0 + y, bot: ya0 + y, w: 0, s: 0 }; gr.push(cur2); }
          cur2.bot = ya0 + y; cur2.w += wg2; cur2.s += wg2 * (ya0 + y);
        } else cur2 = null;
      }
      cols.push(sw ? { x: xs0 + x, y: syw / sw, top: lo, bot: hi, w: sw } : null);
      runs2.push(gr);
    }
    // Druhá křivka (jiný trh) se čte jen tam, kde první zakrývá: sleduje se od sousedního sloupce. Tenký úsek
    // znamená, že obě křivky splývají; vysoký úsek je skok druhé křivky přes první, tam se drží dosavadní úroveň.
    if (mask2) {
      for (x = 0; x < rw; x++) {
        if ((cols[x] && cols[x].w >= 0.9) || !runs2[x].length) continue;
        var est = null, nx;
        if (x > 0 && cols[x - 1]) est = cols[x - 1].y;
        else for (nx = x + 1; nx < rw && nx < x + 40; nx++) if (cols[nx] && cols[nx].w >= 0.9) { est = cols[nx].y; break; }
        var pick = null, pd = 1e9;
        runs2[x].forEach(function (g) {
          var dd = est == null ? -g.w : est < g.top ? g.top - est : est > g.bot ? est - g.bot : 0;
          if (dd < pd) { pd = dd; pick = g; }
        });
        var thin = pick.bot - pick.top <= 4 || est == null;
        var gy = thin ? pick.s / pick.w : Math.max(pick.top + 1, Math.min(pick.bot - 1, est));
        cols[x] = { x: xs0 + x, y: gy, top: thin ? pick.top : Math.round(gy) - 1, bot: thin ? pick.bot : Math.round(gy) + 1, w: Math.min(1, (cols[x] ? cols[x].w : 0) + pick.w) };
      }
    }
    for (x = 0; x < rw; x++) if (cols[x]) { if (first < 0) first = x; last = x; }
    // na koncích křivky zbývá slabý přesah vyhlazení: nepočítat ho jako data
    for (n = 0; n < 2 && first >= 0 && first < last && cols[first].w < 0.9; n++) { cols[first] = null; first++; while (first < last && !cols[first]) first++; }
    for (n = 0; n < 2 && last > first && cols[last].w < 0.9; n++) { cols[last] = null; last--; while (last > first && !cols[last]) last--; }
    if (first < 0 || last - first < 3) throw new Error('v grafu je příliš málo dat');
    // Ostré vrcholy: těžiště sloupce špičku ořízne, proto se v lokálním maximu a minimu bere okraj křivky.
    var thick = [];
    for (x = first; x <= last; x++) if (cols[x]) thick.push(cols[x].bot - cols[x].top + 1);
    var hw = Math.max(0.5, Math.min.apply(null, thick) / 2), peaks = [];
    for (x = first + 1; x < last; x++) {
      var c0 = cols[x - 1], c1 = cols[x], c2 = cols[x + 1];
      if (!c0 || !c1 || !c2) continue;
      if (c0.y > c1.y && c2.y > c1.y) peaks.push([x, Math.min(c1.y, c1.top + hw)]);
      else if (c0.y < c1.y && c2.y < c1.y) peaks.push([x, Math.max(c1.y, c1.bot - hw)]);
    }
    peaks.forEach(function (pk) { cols[pk[0]].y = pk[1]; });
    var pts = [];
    for (x = first; x <= last; x++) {
      var c = cols[x];
      if (!c) {                                            // mezera uvnitř křivky: lineárně doplnit
        var l = x - 1, r = x + 1;
        while (!cols[l]) l--;
        while (!cols[r]) r++;
        var f = (x - l) / (r - l), yy2 = cols[l].y + (cols[r].y - cols[l].y) * f;
        c = { x: xs0 + x, y: yy2, top: yy2, bot: yy2 };
      }
      pts.push({ x: c.x, v: pf.at(c.y), hi: pf.at(c.top), lo: pf.at(c.bot) });
    }

    // 5) Objem: sloupce ve druhém panelu.
    var vol = null;
    if (V) {
      var vTicks = ticksOf(V), vf = fit(vTicks);
      if (vf) {
        var mx = 0;
        pts.forEach(function (p) { p.vol = 0; });
        var byX = {};
        pts.forEach(function (p) { byX[p.x] = p; });
        for (x = xs0; x <= xs1; x++) {
          for (y = Math.max(xa + 1, V.a - 14); y < V.b; y++) if (blue(x, y) > 30) {
            var vv = Math.max(0, vf.at(y));
            if (byX[x]) byX[x].vol = vv;
            if (vv > mx) mx = vv;
            break;
          }
        }
        vol = { max: mx, step: vf.step, res: Math.abs(vf.b) };
      }
    }
    return { w: W, h: H, pl: xl, pr: xr, pts: pts, res: Math.abs(pf.b), dec: pf.dec, step: pf.step, ref: ref, vol: vol, xTicks: xTicks, second: n2 > 25,
      yLabels: pTicks.map(function (t) { return t.lab ? t.lab.v : null; }) };
  }
  EBX.digitize = digitize;

  // ── Časová osa z popisků ─────────────────────────────────
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  var MONTHS = ['leden', 'únor', 'březen', 'duben', 'květen', 'červen', 'červenec', 'srpen', 'září', 'říjen', 'listopad', 'prosinec'];
  function timeAxis(m, now) {
    var T = m.xTicks.filter(function (t) { return t.text && t.text.indexOf('?') < 0; });
    if (T.length < 2) return null;
    var all = function (re) { return T.every(function (t) { return re.test(t.text); }); };
    if (all(/^\d\d:\d\d$/)) {
      T.forEach(function (t) { t.m = +t.text.slice(0, 2) * 60 + +t.text.slice(3); });
      var segs = [[T[0]]], rates = [], i;
      for (i = 1; i < T.length; i++) if (T[i].m > T[i - 1].m) rates.push((T[i].x - T[i - 1].x) / (T[i].m - T[i - 1].m));
      if (!rates.length) return null;
      var ppm = median(rates);
      for (i = 1; i < T.length; i++) {
        var dx = T[i].x - T[i - 1].x, dm = T[i].m - T[i - 1].m;
        // čas klesl: buď přechod přes půlnoc uvnitř téhož dne (rozestup značek sedí), nebo začátek dalšího dne
        if (dm <= 0 && Math.abs(dx - (dm + 1440) * ppm) <= Math.max(2, dx * 0.25)) { T[i].m += 1440; dm += 1440; }
        if (dm > 0) segs[segs.length - 1].push(T[i]); else segs.push([T[i]]);
      }
      var off = Math.max(0, segs[0][0].x - m.pl);
      var starts = segs.map(function (g) { return g[0].x - off; });
      return { kind: 'time', starts: starts.slice(1), at: function (x) {
        var k = 0; while (k + 1 < segs.length && x >= starts[k + 1]) k++;
        var sg = segs[k], j = 0, mm, back = segs.length - 1 - k;
        while (j + 2 < sg.length && x > sg[j + 1].x) j++;
        mm = sg.length > 1 ? sg[j].m + (x - sg[j].x) / (sg[j + 1].x - sg[j].x) * (sg[j + 1].m - sg[j].m) : sg[0].m + (x - sg[0].x) / ppm;
        mm = Math.round(mm);
        mm = ((mm % 1440) + 1440) % 1440;
        return (back ? 'D−' + back + ' · ' : '') + pad2(Math.floor(mm / 60)) + ':' + pad2(mm % 60);
      } };
    }
    var Y = now.getFullYear(), ok = true, k;
    if (all(/^\d\d\.\d\d\.$/)) {
      var yr = Y, prev = null;
      for (k = T.length - 1; k >= 0; k--) {
        var dd = +T[k].text.slice(0, 2), mo = +T[k].text.slice(3, 5), t = new Date(yr, mo - 1, dd).getTime();
        if (prev == null && t > now.getTime() + 3 * 864e5) { yr--; t = new Date(yr, mo - 1, dd).getTime(); }
        if (prev != null && t > prev) { yr--; t = new Date(yr, mo - 1, dd).getTime(); }
        T[k].t = prev = t;
      }
    } else if (all(/^\d\d\.\d\d\.\d{4}$/)) T.forEach(function (t) { t.t = new Date(+t.text.slice(6), +t.text.slice(3, 5) - 1, +t.text.slice(0, 2)).getTime(); });
    else if (all(/^\d\d\/\d{4}$/)) T.forEach(function (t) { t.t = new Date(+t.text.slice(3), +t.text.slice(0, 2) - 1, 1).getTime(); });
    else if (all(/^\d{4}$/)) T.forEach(function (t) { t.t = new Date(+t.text, 0, 1).getTime(); });
    else ok = false;
    if (!ok) return null;
    for (k = 1; k < T.length; k++) if (!(T[k].t > T[k - 1].t)) return null;
    var gaps = []; for (k = 1; k < T.length; k++) gaps.push((T[k].t - T[k - 1].t) / 864e5);
    var daily = median(gaps) <= 4;                         // značka na každý obchodní den: přichytit k nejbližší
    // když jeden bod obrázku pokrývá víc dní, den by byl jen dojem přesnosti: ukázat měsíc
    var coarse = (T[T.length - 1].t - T[0].t) / 864e5 / (T[T.length - 1].x - T[0].x) > 2.5;
    // čas bodu obrázku v milisekundách
    var ms = function (x) {
      var i = 0, t;
      if (daily) {
        for (k = 1; k < T.length; k++) if (Math.abs(T[k].x - x) < Math.abs(T[i].x - x)) i = k;
        return T[i].t;
      }
      while (i + 2 < T.length && x > T[i + 1].x) i++;
      t = T[i].t + (x - T[i].x) / (T[i + 1].x - T[i].x) * (T[i + 1].t - T[i].t);
      return Math.min(t, now.getTime());
    };
    return { kind: 'date', ms: ms, at: function (x) {
      var dt = new Date(ms(x));
      if (coarse) return MONTHS[dt.getMonth()] + ' ' + dt.getFullYear();
      return dt.getDate() + '. ' + (dt.getMonth() + 1) + '. ' + dt.getFullYear();
    } };
  }
  EBX.timeAxis = timeAxis;

  // ── Vykreslení ───────────────────────────────────────────
  var NS = 'http://www.w3.org/2000/svg', uid = 0;
  function s(tag, attrs) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs || {}) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    for (var i = 2; i < arguments.length; i++) { var c = arguments[i]; if (c != null) e.appendChild(c.nodeType ? c : document.createTextNode(String(c))); }
    return e;
  }
  function niceStep(raw) {
    var p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
  }
  function nf(v, dec) { return v.toLocaleString('cs-CZ', { minimumFractionDigits: dec, maximumFractionDigits: dec }).replace('-', '−'); }
  function short(v) { return v >= 1e6 ? nf(v / 1e6, 1) + ' mil.' : v >= 1e4 ? nf(v / 1e3, 0) + ' tis.' : nf(v, 0); }

  function draw(box, m, meta, width) {
    var tag0 = meta && meta.priceText ? meta.priceText : '';
    var W = Math.max(340, Math.round(width)), padL = 6, padR = Math.max(64, tag0.length * 7 + 18), padT = 16, hP = Math.round(Math.min(340, Math.max(220, W * 0.36)));
    var hV = m.vol && m.vol.max > 0 ? 52 : 0, gap = hV ? 12 : 0, hX = 24, H = padT + hP + gap + hV + hX;
    var pts = m.pts, iw = W - padL - padR, id = 'cxg' + (++uid);
    var sx = function (x) { return padL + (x - m.pl) / (m.pr - m.pl) * iw; };
    var lo = Infinity, hi = -Infinity, iMin = 0, iMax = 0;
    pts.forEach(function (p, i) { if (p.lo < lo) { lo = p.lo; iMin = i; } if (p.hi > hi) { hi = p.hi; iMax = i; } });
    var dLo = lo, dHi = hi;
    if (m.ref && m.ref.v > lo - (hi - lo) * 2 && m.ref.v < hi + (hi - lo) * 2) { dLo = Math.min(dLo, m.ref.v); dHi = Math.max(dHi, m.ref.v); }
    var span = (dHi - dLo) || Math.abs(dHi) * 0.02 || 1;
    dLo -= span * 0.1; dHi += span * 0.12;
    var sy = function (v) { return padT + (dHi - v) / (dHi - dLo) * hP; };
    var dec = Math.max(m.dec, Math.min(4, Math.max(0, Math.ceil(-Math.log10(m.res)))));
    // meta.zero: řada se měří od nuly (zisk portfolia) – bez procent, s nulovou čarou, barva podle znaménka
    var zero = !!(meta && meta.zero), label = (meta && meta.label) || 'Kurz';
    var base = zero ? 0 : m.ref ? m.ref.v : pts[0].v, lastP = pts[pts.length - 1], dir = lastP.v >= base ? 'up' : 'dn';
    // odečtené hodnoty zaokrouhlit podle přesnosti obrázku, ať nevypadají přesněji, než jsou
    var q = m.res >= 10 ? Math.pow(10, Math.floor(Math.log10(m.res))) : 0;
    var ap = function (v) { return q ? Math.round(v / q) * q : v; };
    var sg = function (v) { return v > 0 ? '+' : v < 0 ? '−' : ''; };

    var svg = s('svg', { class: 'cx-svg ' + dir, viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, role: 'img', 'aria-label': (meta && meta.aria) || 'Graf vývoje kurzu' });
    svg.appendChild(s('defs', null, s('linearGradient', { id: id, x1: 0, y1: 0, x2: 0, y2: 1 },
      s('stop', { offset: 0, class: 'cx-g0' }), s('stop', { offset: 1, class: 'cx-g1' }))));

    // mřížka a popisky kurzu vpravo
    var st = niceStep((dHi - dLo) / 6), tdec = 0, v, lastY = sy(pts[pts.length - 1].v);
    while (tdec < 4 && Math.abs(st * Math.pow(10, tdec) - Math.round(st * Math.pow(10, tdec))) > 1e-6) tdec++;
    for (v = Math.ceil(dLo / st) * st; v < dHi; v += st) {
      var gy = Math.round(sy(v)) + 0.5;
      if (gy < padT + 6) continue;
      svg.appendChild(s('line', { class: 'cx-grid', x1: padL, x2: W - padR, y1: gy, y2: gy }));
      if (Math.abs(gy - lastY) > 15) svg.appendChild(s('text', { class: 'cx-ax', x: W - padR + 8, y: gy + 3.5 }, nf(Math.abs(v) < st * 1e-6 ? 0 : v, tdec)));
    }
    // časová osa: popisky Fio, proředěné podle šířky
    var lastX = -1e9, baseY = padT + hP + gap + hV;
    (m.time && m.time.starts || []).forEach(function (x) {
      svg.appendChild(s('line', { class: 'cx-day', x1: sx(x), x2: sx(x), y1: padT, y2: baseY }));
    });
    m.xTicks.forEach(function (t) {
      if (!t.text || t.text.indexOf('?') >= 0) return;
      var px = sx(t.x), wEst = t.text.length * 6.4 + 18;
      if (px - lastX < wEst || px + wEst / 2 > W - padR + 20 || px - wEst / 2 < 0) return;
      lastX = px;
      svg.appendChild(s('line', { class: 'cx-tick', x1: px, x2: px, y1: baseY, y2: baseY + 4 }));
      svg.appendChild(s('text', { class: 'cx-ax', x: px, y: baseY + 17, 'text-anchor': 'middle' }, t.text));
    });
    svg.appendChild(s('line', { class: 'cx-base', x1: padL, x2: W - padR, y1: baseY + 0.5, y2: baseY + 0.5 }));
    var areaY = padT + hP;
    if (zero && dLo < 0 && dHi > 0) {
      areaY = Math.round(sy(0)) + 0.5;
      svg.appendChild(s('line', { class: 'cx-base', x1: padL, x2: W - padR, y1: areaY, y2: areaY }));
    }

    // objem
    if (hV) {
      var bw = Math.max(1, iw / (m.pr - m.pl) * 0.78), vy0 = padT + hP + gap, bars = '';
      pts.forEach(function (p) {
        if (!p.vol) return;
        var bh = Math.max(1, p.vol / m.vol.max * (hV - 12));
        bars += 'M' + (sx(p.x) - bw / 2).toFixed(1) + ',' + (vy0 + hV) + 'v' + (-bh).toFixed(1) + 'h' + bw.toFixed(1) + 'v' + bh.toFixed(1) + 'z';
      });
      svg.appendChild(s('path', { class: 'cx-vol', d: bars }));
      svg.appendChild(s('text', { class: 'cx-cap', x: padL + 2, y: vy0 + 8 }, 'OBJEM · max ' + short(m.vol.max)));
    }
    // předchozí závěr
    if (m.ref && m.ref.v >= dLo && m.ref.v <= dHi) {
      var ry = Math.round(sy(m.ref.v)) + 0.5;
      svg.appendChild(s('line', { class: 'cx-ref', x1: padL, x2: W - padR, y1: ry, y2: ry }));
      svg.appendChild(s('text', { class: 'cx-cap', x: W - padR - 4, y: ry - 5, 'text-anchor': 'end' }, 'PŘEDCHOZÍ ZÁVĚR ' + nf(m.ref.v, dec)));
    }
    // křivka
    var line = pts.map(function (p, i) { return (i ? 'L' : 'M') + sx(p.x).toFixed(1) + ',' + sy(p.v).toFixed(1); }).join('');
    svg.appendChild(s('path', { class: 'cx-area', fill: 'url(#' + id + ')', d: line + 'L' + sx(lastP.x).toFixed(1) + ',' + areaY + 'L' + sx(pts[0].x).toFixed(1) + ',' + areaY + 'Z' }));
    svg.appendChild(s('path', { class: 'cx-line', d: line }));
    // maximum a minimum období
    [[iMax, hi, -7], [iMin, lo, 14]].forEach(function (e) {
      var p = pts[e[0]], px = sx(p.x);
      if (hi === lo) return;
      svg.appendChild(s('circle', { class: 'cx-ext', cx: px, cy: sy(e[1]), r: 2.2 }));
      svg.appendChild(s('text', { class: 'cx-cap', x: Math.max(padL + 22, Math.min(W - padR - 22, px)), y: sy(e[1]) + e[2], 'text-anchor': 'middle' }, nf(ap(e[1]), dec)));
    });
    // poslední kurz
    var ly = sy(lastP.v), tag = meta && meta.priceText ? meta.priceText : nf(ap(lastP.v), dec);
    svg.appendChild(s('line', { class: 'cx-last', x1: sx(lastP.x), x2: W - padR, y1: ly, y2: ly }));
    svg.appendChild(s('circle', { class: 'cx-dot', cx: sx(lastP.x), cy: ly, r: 3.5 }));
    svg.appendChild(s('rect', { class: 'cx-pill', x: W - padR + 3, y: ly - 9, width: padR - 5, height: 18, rx: 5 }));
    svg.appendChild(s('text', { class: 'cx-pillt', x: W - padR + 3 + (padR - 5) / 2, y: ly + 3.8, 'text-anchor': 'middle' }, tag));

    // kříž a bublina
    var vl = s('line', { class: 'cx-cross', y1: padT, y2: baseY }), hl = s('line', { class: 'cx-cross', x1: padL, x2: W - padR });
    var dot = s('circle', { class: 'cx-dot cx-hov', r: 4 }), hov = s('g', { style: 'display:none' }, vl, hl, dot);
    svg.appendChild(hov);
    var hit = s('rect', { class: 'cx-hit', x: padL, y: padT, width: iw, height: baseY - padT });
    svg.appendChild(hit);
    var tip = document.createElement('div');
    tip.className = 'cx-tip'; tip.hidden = true;
    function row(k, val, cls) {
      var r = document.createElement('div'), a = document.createElement('span'), b = document.createElement('b');
      a.textContent = k; b.textContent = val; if (cls) b.className = cls;
      r.appendChild(a); r.appendChild(b); return r;
    }
    function move(ev) {
      var rc = svg.getBoundingClientRect(), mx = (ev.clientX - rc.left) * (W / rc.width);
      var ix = m.pl + (mx - padL) / iw * (m.pr - m.pl), i = Math.max(0, Math.min(pts.length - 1, Math.round(ix - pts[0].x)));
      var p = pts[i], px = sx(p.x), py = sy(p.v), ch = p.v - base;
      vl.setAttribute('x1', px); vl.setAttribute('x2', px); hl.setAttribute('y1', py); hl.setAttribute('y2', py);
      dot.setAttribute('cx', px); dot.setAttribute('cy', py);
      hov.style.display = '';
      var head = document.createElement('em');
      head.textContent = m.time ? m.time.at(p.x) : '';
      if (zero) tip.replaceChildren(head, row(label, '≈ ' + sg(ap(p.v)) + nf(Math.abs(ap(p.v)), dec), p.v > 0 ? 'up' : p.v < 0 ? 'dn' : ''));
      else tip.replaceChildren(head, row(label, '≈ ' + nf(ap(p.v), dec)),
        row(m.ref ? 'Proti závěru' : 'Od začátku', sg(ch) + nf(Math.abs(ap(ch)), dec) + ' (' + sg(ch) + nf(Math.abs(ch / base * 100), 2) + ' %)', ch > 0 ? 'up' : ch < 0 ? 'dn' : ''));
      // objem bývá jen v některých sloupcích (např. jeden na den): vzít nejbližší do 3 bodů obrázku
      var pv = 0, q;
      for (q = 0; q <= 3 && !pv; q++) pv = (pts[i - q] && pts[i - q].vol) || (pts[i + q] && pts[i + q].vol) || 0;
      if (m.vol && pv) tip.appendChild(row('Objem', '≈ ' + short(pv) + ' ks'));
      tip.hidden = false;
      var k = rc.width / W, tw = tip.offsetWidth, left = px * k + 14;
      if (left + tw > rc.width - 4) left = px * k - tw - 14;
      tip.style.left = Math.max(4, left) + 'px';
      tip.style.top = Math.max(4, Math.min(py * k - 20, (padT + hP) * k - tip.offsetHeight)) + 'px';
    }
    hit.addEventListener('pointermove', move);
    hit.addEventListener('pointerdown', move);
    hit.addEventListener('pointerleave', function () { hov.style.display = 'none'; tip.hidden = true; });

    var note = document.createElement('div');
    note.className = 'cx-note';
    note.textContent = 'Hodnoty jsou odečtené z obrázku grafu Fio, přesnost asi ±' + (m.res >= 10 ? nf(+m.res.toPrecision(2), 0) : nf(m.res, Math.min(4, dec + 1))) + ' (1 bod obrázku).' +
      (m.second ? ' Původní graf má dva trhy; křivka i objem jsou z prvního z nich (modrá křivka).' : '');
    box.replaceChildren(svg, tip, note);
  }

  // Přečte obrázek (až bude načtený) a do `box` vykreslí graf; při neúspěchu zavolá onFail.
  EBX.chart = function (img, meta, box, onFail) {
    function go() {
      var m;
      try {
        var c = document.createElement('canvas');
        c.width = img.naturalWidth; c.height = img.naturalHeight;
        var g = c.getContext('2d', { willReadFrequently: true });
        g.drawImage(img, 0, 0);
        // srovnání s jiným titulem nebo osa v procentech: to nový graf neumí, zůstane obrázek
        if (/[?&]grf_cenina2_id=[^&]/.test(img.src) || /[?&]grf_is_procenta=1/.test(img.src)) throw new Error('graf je ve srovnávacím režimu');
        m = digitize(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { second: !!(meta && meta.multi) });
        m.time = timeAxis(m, (meta && meta.now) || new Date());
        // Poslední bod je přesně znám ze stránky; když sedí na 2 body obrázku, použije se přesná hodnota.
        var lp = m.pts[m.pts.length - 1];
        var pinned = !!(meta && meta.price != null && Math.abs(meta.price - lp.v) <= m.res * 2.5);
        if (pinned) { lp.v = meta.price; lp.hi = Math.max(lp.hi, lp.v); lp.lo = Math.min(lp.lo, lp.v); }
        else if (meta) meta = Object.assign({}, meta, { priceText: null, label: meta.labelAlt || meta.label });
        // přečtená data pro další použití na stránce (statistika za období); chyba v něm graf nezastaví
        if (meta && meta.onData) { try { meta.onData(m, pinned); } catch (e2) { console.error(e2); } }
      } catch (e) {
        console.info('[e-Broker nový vzhled] Graf zůstává jako obrázek: ' + (e && e.message));
        onFail(); return;
      }
      EBX.lastChart = m;
      box.classList.add('cx');
      var w0 = 0, dead = false, ro = null;
      function size() {
        var w = box.clientWidth;
        if (dead || !(w > 0) || Math.abs(w - w0) <= 1) return;
        w0 = w;
        try { draw(box, m, meta, w); } catch (e) { dead = true; if (ro) ro.disconnect(); console.error(e); onFail(); }
      }
      // hned, po vložení do stránky a pak při každé změně šířky
      size(); setTimeout(size, 0); setTimeout(size, 250);
      if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(size); ro.observe(box); }
    }
    if (img.complete && img.naturalWidth) go();
    else { img.addEventListener('load', go, { once: true }); img.addEventListener('error', onFail, { once: true }); }
  };
})();
