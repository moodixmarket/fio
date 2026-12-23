// Kontrola převodu obrázku grafu na čísla: vyrobí zkušební grafy se známými hodnotami a porovná je s odečtenými.
// Spuštění: node test/check-chart.js
'use strict';
const { render, SPECS, EBX } = require('./chartimg.js');
let fail = 0;
const ok = (cond, msg) => { if (!cond) { fail++; console.log('  CHYBA: ' + msg); } };

for (const name of Object.keys(SPECS)) {
  const spec = SPECS[name](), img = render(spec);
  let m;
  try { m = EBX.digitize(img.rgba, img.W, img.H, { second: !!spec.series2 }); } catch (e) { fail++; console.log(name + ': převod selhal – ' + e.message); continue; }
  const byX = new Map(m.pts.map(p => [p.x, p]));
  let maxErr = 0, miss = 0, volErr = 0;
  img.truth.forEach(t => {
    const p = byX.get(t.x);
    if (!p) { miss++; return; }
    maxErr = Math.max(maxErr, Math.abs(p.v - t.v) / img.res);
    if (m.vol) volErr = Math.max(volErr, Math.abs((p.vol || 0) - t.vol));
  });
  const texts = m.xTicks.map(t => t.text).join(' '), want = spec.xTicks.map(t => t.text).join(' ');
  const time = EBX.timeAxis(m, new Date(spec.page.now));
  const lastT = img.truth[img.truth.length - 1], last = m.pts[m.pts.length - 1];
  console.log(`${name}: bodů ${m.pts.length}/${img.truth.length}, největší odchylka ${maxErr.toFixed(2)} bodu obrázku, ` +
    `poslední ${last.v.toFixed(4)} (správně ${lastT.v.toFixed(4)}), objem ±${Math.round(volErr)}, ` +
    `závěr ${m.ref ? m.ref.v.toFixed(4) : '–'}, čas ${time ? time.kind + ': ' + time.at(m.pts[0].x) + ' … ' + time.at(last.x) : 'nepřečten'}`);
  ok(texts === want, 'popisky času: ' + texts + ' ≠ ' + want);
  ok(Math.abs(m.res - img.res) < img.res * 0.02, 'měřítko osy ' + m.res + ' ≠ ' + img.res);
  ok(miss <= 2 && m.pts.length - img.truth.length <= 8, 'rozsah dat: chybí ' + miss + ', navíc ' + (m.pts.length - img.truth.length));
  // u denních grafů se strmými skoky je v rozích křivky odchylka větší
  // dva trhy, druhá křivka navrchu (nejhorší případ, pořadí kreslení u Fio neznáme): kde první křivku zakrývá
  // skok druhé, nedá se první přečíst a drží se sousední úroveň
  ok(maxErr <= (/d$/.test(name) ? 2.6 : spec.over === 'green' ? 4.5 : 1.5), 'odchylka křivky ' + maxErr.toFixed(2) + ' bodu');
  ok((spec.ref != null) === !!m.ref && (!m.ref || Math.abs(m.ref.v - spec.ref) <= img.res), 'předchozí závěr');
  ok(spec.vol ? !!m.vol && volErr <= m.vol.res * 1.2 : !m.vol, 'objem: odchylka ' + Math.round(volErr) + ', 1 bod = ' + Math.round(m.vol ? m.vol.res : 0));
  ok(!!time, 'časová osa');
  if (spec.series2) {
    let bad = false;
    try { EBX.digitize(img.rgba, img.W, img.H); } catch (e) { bad = true; }
    ok(m.second && bad, 'druhá křivka: bez povolení má čtení odmítnout, s povolením ji ohlásit');
  }
  if (name === 'pf') {
    const lo = Math.min(...m.pts.map(p => p.lo)), tlo = Math.min(...img.truth.map(t => t.v));
    ok(m.step === 10000 && Math.abs(lo - tlo) <= img.res * 2, 'záporná část osy: minimum ' + Math.round(lo) + ' ≠ ' + Math.round(tlo));
  }
}
console.log(fail ? fail + ' chyb' : 'vše v pořádku');
process.exit(fail ? 1 : 0);
