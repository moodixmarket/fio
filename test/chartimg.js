// Vyrobí zkušební obrázek grafu se stejnou stavbou, jakou mají grafy e-Brokeru (osy, písmo popisků, barvy,
// čárkovaná čára předchozího závěru, objemy), ale se smyšlenými daty. Vrací i skutečné hodnoty pro kontrolu.
'use strict';
const zlib = require('zlib'), vm = require('vm'), fs = require('fs'), path = require('path');

const ctx = { console };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../extension/src/chart.js'), 'utf8'), ctx);
const EBX = ctx.EBX, GLYPH = EBX.GLYPH;

const BLUE = [85, 119, 187], GREEN = [51, 204, 51], BLACK = [0, 0, 0], GRID = [224, 224, 224];

function render(spec) {
  const W = spec.W || 450, H = spec.H || 266, px = Buffer.alloc(W * H * 4, 255);
  const set = (x, y, c, a = 1) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = (y * W + x) * 4;
    for (let k = 0; k < 3; k++) px[i + k] = Math.round(px[i + k] * (1 - a) + c[k] * a);
  };
  const hline = (x0, x1, y, c) => { for (let x = x0; x <= x1; x++) set(x, y, c); };
  const vline = (x, y0, y1, c) => { for (let y = y0; y <= y1; y++) set(x, y, c); };
  const glyph = (ch, x0, y0, c) => GLYPH[ch].forEach((row, r) => [...row].forEach((p, cc) => { if (p === '#') set(x0 + cc, y0 + r, c); }));
  const glyphRot = (ch, left, bottom, c) => GLYPH[ch].forEach((row, r) => [...row].forEach((p, cc) => { if (p === '#') set(left + r, bottom - cc, c); }));

  // popisek svislé osy: zarovnaný vpravo, poslední číslice končí 6 bodů před osou
  const yLabel = (text, t, c) => {
    let x = spec.ax - 10;
    for (let i = text.length - 1; i >= 0; i--) {
      const ch = text[i];
      if (ch === ',') { set(x + 3, t + 3, c); set(x + 3, t + 4, c); x -= 3; }
      else if (ch === ' ') x -= 3;
      else if (ch === '-') { hline(x + 1, x + 3, t, c); x -= 6; }
      else { glyph(ch, x, t - 3, c); x -= 6; }
    }
  };
  // popisek vodorovné osy: otočený, čte se zdola nahoru, poslední znak je nahoře
  const xLabel = (text, t, top) => {
    let y = top;
    for (let i = text.length - 1; i >= 0; i--) {
      const ch = text[i], left = t - 3;
      // rozestupy jako ve skutečných grafech: tečka a dvojtečka mají nad sebou řádek navíc, lomítko navazuje bez mezery
      if (ch === '.') { if (i < text.length - 1) y += 1; set(left + 6, y, BLACK); y += 2; }
      else if (ch === ':') { y += 1; set(left + 1, y, BLACK); set(left + 5, y, BLACK); y += 2; }
      else if (ch === '/') { hline(left, left + 1, y, BLACK); hline(left + 2, left + 5, y + 1, BLACK); hline(left + 6, left + 7, y + 2, BLACK); y += 3; }
      else { glyphRot(ch, left, y + 4, BLACK); y += 6; }
    }
  };

  const P = spec.price, yOf = v => P.y0 + (P.v0 - v) / P.step * P.dy;
  const xl = spec.ax + 3, xr = spec.xr || 444, xa = P.y1 + 3;

  // název nahoře (v barvě řady, mimo plochu grafu)
  if (spec.title !== false) [...'1006'].forEach((ch, i) => glyph(ch, 30 + i * 7, 7, BLUE));

  // osa kurzu, značky, popisky, mřížka
  vline(spec.ax, P.y0, P.y1, BLACK);
  const pTicks = [];
  for (let k = 0; ; k++) {
    const t = Math.round(P.y0 + k * P.dy);
    if (t > P.y1) break;
    const v = P.v0 - k * P.step;
    pTicks.push({ y: t, v });
    hline(spec.ax - 3, spec.ax - 1, t, BLACK);
    yLabel(v.toFixed(P.dec).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' '), t, BLUE);
    for (let x = xl; x <= xr; x++) if (x % 3) set(x, t, GRID);
  }
  hline(xl, xr, xa, BLACK);
  spec.xTicks.forEach(t => {
    vline(t.x, xa + 1, xa + 3, BLACK);
    xLabel(t.text, t.x, xa + 6);
    for (let y = P.y0; y <= P.y1; y++) if (y % 3) set(t.x, y, GRID);
  });

  // objem
  const V = spec.vol;
  let volOf = null;
  if (V) {
    vline(spec.ax, V.y0, V.y1, BLACK);
    hline(xl - 3, xr, V.y1, BLACK);
    V.labels.forEach((text, k) => {
      const t = Math.round(V.y0 + k * (V.y1 - V.y0) / (V.labels.length - 1));
      hline(spec.ax - 3, spec.ax - 1, t, BLACK);
      yLabel(text, k === V.labels.length - 1 ? t - 1 : t, BLUE);
    });
    const vmax = +V.labels[0].replace(/ /g, '');
    volOf = v => Math.round(v / vmax * (V.y1 - V.y0));
  }

  // druhý trh: vlastní panel objemů pod prvním a zástupná legenda nahoře (skutečná je text „BCPPX RMS“)
  const V2 = spec.vol2;
  if (V2) {
    vline(spec.ax, V2.y0, V2.y1, BLACK);
    hline(xl - 3, xr, V2.y1, BLACK);
    V2.labels.forEach((text, k) => {
      const t = Math.round(V2.y0 + k * (V2.y1 - V2.y0) / (V2.labels.length - 1));
      hline(spec.ax - 3, spec.ax - 1, t, BLACK);
      yLabel(text, k === V2.labels.length - 1 ? t - 1 : t, GREEN);
    });
    for (let x = 200; x < 230; x++) for (let y = 6; y < 12; y++) set(x, y, x < 214 ? BLUE : GREEN);
  }

  // čárkovaná čára předchozího závěru
  if (spec.ref != null) { const ry = Math.round(yOf(spec.ref)); for (let x = xl; x <= xr; x++) if ((x - xl) % 10 < 7) set(x, ry, BLUE); }

  // křivka: lomená čára tloušťky 2 body s vyhlazením
  const S = spec.series, truth = [];
  const x0 = Math.ceil(S[0].x), x1 = Math.floor(S[S.length - 1].x);
  for (let x = x0, j = 0; x <= x1; x++) {
    while (j + 2 < S.length && S[j + 1].x < x) j++;
    const a = S[j], b = S[j + 1], f = (x - a.x) / ((b.x - a.x) || 1);
    truth.push({ x, v: a.v + (b.v - a.v) * f, vol: 0 });
  }
  const stroke = (pts, color) => {
    const seg = pts.map(p => ({ x: p.x, y: yOf(p.v) }));
    for (let y = P.y0 - 4; y <= P.y1 + 2; y++) for (let x = x0 - 2; x <= x1 + 2; x++) {
      let dmin = 9;
      for (let j = 0; j + 1 < seg.length; j++) {
        const a = seg[j], b = seg[j + 1];
        if (x < a.x - 3 || x > b.x + 3) continue;
        const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy || 1;
        const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / L));
        dmin = Math.min(dmin, Math.hypot(x - a.x - t * dx, y - a.y - t * dy));
      }
      const cov = Math.max(0, Math.min(1, 1.5 - dmin));
      if (cov > 0) set(x, y, color, cov);
    }
  };
  // pořadí kreslení ve skutečném grafu není známé; spec.over říká, která křivka je navrchu
  if (spec.series2 && spec.over === 'blue') stroke(spec.series2, GREEN);
  stroke(S, BLUE);
  if (spec.series2 && spec.over !== 'blue') stroke(spec.series2, GREEN);
  if (V2 && spec.volume2) {
    const vmax2 = +V2.labels[0].replace(/ /g, '');
    truth.forEach(p => { const hgt = Math.round(spec.volume2(p.x) / vmax2 * (V2.y1 - V2.y0)); if (hgt > 0) vline(p.x, V2.y1 - hgt, V2.y1 - 1, GREEN); });
  }
  if (V && spec.volume) truth.forEach(p => {
    const v = spec.volume(p.x), hgt = volOf(v);
    if (hgt > 0) { vline(p.x, V.y1 - hgt, V.y1 - 1, BLUE); p.vol = v; }
  });
  return { rgba: px, W, H, truth, res: P.step / P.dy };
}

function crc32(buf) {
  let c, crc = ~0;
  for (let n = 0; n < buf.length; n++) { c = (crc ^ buf[n]) & 255; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; crc = (crc >>> 8) ^ c; }
  return ~crc >>> 0;
}
function png(rgba, W, H) {
  const raw = Buffer.alloc((W * 4 + 1) * H);
  for (let y = 0; y < H; y++) { raw[y * (W * 4 + 1)] = 0; rgba.copy(raw, y * (W * 4 + 1) + 1, y * W * 4, (y + 1) * W * 4); }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4), td = Buffer.concat([Buffer.from(type), data]), crc = Buffer.alloc(4);
    len.writeUInt32BE(data.length); crc.writeUInt32BE(crc32(td));
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

// ── Zkušební grafy (rozměry os podle skutečných grafů) ───
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const pad2 = n => String(n).padStart(2, '0');

// posune celou řadu tak, aby končila na dané hodnotě (poslední kurz je na stránce uveden přesně)
const endAt = (s, v) => { const d = v - s[s.length - 1].v; s.forEach(p => { p.v += d; }); };

function walk(xa, xb, v0, vol, lo, hi, stepPx = 1) {
  const s = []; let v = v0;
  for (let x = xa; x <= xb + 1e-9; x += stepPx) { s.push({ x, v }); v = Math.min(hi, Math.max(lo, v + (rnd() - 0.5) * vol)); }
  return s;
}

function bcSpec(over) {
  const xt = []; let x = 58;
  for (let i = 0; i < 24; i++) { xt.push({ x: Math.round(x), text: pad2(i % 12 + 1) + '/' + (2025 + Math.floor(i / 12)) }); x += 16.2; }
  const series = walk(53, 443, 150, 9, 70, 290);
  endAt(series, 65.4);
  series.forEach(p => { p.v = Math.min(290, Math.max(63, p.v)); });
  series[series.length - 1].v = 65.4;
  // druhý trh se drží u prvního, občas se o pár korun odchýlí
  const series2 = series.map((p, i) => ({ x: p.x, v: Math.min(292, Math.max(61, p.v + (i % 37 < 6 ? 9 : i % 53 < 4 ? -8 : (rnd() - 0.5) * 3))) }));
  return { H: 316, ax: 50, over, price: { y0: 26, y1: 157, dy: 131 / 5, v0: 300, step: 50, dec: 0 }, xTicks: xt, series, series2,
    vol: { y0: 216, y1: 258, labels: ['100 000', '50 000', '0'] }, volume: xx => 2000 + ((xx * 7919) % 97) * 600,
    vol2: { y0: 270, y1: 312, labels: ['20 000', '10 000', '0'] }, volume2: xx => ((xx * 31) % 23) * 500,
    page: { multi: true, on: 504, kurz: '16:09 - 65,40', zm: 'Změna(2R)', zmv: '-47,60 (-42,12%)', now: '2026-12-23T16:20:00' } };
}

const SPECS = {
  // 2 roky: měsíční značky MM/RRRR, osa po obchodních dnech
  '2r': () => {
    const xt = []; let x = 58;
    for (let i = 0; i < 24; i++) { xt.push({ x: Math.round(x), text: pad2(i % 12 + 1) + '/' + (2025 + Math.floor(i / 12)) }); x += 16.2; }
    const series = walk(53, 443, 10.95, 0.11, 9.7, 12.8);
    endAt(series, 10.6);
    return { ax: 50, price: { y0: 26, y1: 157, dy: 131 / 7, v0: 13, step: 0.5, dec: 1 }, xTicks: xt, series,
      vol: { y0: 216, y1: 260, labels: ['600 000', '400 000', '200 000', '0'] }, volume: xx => 60000 + ((xx * 7919) % 97) * 2500,
      page: { on: 504, kurz: '16:00 - 10,60', zm: 'Změna(2R)', zmv: '-0,35 (-3,20%)', now: '2026-12-23T16:20:00' } };
  },
  // 1 den: půlhodinové značky od 13:00, čárkovaná čára předchozího závěru, obchodování teprve začalo
  '1d': () => {
    const xt = [];
    for (let i = 0; i < 27; i++) { const m = 13 * 60 + i * 30; xt.push({ x: Math.round(47 + i * 15.27), text: pad2(Math.floor(m / 60) % 24) + ':' + pad2(m % 60) }); }
    const w = walk(119, 141, 10.62, 0.05, 10.59, 10.742, 2);
    w[w.length - 1].v = 10.62;
    const series = [{ x: 57, v: 10.64 }, { x: 117, v: 10.64 }].concat(w);
    return { ax: 44, price: { y0: 26, y1: 166, dy: 28, v0: 10.75, step: 0.05, dec: 2 }, xTicks: xt, series, ref: 10.64,
      vol: { y0: 213, y1: 260, labels: ['15 000', '10 000', '5 000', '0'] }, volume: xx => (xx >= 123 ? (xx === 123 ? 12400 : ((xx * 31) % 5) * 700) : 0),
      page: { on: 1, kurz: '16:07 - 10,62', zm: 'Změna(1D)', zmv: '-0,02 (-0,19%)', now: '2026-12-23T16:20:00' } };
  },
  // 5 dní: každý den 13:00–02:00 za sebou, značky po 3 hodinách
  '5d': () => {
    const xt = [];
    for (let dday = 0; dday < 5; dday++) ['13:00', '16:00', '19:00', '22:00'].forEach((t, i) => xt.push({ x: 53 + dday * 78 + i * 18, text: t }));
    let series = [], v = 10.15;
    for (let dday = 0; dday < 5; dday++) {
      const a = 53 + dday * 78 + 15, b = dday === 4 ? a + 18 : a + 39, w = walk(a, b, v, 0.06, 10.12, 11.15);
      series = series.concat(w); v = w[w.length - 1].v + 0.08;
    }
    endAt(series, 10.675);
    series.forEach(p => { p.v = Math.min(11.17, Math.max(10.13, p.v)); });
    return { ax: 50, price: { y0: 26, y1: 166, dy: 140 / 11, v0: 11.2, step: 0.1, dec: 1 }, xTicks: xt, series,
      vol: { y0: 213, y1: 260, labels: ['100 000', '50 000', '0'] }, volume: xx => ((xx - 53) % 78 >= 15 && (xx - 53) % 78 <= 54 ? 4000 + ((xx * 13) % 11) * 3000 : 0),
      page: { on: 5, kurz: '16:09 - 10,675', zm: 'Změna(5D)', zmv: '0,52 (5,07%)', now: '2026-12-23T16:20:00' } };
  },
  // 1 měsíc: značka na každý obchodní den, popisky DD.MM.
  '1m': () => {
    const days = ['23.11.', '24.11.', '25.11.', '27.11.', '30.11.', '01.12.', '02.12.', '03.12.', '04.12.', '07.12.', '08.12.', '09.12.', '10.12.', '11.12.', '14.12.', '15.12.', '16.12.', '17.12.', '18.12.', '21.12.', '22.12.', '23.12.'];
    const xt = days.map((t, i) => ({ x: Math.round(61 + i * 17.81), text: t }));
    const series = xt.map((t, i) => ({ x: t.x, v: 1271 + Math.round((Math.sin(i / 2.2) * 38 + (rnd() - 0.5) * 30) * 2) / 2 }));
    series[series.length - 1].v = 1271;
    return { ax: 50, price: { y0: 26, y1: 164, dy: 138 / 6, v0: 1340, step: 20, dec: 0 }, xTicks: xt, series,
      vol: { y0: 214, y1: 260, labels: ['80 000', '60 000', '40 000', '20 000', '0'] }, volume: xx => (xt.some(t => t.x === xx) ? 18000 + ((xx * 17) % 9) * 6000 : 0),
      page: { on: 21, kurz: '16:20 - 1 271,00', zm: 'Změna(1M)', zmv: '-5,00 (-0,39%)', now: '2026-12-23T16:20:00' } };
  },
  // pražský titul: dva trhy v jednom grafu (BCPPX modře, RM-Systém zeleně) a dva panely objemů
  'bc': () => bcSpec('green'),
  'bc2': () => bcSpec('blue'),
  // vývoj portfolia: menší obrázek, bez objemů, osa přes nulu se záporným popiskem, značky po půl roce
  'pf': (total = 30969.09, step = 10000) => {
    const xt = [], k = step / 10000;
    for (let i = 0; i < 12; i++) xt.push({ x: Math.round(60 + i * 22.3), text: (i % 2 ? '10' : '04') + '/' + (2021 + Math.floor(i / 2)) });
    const series = walk(60, 322, 0, 1600 * k, -1e9, 1e9), n = series.length, d = total - series[n - 1].v;
    series.forEach((p, i) => { p.v = Math.min(3.9 * step, Math.max(-0.9 * step, p.v + d * Math.pow(i / (n - 1), 1.6) - 7000 * k * Math.sin(Math.PI * Math.min(1, i / (n - 1) * 2)))); });
    series[n - 1].v = total;
    return { W: 330, H: 200, title: false, ax: 56, xr: 324, price: { y0: 12, y1: 132, dy: 24, v0: 4 * step, step, dec: 0 }, xTicks: xt, series,
      page: { vyvoj: true, now: '2026-12-23T16:20:00' } };
  }
};

module.exports = { render, png, SPECS, EBX };
