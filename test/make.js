// Vygeneruje zkušební stránky se stejnou strukturou HTML, jakou má e-Broker (ověřeno na živých stránkách),
// ale se smyšlenými daty. Spuštění: node test/make.js
'use strict';
const fs = require('fs'), path = require('path');
const out = (name, html) => fs.writeFileSync(path.join(__dirname, name), html);

const okno = "onclick=\"okno(650, 450, 'orders' )\" target=\"orders\"";
const ico = (file, alt) => `<img src="pict/${file}.gif" width="13" height="12" alt="${alt}" title="${alt}">`;
const buySell = (id, extra = '') =>
  `<a href="e-pokyn_univ.cgi?ceninaId=${id}${extra}&amp;smer=1" ${okno}>${ico('nakup', 'Nákup')}</a>&nbsp;<a href="e-pokyn_univ.cgi?ceninaId=${id}${extra}&amp;smer=-1" ${okno}>${ico('prodej', 'Prodej')}</a>`;
const vv = (id = '', extra = '') =>
  `<a href="e-pokyn_vv.cgi?ceninaId=${id}${extra}&amp;smer=1" ${okno}>${ico('vklad', 'Vklad')}</a>&nbsp;<a href="e-pokyn_vv.cgi?ceninaId=${id}${extra}&amp;smer=-1" ${okno}>${ico('vyber', 'Výběr')}</a>`;
const cp = (id, text) => `<a href="e-portfolio.cgi?TICKERID1=${id}&amp;menu=1">${text}</a>`;
const td = (cls, v) => `<td class=" ${cls}">${v === '' || v == null ? '&nbsp;' : v}</td>`;
const sgn = v => (/^-/.test(v) ? 'neg' : /^0(,0+)?%?$/.test(v) ? 'eq' : 'pos');
const num = v => td(v ? sgn(v) + ' r' : 'r', v);

const index = (name, dir, val, time, pct, closed) => `
  <td class="top-menu-item index">
   <div class="clear"><p class="f-left"${closed ? ' style="text-decoration:line-through;"' : ''}> ${name} <img src="pict/new-${dir}.gif" alt="${dir}"> </p><p class="f-right">${val}</p></div>
   <div class="clear male"><p class="f-left">${time}</p><p class="f-right">${pct}</p></div>
  </td>`;

const SUB = ['Stav', 'Investice', 'Vývoj', 'BCPPX - Prime market', 'RMS - Easy Click', 'Podílové fondy', 'Dluhopisy Fio'];
const sel = (on) => (on ? 'menu-item-selected' : 'menu-item');

function chrome(script, title, body, leftExtra = '') {
  const pf = script === 'e-portfolio.cgi';
  return `<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01 Transitional//EN">
<!-- Zkušební stránka (vygenerováno test/make.js): struktura jako e-Broker, data smyšlená. -->
<html data-ebx-test>
<head><meta charset="utf-8"><title>${title} - demo123 - 12:03:20</title>
<script>function okno(){} function refresh(){} var refreshTimeout=60; function updateRefreshInterval(){} function doRefresh(){} function showLimit(){}</script></head>
<body onload="">
<div id="all">
<div id="menu">
 <table class="top-menu"><tbody><tr>
  ${index('ČR', 'up', '2 611,06', '11:54', '0,27%')}${index('USA', 'eq', '49 781,23', '22:10', '0,00%', true)}${index('SRN', 'up', '26 283,29', '11:55', '1,32%', true)}${index('PLN', 'down', '4 076,05', '22.12.26', '-0,41%', true)}
  <td class="top-menu-item-selected index"><div class="clear"><p class="f-left"> Všechny </p></div></td>
  <td class="top-menu-item"><div class="clear"><a href="e-gsetting.cgi?script_name=${script}">Globální&nbsp;nastavení</a></div><div class="clear"><a href="e-smlouvy.cgi">Smlouvy a služby</a></div></td>
  <td class="top-menu-item"><div class="clear"><a href="e-zpravy.cgi" class="new-message">Moje zprávy (3)</a></div><div class="clear"><a href="e-vypisy.cgi" onclick="okno(800, 600, 'vypisy' )" target="vypisy">Výpisy</a></div></td>
  <td class="top-menu-item"><div class="clear"><a href="e-logout.cgi?lng=1&amp;skin=blue">Odhlášení</a></div><div class="clear"><a href="http://www.fio.cz/akcie-investice/e-broker/pruvodce-e-broker" onclick="okno(800, 600, 'firststep' )" target="firststep">Průvodce</a></div></td>
 </tr></tbody></table>
 <hr class="textove">
 <div id="main-menu">
  <div class="${sel(script === 'e-pokyny.cgi')}" style="position: relative"><div><a href="e-pokyny.cgi" title=""><img src="pict/ebrmenu-pokyny.gif" alt="">&nbsp;Pokyny</a></div></div>
  <div class="${sel(script === 'e-obchody.cgi')}" style="position: relative"><div><a href="e-obchody.cgi" title=""><img src="pict/ebrmenu-obchody.gif" alt="">&nbsp;Obchody</a></div></div>
  <div class="${sel(script === 'e-penize.cgi')}" style="position: relative"><div><a href="e-penize.cgi" title=""><img src="pict/ebrmenu-penize.gif" alt="">&nbsp;Peníze</a></div></div>
  <div class="${sel(pf)}" style="position: relative"><div><a href="e-portfolio.cgi" title=""><img src="pict/ebrmenu-pokyny.gif" alt="">&nbsp;Portfolio</a></div>
   <div id="a4" style="display: none;" class="popup">${SUB.map((s, i) => `<p><a href="e-portfolio.cgi?menu=${i}" class="smt">&nbsp;${s}&nbsp;&nbsp;</a></p>`).join('')}</div>
  </div>
  <div class="menu-item" style="position: relative"><div><a href="e-ipos.cgi" title=""><img src="pict/ebrmenu-ipo.gif" alt="">&nbsp;Úpisy</a></div></div>
 </div>
 <div id="sub-menu">${pf ? `<span class="menu-item"><b>Portfolio:</b></span>${SUB.map((s, i) => `<span class="menu-item"><a href="e-portfolio.cgi?menu=${i}">${s}</a></span>`).join(' ')}
  <span class="f-right">Pohledy: <select name="view_name"><option value="Standard" selected="selected">Standard</option></select></span>` : ''}</div>
</div>
<div id="main">
 <div id="main-left"><div id="main-left-in" class="left">
  <p class="lang-switch"><a style="color:red;font-weight: bold;" href="e-smlouvy.cgi">Nový účet DIP</a></p><br>
  <p class="lang-switch"><a href="?lng=1">cz</a> <a href="?lng=2">en</a> <a href="?lng=3">sk</a></p><p>&nbsp;</p>
  <form method="get" action="e-portfolio.cgi"><input type="hidden" name="from_jdi_na" value="1"><input type="hidden" name="menu" value="1"><span>Jdi na CP</span><br>
   <input type="text" name="jdi_na_cenina" size="10"><input type="hidden" name="jdi_na_mode" size="10" value=""><input type="submit" class="button marg-bottom" value="Zobraz"><br></form>
  <form><input type="hidden" name="search_all" value="1"><span>Najdi CP</span><br><input type="text" id="Find_Ticker" name="Find_Ticker" size="10" value=""><input type="submit" value="Zobraz" class="button marg-bottom" onclick="return false;"><br></form>
  ${leftExtra}
  <p id="portf_list"><span style="margin-bottom: 2px;"><b>Portfolio:</b></span><br>
   <img src="pict/arrow_small.gif" width="4" height="5" alt="">&nbsp;<a href="?ID_klient_ucet=1000000000">základní OÚ: 1000000000</a><br>
   <a href="?ID_klient_ucet=20001">DAX</a><br><a href="?ID_klient_ucet=20002">Nasdaq 100</a><br></p><p>&nbsp;</p>
 </div></div>
 <div id="main-right"><div id="main-right-in"><table class="table-in-right"><tbody><tr><td colspan="2" class="td-in-help"><div class="f-left">Trh: Všechny | ${title} - demo123</div></td></tr>
 <tr><td class="td-in-right">
  <div id="footer-left">Kurzy a objemy BCPPX jsou zpožděny o 15 minut</div>
  ${body}
 </td></tr></tbody></table></div></div>
</div>
</div>
<script src="../extension/src/styles.js"></script>
<script src="../extension/src/parse.js"></script>
<script src="../extension/src/chart.js"></script>
<script src="../extension/src/ui.js"></script>
<script src="../extension/src/app.js"></script>
</body>
</html>
`;
}

// ── Společné tabulky ─────────────────────────────────────
// Smyšlené portfolio. Z jedné tabulky se počítá Stav i Vývoj, aby součty seděly.
// id, název, symbol, množství, kurz, měna, změna %, objem v tis. ks, dividendy (Stav), nákupy v CZK, výnosy (Vývoj), výnos IRR %
const FX = { CZK: 1, USD: 22.855, EUR: 24.42 };
const DEMO = [
  [1001, 'APPLE', 'AAPL', 8, 341.18, 'USD', -0.11, 73.49, 8.16, 49072, 139.69, 27.40],
  [1002, 'NVIDIA', 'NVDA', 20, 135.79, 'USD', 0.73, 181.87, 0, 38450, 12.40, 41.85],
  [1003, 'ČEZ', 'BAACEZ', 40, 1283, 'CZK', 0.16, 612.00, 1880, 34800, 1880, 52.87],
  [1004, 'KOMERČNÍ BANKA', 'BAAKOMB', 25, 1003, 'CZK', -0.30, 118.00, 2275, 19875, 2275, 21.36],
  [1005, 'MICROSOFT', 'MSFT', 5, 478.35, 'USD', -0.61, 24.18, 3.32, 41210, 96.20, 14.92],
  [1006, 'ERSTE GROUP BANK', 'BAAERBAG', 30, 1612, 'CZK', 0.94, 86.40, 1215, 27900, 1215, 38.10],
  [1007, 'ASML HOLDING N.V.', 'ASME', 2, 1262.60, 'EUR', 0.69, 2.83, 0, 43120, 310.50, 19.74],
  [1008, 'MONETA MONEY BANK', 'BAAMONET', 180, 158.40, 'CZK', 0.38, 412.70, 1800, 19440, 1800, 24.05],
  [1009, 'ISHARES BITCOIN ETF', 'IBIT', 20, 26.74, 'USD', -1.42, 4796.37, 0, 13100, 0, -6.70],
  [1010, 'KS HUMANOID ETF', 'KOID', 15, 34.56, 'USD', 0, 12.10, 0, 11200, 0, 5.31],
  [1011, 'COCA-COLA', 'KO', 12, 68.92, 'USD', 0.22, 18.66, 6.11, 16480, 204.10, 9.84],
  [1012, 'SAP SE', 'SAP', 4, 214.30, 'EUR', -0.48, 1.92, 0, 22750, 88.00, -4.12],
  [1013, 'TESLA', 'TSLA', 3, 412.60, 'USD', 1.87, 96.31, 0, 21890, 0, 12.66],
  [1014, 'PHILIP MORRIS ČR', 'BAATABAK', 1, 17820, 'CZK', -0.22, 0.41, 1310, 15900, 1310, 11.48]
].map(r => {
  const maj = Math.round(r[3] * r[4] * FX[r[5]] * 100) / 100, chg = Math.round(maj * r[6] / (100 + r[6]));
  return { id: r[0], name: r[1], sym: r[2], qty: r[3], price: r[4], chp: r[6], vol: r[7], div: r[8], cost: r[9], vyn: r[10], irr: r[11], maj, chg, zisk: Math.round((maj - r[9] + r[10]) * 100) / 100 };
});
// české zápisy čísel, jak je posílá e-Broker
const cz = (n, d = 2) => { const [a, b] = Math.abs(n).toFixed(d).split('.'); return (n < 0 ? '-' : '') + a.replace(/\B(?=(\d{3})+$)/g, ' ') + (b ? ',' + b : ''); };
const TOT = { maj: DEMO.reduce((a, p) => a + p.maj, 0), chg: DEMO.reduce((a, p) => a + p.chg, 0), zisk: DEMO.reduce((a, p) => a + p.zisk, 0), vyn: DEMO.reduce((a, p) => a + p.vyn, 0) };
const POS = DEMO.map(p => [p.id, p.name, p.sym, String(p.qty), cz(p.price), cz(p.chp) + '%', cz(p.vol), cz(p.maj), cz(p.chg), p.div ? cz(p.div) : '']);
const CASH = [[900, 'CZK', '34 250,40', '34 250,40'], [901, 'EUR', '310,00', '7 570,20'], [902, 'PLN', '120,00', '690,00'], [903, 'USD', '1 268,50', '28 982,30']];
const CASH_CZK = CASH.reduce((a, c) => a + +c[3].replace(/ /g, '').replace(',', '.'), 0);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function portfolioFull() {
  const rows = POS.map((p, i) => `<tr class="${i % 2 ? 'o' : 'e'}"><td class="">${buySell(p[0])}</td>${td('l w', cp(p[0], esc(p[1])))}${td('l', cp(p[0], p[2]))}${num(p[3])}
   <td class=" pos r"><span class="kurz">${p[4]} </span>&nbsp;<span class="zmena"></span></td>${num(p[5])}${num(p[6])}${num(p[7])}${num(p[8])}${td('eq r', '0')}${num(p[9])}</tr>`);
  const cash = CASH.map((c, i) => `<tr class="${i % 2 ? 'e' : 'o'}"><td class="">&nbsp;</td>${td('l w', cp(c[0], c[1]))}${td('l', cp(c[0], c[1] + '(OU)'))}${num(c[2])}
   <td class=" r"><span class="kurz"></span>&nbsp;<span class="zmena"></span></td>${td('r')}${td('r')}${num(c[3])}${td('r')}${td('r')}${td('r')}</tr>`);
  return `<form action="e-portfolio.cgi" method="get"><table id="portfolio_table" class="data_table"><tbody>
  <tr class="title_row"><th colspan="11"><span class="main_header_row_text">${vv()}&nbsp;Portfolio: základní OÚ: 1000000000</span></th></tr>
  <tr class="col_row"><th>Pokyn</th><th>Název CP</th><th>Symbol</th><th>Množství</th><th>Kurz</th><th>Změna proti close v %</th><th>Objem v tis. ks.</th><th>Majetek</th><th>Změna proti close</th><th>Blokováno v CDCP</th><th>Dividendy</th></tr>
  ${rows.join('\n')}${cash.join('\n')}
  <tr class="o"><td class="">&nbsp;</td>${td('l w')}${td('l sum', 'Součet (CZK)')}${td('r sum')}<td class=" r sum"><span class="kurz"></span>&nbsp;<span class="zmena"></span></td>${td(sgn(cz(TOT.chg)) + ' r sum', cz(TOT.chg / (TOT.maj + CASH_CZK - TOT.chg) * 100) + '%')}${td('r sum')}${td('pos r sum', cz(TOT.maj + CASH_CZK))}${td(sgn(cz(TOT.chg)) + ' r sum', cz(TOT.chg))}${td('r sum')}${td('r sum')}</tr>
  </tbody></table></form>`;
}
function portfolioShort() {
  const rows = POS.map((p, i) => `<tr class="${i % 2 ? 'o' : 'e'}"><td class="">${buySell(p[0])}</td>${td('l', cp(p[0], p[2]))}
   <td class=" pos r"><span class="kurz">${p[4]} </span>&nbsp;<span class="zmena"></span></td>${num(p[5])}${num(p[8])}${num(p[6])}${num(p[3])}${num(p[7])}</tr>`);
  return `<form action="e-portfolio.cgi" method="get"><table id="portfolio_table" class="data_table"><tbody>
  <tr class="title_row"><th colspan="8"><span class="main_header_row_text">${vv()}&nbsp;Portfolio: základní OÚ: 1000000000</span></th></tr>
  <tr class="col_row"><th>Pokyn</th><th>Symbol</th><th>Kurz</th><th>Změna v %</th><th>Změna proti close</th><th>Objem v tis. ks.</th><th>Množství</th><th>Majetek</th></tr>
  ${rows.join('\n')}</tbody></table></form>`;
}
const detailIco = id => `&nbsp;<a href="e-pokyn_detail.cgi?pokynId=${id}" onclick="okno(500, 400, 'detail' )" target="detail"><img src="pict/detail.gif" width="13" height="12" alt="Detail pokynu"></a>`;
const pokynyMini = `<table id="pokyny_table" class="data_table"><tbody>
  <tr class="title_row"><th colspan="8"><div style="float:left">Pokyny / <a href="e-portfolio.cgi?pot_menu=1">Obchody</a></div><div style="float:right"><a href="e-portfolio.cgi?pokyny_vse=0&amp;pot_menu=0">Aktivní</a> / Vše</div></th></tr>
  <tr class="col_row"><th>&nbsp;</th><th>Symbol</th><th>Směr</th><th>Detail pokynu</th><th>Množství / Objem</th><th>Cena</th><th>Uspokojeno</th><th>Stav pokynu</th></tr>
  <tr class="e">${td('c')}${td('l', cp(1002, 'NVDA'))}${td('c', ico('nakup', 'Nákup'))}${td('c', detailIco(1))}${num('5')}${num('132,50')}${td('eq r', '0')}${td('l w', 'aktivní')}</tr>
  <tr class="o">${td('c')}${td('l', cp(1007, 'ASME'))}${td('c', ico('prodej', 'Prodej'))}${td('c', detailIco(2))}${num('2')}${num('1 310,00')}${td('eq r', '0')}${td('l w', 'odmítnut při validaci FIO')}</tr>
  <tr class="e">${td('c')}${td('l', cp(903, 'USD'))}${td('c', ico('nakup', 'Nákup'))}${td('c', detailIco(3))}${td('r')}${td('r')}${num('500')}${td('l w', 'uspokojen')}</tr>
 </tbody></table>`;
const zpravy = `<table id="zpravy_table" class="data_table"><tbody>
  <tr class="title_row"><th colspan="2"> Zprávy </th></tr><tr class="col_row"><th>&nbsp;</th><th>&nbsp;</th></tr>
  <tr class="e"><td class=" c col_date">23.12. 11:48</td><td class=" w"><a target="_blank" href="https://www.fio.cz/zpravodajstvi_detail.php?id=1"><i>Pražská burza drží zisky, index PX táhnou energetika a banky</i></a></td></tr>
  <tr class="o"><td class=" c col_date">23.12. 10:32</td><td class=" w"><a target="_blank" href="https://www.fio.cz/zpravodajstvi_detail.php?id=2"><i>Vývoj cen komodit: Ropa (-0,41 %), pšenice (-0,12 %), zlato (+0,35 %)</i></a></td></tr>
  <tr class="e"><td class=" c col_date">22.12. 17:05</td><td class=" w"><a target="_blank" href="https://www.fio.cz/zpravodajstvi_detail.php?id=3"><i>Koruna vůči euru posiluje a drží se u 24,43</i></a></td></tr>
 </tbody></table>`;

// ── Stránky ──────────────────────────────────────────────
out('stav.html', chrome('e-portfolio.cgi', 'Portfolio/Stav', `<br>${portfolioFull()}\n${pokynyMini}\n${zpravy}`));

// Graf na detailu: obrázek vyrobí test/chartimg.js se stejnou stavbou jako grafy e-Brokeru.
const { render, png, SPECS } = require('./chartimg.js');
const periods = [['1 D', 1], ['2 D', 2], ['5 D', 5], ['10 D', 10], ['1 M', 21], ['3 M', 63], ['6 M', 126], ['9 M', 189], ['1 R', 252], ['2 R', 504], ['5 R', 1260]];
const detailFiles = { 1: 'detail-1d.html', 5: 'detail-5d.html', 21: 'detail-1m.html', 504: 'detail.html' };
const detailFor = (key, pg) => (key === 'bc' ? 'detail-bcpp.html' : detailFiles[pg.on]);
for (const key of Object.keys(SPECS)) {
  if (key === 'pf' || key === 'bc2') continue;                              // graf vývoje portfolia patří na stránku Vývoj
  const spec = SPECS[key](), img = render(spec), pg = spec.page, file = 'e-graph_java-' + key + '.png';
  fs.writeFileSync(path.join(__dirname, file), png(img.rgba, img.W, img.H));
  out(detailFor(key, pg), chrome('e-portfolio.cgi', 'Portfolio/Investice (KOID)', `
 <script type="text/javascript">/* write_cookie('TICKERID1', '1006', 365 ); */</script>
 <table class="data_table"><tbody><tr class="title_row_with_icons"><th>
  <div style="float:left;">&nbsp;${vv(1006, '&amp;trh=USA-NASDAQ')} &nbsp;KS HUMANOID ETF (USA-NASDAQ : KOID) <sup><font size="1">M</font></sup>&nbsp;</div>
  <div style="float:right;vertical-align:center">${buySell(1006, '&amp;trh=USA-NASDAQ')} &nbsp;<a href="e-pokyn_prevod_cp.cgi?ceninaId=1006" ${okno}><img src="pict/ebj-icon-prevod-cp.gif" alt="Převod CP mezi majetkovými účty" title="Převod CP mezi majetkovými účty" width="12" height="12"></a> &nbsp;</div>
 </th></tr></tbody></table>
 <table class="data_table" id="graph_cp_table1"><tbody><tr class="col_row"><th>${pg.multi ? 'Kurz (hloubka trhu)' : 'Kurz '}</th><th>Změna</th><th>${pg.zm}</th><th> Objem v tis. ks. </th></tr>
  <tr class="e"><td class="c"> ${pg.kurz}</td><td class="c "> -0,04 (-0,37%)</td><td class="c "> ${pg.zmv}</td><td class="c">12,10</td></tr></tbody></table>
 <table class="data_table" id="graph_cp_table2"><tbody><tr class="col_row"><th>${pg.multi ? 'Denní rozsah (přehled obchodů)' : 'Denní rozsah '}</th><th>Poptávka</th><th>Nabídka</th><th>Prům. Objem v tis. ks.</th></tr>
  <tr class="e"><td class="c"> &nbsp; </td><td class="c"> 10,62 (700 ks ) </td><td class="c"> 10,73 (300 ks ) </td><td class="c">118,40</td></tr></tbody></table>
 <table class="data_table" id="graph_cp_table3"><tbody><tr class="col_row"><th>Roční rozsah</th><th>Zisk na akci</th><th>P/E</th><th>Kapitalizace v mil.</th></tr>
  <tr class="e"><td class="c"> 10,08 - 12,52</td><td class="c"></td><td class="c"></td><td class="c"></td></tr></tbody></table>
 <table class="data_table" id="graph_cp_table3"><tbody><tr class="col_row"><th>Dividenda</th><th>Dividendový výnos v %</th><th>Cena / účetní hodnota</th><th><a href="https://www.fio.cz/bankovni-sluzby/uvery/margin/usa" target="_blank">Maximální páka</a></th></tr>
  <tr class="e"><td class="c"></td><td class="c"></td><td class="c"></td><td class="c">2,00</td></tr></tbody></table>
 <div style="text-align:center;"><img alt="graph" src="${file}?grf_cenina_id=1006&amp;grf_width=450&amp;grf_height=266" width="450" height="266"> </div>
 <form action="" method="get"><input type="hidden" value="" name="graph_cp_trh"><input type="hidden" value="${pg.on}" name="doba_grafu"><input type="hidden" value="1006" name="TICKERID1">
  <div style="margin-bottom: 4px;text-align:center;">Doba: ${periods.map(p => `<a href="${detailFiles[p[1]] || '?TICKERID1=1006&amp;doba_grafu=' + p[1]}"${p[1] === pg.on ? '' : ' style="font-weight:normal"'}>${p[0]}</a>`).join(' ')}</div></form>
 ${pokynyMini}\n${portfolioShort()}\n${zpravy}`));
}

// Graf vývoje končí na celkovém zisku; krok osy se volí podle něj.
const pfStep = [10000, 20000, 25000, 50000, 100000].find(k => k * 3.6 >= TOT.zisk) || 200000;
const pfImg = render(SPECS.pf(Math.round(TOT.zisk * 100) / 100, pfStep));
fs.writeFileSync(path.join(__dirname, 'e-graph_java-pf.png'), png(pfImg.rgba, pfImg.W, pfImg.H));
const vy = DEMO.map(p => [p.sym, '0', '0,00', '0,00', String(p.qty), cz(p.cost), '', p.vyn ? cz(p.vyn) : '', String(p.qty), cz(p.price), cz(p.maj), cz(p.zisk), cz(p.irr) + '%']);
out('vyvoj.html', chrome('e-portfolio.cgi', 'Portfolio/Vývoj', `<br>
 <table id="portfolio_vyvoj_table" class="data_table"><tbody>
  <tr class="title_row"><th colspan="15"><div style="float:left">Portfolio:&nbsp;základní OÚ: 1000000000&nbsp;-&nbsp;<i>Vývoj&nbsp;(&nbsp;1.1.2001&nbsp;-&nbsp;23.12.2026&nbsp;)</i></div>
   <div style="float:right">&nbsp;<a href="e-portfolio.cgi?menu=2&amp;export=1"><img border="0" src="pict/export.gif" width="16" height="16" alt="export"></a>&nbsp;</div></th></tr>
  <tr><td colspan="2" class="head-b">&nbsp;</td><td colspan="3" class="head-b">Stav portfolia na začátku</td><td colspan="4" class="head-b">Změna portfolia</td><td colspan="3" class="head-b">Stav portfolia na konci</td><td colspan="2" class="head-b">Výsledek</td></tr>
  <tr class="col_row"><th>Pokyn</th><th>Symbol</th><th>Akcie</th><th>Kurz</th><th>Majetek</th><th>Kusy</th><th>Nákup</th><th>Prodej</th><th>Výnosy</th><th>Akcie</th><th>Kurz</th><th>Majetek</th><th>Zisk</th><th>Výnos</th><th>Detail</th></tr>
  ${vy.map((r, i) => `<tr class="${i % 2 ? 'o' : 'e'}"><td class="">${buySell(1001 + i)}</td>${td('l sum br', cp(1001 + i, r[0]))}${r.slice(1, 12).map(num).join('')}<td class=" ${sgn(r[12])} r"><abbr lang="cz" title="IRR (Internal Rate of Return) viz. manuál">${r[12]}</abbr></td>${td('c', `<a href="e-portfolio.cgi?menu=2&amp;detail=${1001 + i}"><img src="pict/detail.gif" width="13" height="12" alt="Detail"></a>`)}</tr>`).join('\n')}
  <tr class="e"><td class="">&nbsp;</td>${td('l sum br', 'Součet (CZK)')}${td('r sum')}${td('r sum')}${td('eq r sum br', '0,00')}${td('r sum')}${td('r sum')}${td('r sum')}${td('pos r sum br', cz(TOT.vyn))}${td('r sum')}${td('r sum')}${td('pos r sum br', cz(TOT.maj))}${td('pos r sum', cz(TOT.zisk))}<td class=" pos r sum"><abbr lang="cz" title="IRR (Internal Rate of Return) viz. manuál">9,71%</abbr></td>${td('c sum')}</tr>
 </tbody></table>
 <span><b>Údaje uvedené ve vývoji portfolia jsou pouze orientační a nelze je použít jako podklad pro výpočet daňové povinnosti. K těmto účelům slouží záložka Obchody, kde jsou uvedeny všechny uskutečněné operace.</b></span>
 ${pokynyMini}
 <table class="data_table"><tbody><tr class="title_row"><th> Graf (1.1.2001 - 23.12.2026) </th></tr>
  <tr><td><div align="center"><form action="e-portfolio.cgi" method="get"><img src="e-graph_java-pf.png?portf=1" width="330" height="200" alt="Graf"><br>Srovnej CP v % <input type="text" value="" size="5" name="portf_ticker"> <input type="submit" class="button" value="Zobraz"></form></div></td></tr></tbody></table>`,
 `<form method="get" action="e-portfolio.cgi"><br><input type="hidden" name="menu" value="2"><span>Zobrazit vývoj</span><br><span>Od</span> <input type="text" name="portf_DAT_od" size="11" value=""><br><span>Do</span> <input type="text" name="portf_DAT_do" size="11" value=""><br><input type="submit" value="Zobraz" class="button marg-bottom"><br></form>`));

// Vývoj, kde graf končí jinde než zisk v součtovém řádku (na skutečném účtu to tak bývá)
out('vyvoj-lag.html', fs.readFileSync(path.join(__dirname, 'vyvoj.html'), 'utf8').replace('>' + cz(TOT.zisk) + '<', '>' + cz(TOT.zisk * 1.055) + '<'));

fs.mkdirSync(path.join(__dirname, 'pict'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'pict', 'helpBig.gif'), Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64'));

const pokynyFilter = `<form method="get" action="e-pokyny.cgi"><br><span>Platný od</span><br><input type="text" name="pokyny_DAT_od" size="11" value=""><br><span>Platný do</span><br><input type="text" name="pokyny_DAT_do" size="11" value=""><br><span>CP</span><br><input type="text" name="TICKER1_OP" size="11" value=""><br><span>Trh</span><br><select name="ID_trh"><option value="" selected="selected">--</option><option value="1">BCPPX</option><option value="2">RMS</option></select><br><input type="submit" value="Zobraz" class="button marg-bottom"><br></form>`;
const pokynyHead = `<tr class="title_row"><th colspan="12"> Pokyny: základní OÚ: 1000000000 (23.11.2026 - 23.12.2026) </th></tr>
  <tr class="col_row"><th>&nbsp;</th><th>Symbol</th><th>Směr</th><th>Detail</th><th>Cena</th><th>Množství</th><th>Uspokojeno</th><th>Platný od</th><th>Platný do</th><th>Stav pokynu</th><th>Pokyn ID</th><th>Datum podání</th></tr>`;
// Řádky s daty v tabulce pokynů jsem na živé stránce neviděl (uživatel žádné neměl) – odhad podle malé tabulky na Přehledu.
out('pokyny.html', chrome('e-pokyny.cgi', 'Pokyny', `<br><table id="pokyny_full_table" class="data_table"><tbody>${pokynyHead}
  <tr class="e">${td('c')}${td('l', cp(1002, 'NVDA'))}${td('c', ico('nakup', 'Nákup'))}${td('c', detailIco(1))}${num('132,50')}${num('5')}${td('eq r', '0')}${td('c', '22.12.2026')}${td('c', '29.12.2026')}${td('l w', 'aktivní')}${td('r', '4100000001')}${td('c', '22.12.2026 15:41')}</tr>
  <tr class="o">${td('c')}${td('l', cp(1007, 'ASME'))}${td('c', ico('prodej', 'Prodej'))}${td('c', detailIco(2))}${num('1 310,00')}${num('2')}${td('eq r', '0')}${td('c', '18.12.2026')}${td('c', '18.12.2026')}${td('l w', 'odmítnut při validaci FIO')}${td('r', '4100000002')}${td('c', '18.12.2026 09:02')}</tr>
 </tbody></table>`, pokynyFilter));
out('pokyny-prazdne.html', chrome('e-pokyny.cgi', 'Pokyny', `<br><table id="pokyny_full_table" class="data_table"><tbody>${pokynyHead}</tbody></table>`, pokynyFilter));

const ob = (i, d, smer, id, s, cena, pocet, mena, v) => `<tr class="${i % 2 ? 'o' : 'e'}">${td('c', d)}${td('c', smer)}${td('l', `<a href="e-cp.cgi?TICKERID1=${id}">${s}</a>`)}${num(cena)}${num(pocet)}${td('l', mena)}${v.slice(0, 6).map(x => (x ? td((/^-/.test(x) ? 'neg' : 'pos') + ' r', x) : td('r'))).join('')}${td('l', v[6])}</tr>`;
out('obchody.html', chrome('e-obchody.cgi', 'Obchody', `<br><table id="obchody_full_table" class="data_table"><tbody>
  <tr class="title_row"><th colspan="13"> Obchody: základní OÚ: 1000000000 (23.11.2026 - 23.12.2026)<div style="float:right">&nbsp;<a href="e-obchody.cgi?export=1"><img border="0" src="pict/export.gif" width="16" height="16" alt="export"></a>&nbsp;</div></th></tr>
  <tr class="col_row"><th>Datum obchodu</th><th>Směr</th><th>Symbol</th><th>Cena</th><th>Počet</th><th>Měna</th><th>Objem v CZK</th><th>Poplatky v CZK</th><th>Objem v USD</th><th>Poplatky v USD</th><th>Objem v EUR</th><th>Poplatky v EUR</th><th>Text FIO</th></tr>
  ${ob(0, '18.12.2026 00:00', '', 1010, 'BPE5', '0,27', '9,00', 'EUR', ['', '', '', '', '2,43', '0,00', 'BPE5 - Dividenda SRN'])}
  ${ob(1, '15.12.2026 10:14', '<img src="pict/prevod.gif" width="13" height="12" alt="Převod mezi měnami" title="Převod mezi měnami">', 903, 'USD', '1,0412345', '500,00', 'EUR', ['', '', '500,00', '', '-480,20', '0,00', 'Nákup'])}
  ${ob(2, '02.12.2026 16:31', ico('nakup', 'Nákup'), 1002, 'NVDA', '131,20', '5', 'USD', ['', '', '-656,00', '7,95', '', '', 'Nákup - 4100000000'])}
  <tr class="o">${td('c')}${td('c')}${td('l sum', 'Součet')}${td('r')}${td('r')}${td('l')}${td('r sum')}${td('r sum')}${td('neg r sum', '-156,00')}${td('pos r sum', '7,95')}${td('neg r sum', '-477,77')}${td('eq r sum', '0,00')}${td('l')}</tr>
 </tbody></table>`));

const bank = (m) => `${td('c', `<a href="e-pokyn_prevod_penez.cgi?menaSymbol=${m}&amp;klientId=1000000000" ${okno}><img src="pict/bank_prevod.gif" width="13" height="12" alt="Bankovní převod"></a>`)}${td('c', `<a href="e-pokyn_prevod_cm.cgi?menaSymbol=${m}&amp;klientId=1000000000" ${okno}><img src="pict/bank_prevod_cm.gif" width="13" height="12" alt="Bankovní převod"></a>`)}`;
const fx = (a, b) => `<a href="e-pokyn_smenarna.cgi?mena1=${a}&amp;mena2=${b}&amp;kurzInverzni=1" onclick="okno(650, 450, 'orders' ); doRefresh();" target="orders"><img src="pict/prevod.gif" alt="Prevod"></a>`;
const lim = t => `<span><img src="pict/detail.gif" width="13" height="12" onclick="showLimit(this)"></span><span class="limit" style="display:none;" onclick="$(this).hide()">${t}</span>`;
const pair = (i, a, r1, r2, l) => `<tr class="${i % 2 ? 'o' : 'e'}">${td('sum c', a + '/CZK')}${td('r', r1 + ' ' + fx(a, 'CZK'))}${td('r', r2 + ' ' + fx('CZK', a))}${td('r', r1 + ' ' + fx(a, 'CZK') + lim(l))}${td('r', r2 + ' ' + fx('CZK', a) + lim(l))}</tr>`;
out('penize.html', chrome('e-penize.cgi', 'Peníze', `<br>
 <table id="penize_table" class="data_table"><tbody>
  <tr class="title_row"><th colspan="9"> Přehled - základní OÚ: 1000000000 <div style="float: right;"><a href="e-penize.cgi?export=1"><img border="0" src="pict/export.gif" width="16" height="16" alt="export"></a></div></th></tr>
  <tr class="col_row"><th></th><th></th><th>Měna</th><th>Celkem</th><th>Na cestě</th><th>V nákupech</th><th>V prodejích</th><th>Kupní síla</th><th>Peníze k výběru</th></tr>
  ${CASH.map((c, i) => `<tr class="${i % 2 ? 'o' : 'e'}">${bank(c[1])}${td('l sum', c[1])}${num(c[2])}${td('r')}${i === 3 ? num('662,50') : td('r')}${td('r')}${num(c[2])}${num(c[2])}</tr>`).join('\n')}
 </tbody></table>
 <table id="penize_ucty_table" class="data_table"><tbody><tr class="title_row"><th colspan="3"> Vaše účty </th></tr><tr class="col_row"><th>Popis</th><th>Měna</th><th>Zůstatek</th></tr>
  ${CASH.map((c, i) => `<tr class="${i % 2 ? 'o' : 'e'}">${td('l', 'Obchodní účet')}${td('c sum', c[1])}${num(c[2])}</tr>`).join('\n')}</tbody></table>
 <table id="penize_kurzy_men_table" class="data_table"><tbody>
  <tr class="title_row"><th colspan="5"><div style="float: left;"> Konverze deviz <span style="font-weight: normal; padding-left: .6em;">12:03:18</span></div>
   <div style="float: right; font-weight: normal; text-align: right;">Refresh: <select id="refreshInterval" onchange="updateRefreshInterval()"><option value="60">1 min</option><option value="30">30 s</option></select></div>
   <script type="text/javascript">/* $('#refreshInterval').val(refreshTimeout); */</script></th></tr>
  <tr><th colspan="3"></th><th colspan="2">Kurzy jsou pouze indikativní</th></tr>
  <tr class="col_row"><th>Měnový pár</th><th>Nákup</th><th>Prodej</th><th>Nákup velkého objemu<br>(9:00 - 17:00)</th><th>Prodej velkého objemu<br>(9:00 - 17:00)</th></tr>
  ${pair(0, 'EUR', '24,31250', '24,54750', 'Limit je 5 000,00 EUR / 125 000 CZK')}
  ${pair(1, 'USD', '22,74120', '22,96880', 'Limit je 10 000 USD / 230 000 CZK')}
 </tbody></table>`));

console.log('hotovo');

// ── Formulář pokynu ──────────────────────────────────────
// Stavba formuláře (pole, třídy, tlačítka) odpovídá skutečnému oknu Nákup CP. Původní styly jsou jen přibližné
// a stránka po odeslání (pokyn-ok.html) je smyšlená: skutečný potvrzovací krok nebyl prozkoumán.
const frameScripts = `<script src="../extension/src/frame-main.js"></script><script src="../extension/src/frame.js"></script>`;
const oldCss = `body{font-family:Verdana,Arial,sans-serif;font-size:12px;background:#fff;margin:10px}
#obal1{width:460px;margin:0 auto;border:1px solid #999;box-shadow:3px 3px 6px #888;background:#fff}#obsah{padding:14px 24px}
h1{font-size:24px;font-weight:normal;text-align:center}h1.nakup{color:#1a7a1a}h1.prodej{color:#c00}h2{font-size:18px;color:#000080;text-align:center}
label{display:block;font-weight:bold;color:#000080}input[type=text],select{background:#eef6ff;border:1px solid #9cc7e6;font-size:13px}
table.tlacitka{width:100%}table.tlacitka td{text-align:center}#buttonValidate{background:#cfe3f5;font-weight:bold}.storno{background:#f5cfcf;font-weight:bold}`;
out('pokyn.html', `<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01 Transitional//EN">
<!-- Zkušební formulář pokynu (vygenerováno test/make.js): stavba jako okno Nákup CP na e-Brokeru, nic se nikam neodesílá. -->
<html><head><meta charset="utf-8"><title>e-Broker - demo123 - 12:03:20</title>${frameScripts}
<style>${oldCss}</style>
<script>var sell = /smer=-1/.test(location.search);
function go(a){ if (a === 'CLEAR_FORM') { document.getElementById('form').reset(); return; } location.href = 'pokyn-ok.html'; }
document.addEventListener('DOMContentLoaded', function(){ var h = document.querySelector('h1'); if (sell) { h.className = 'prodej'; h.textContent = 'Prodej CP'; } try { window.resizeTo(550, 700); } catch (e) {} });</script></head>
<body onload="">
<div id="obal1"><div id="obal2"><div id="obsah">
 <style type="text/css"> .warning { color: red; font-weight: bold; border: 1px solid red; padding: .6em; margin: .6em 0; background-color: #ffcccc; } </style>
 <div style="float: right"><div id="help"><a href="e-manual.cgi?skin=blue&amp;manual=form_pokyn.html.cs" onclick="return false" target="manual"><img src="pict/helpBig.gif" alt="Manuál"></a></div></div>
 <div style="clear: both;"></div>
 <form id="form" style="" action="pokyn-ok.html" method="get" onsubmit="return false">
  <input id="smer" name="smer" type="hidden" value="1"><input id="ceninaId" name="ceninaId" type="hidden" value="1006"><input id="mena" name="mena" type="hidden" value="CZK">
  <table class="fields"><tbody>
   <tr><td colspan="3" class="first"><h1 class="nakup"> Nákup CP </h1><h2>ČEZ</h2></td></tr>
   <tr><td colspan="3" class="first"> </td></tr>
   <tr><td colspan="3"><label>Účty</label><select id="ucetId" name="ucetId"><option value="1" selected="selected">základní OÚ: 1000000000</option></select></td></tr>
   <tr><td class="first"><label>Ticker</label> <span class="">BAACEZ</span>&nbsp;<input id="ceninaSymbol" name="ceninaSymbol" type="hidden" value="BAACEZ"></td><td class="pad">&nbsp;</td>
    <td class="second"><label>Trh</label><select id="trh" name="trh"><option value="BCPPX">BCPPX</option></select></td></tr>
   <tr><td class="first"><div><label style="display: inline">Množství</label></div><input id="pocet" name="pocet" type="text" value="" size="12" maxlength="12"></td><td class="pad">&nbsp;</td>
    <td class="second"><span id="platnost"><label>Platnost Od - Do</label><input id="platnyOd" name="platnyOd" class="platnostOd" type="text" value="28.12.2026" size="12" maxlength="12"> &nbsp;<input id="platnyDo" name="platnyDo" class="platnostDo" type="text" value="28.12.2026" size="12" maxlength="12"></span></td></tr>
   <tr class="bracketSel trhBcppx trhUsa trhXetra" style=""><td colspan="3"><input id="bracket" name="bracket" class="chckbox" type="checkbox" value="true"> <span class=""> Bracket </span></td></tr>
   <tr class="bracket bracketNo" height="45" style=""><td class="first noPrice"><label> Cena (CZK) </label><input id="cena" name="cena" type="text" value="" size="12" maxlength="12"></td><td class="pad noPrice">&nbsp;</td>
    <td class="second noPrice" id="objemProdejeBox" style="display: none;"><label> Objem prodeje</label><span id="objemProdeje"></span> CZK</td></tr>
   <tr><td><div id="vyporadaniUcty" class="polozka"><label>Měna pro vypořádání</label><select id="menaId" name="menaId"><option value="2107">CZK</option><option value="3051">USD</option><option value="1">EUR</option></select></div></td><td class="pad">&nbsp;</td><td> </td><td class="polozka">&nbsp;</td></tr>
   <tr><td colspan="3"><label>Vaše označení</label><input id="oznaceni" name="oznaceni" type="text" value="20261223 - 01 BAACEZ"></td></tr>
   <tr class="zvlastnost trhBcppx"><td class="first"><label>Typ pokynu</label><select name="typPokynu"><option>--</option></select></td><td class="pad">&nbsp;</td><td class="second"><label>Zobrazované množství</label><input name="zobrazMnozstvi" type="text" value="" size="12"></td></tr>
   <tr class="zvlastnost trhBcppx"><td class="first"><label>Příznak</label><select name="priznak"><option>--</option></select></td><td class="pad">&nbsp;</td><td class="second"><label>Fáze</label><select name="faze"><option>--</option></select></td></tr>
   <tr class="zvlastnost trhBcpp"><td colspan="3"><a href="https://www.fio.cz/akcie-investice/internetove-obchodovani/inteligentni-pokyny" target="_blank">Inteligentní pokyny - popis</a></td></tr>
   <tr><td colspan="3"></td></tr>
   <tr><td colspan="3"><table class="tlacitka"><tbody><tr>
    <td class="left"><input id="buttonValidate" type="submit" value="Odeslat" onclick="go('VALIDATE_DATA');return false;"></td>
    <td><input type="button" value="Smazat" onclick="go('CLEAR_FORM');return false;"></td>
    <td class="right"><input type="button" class="storno" value="Storno" onclick="window.close();"></td></tr></tbody></table></td></tr>
  </tbody></table>
 </form><span id="mark-finish"></span>
</div></div></div>
</body></html>`);
out('pokyn-ok.html', `<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01 Transitional//EN">
<!-- Smyšlená stránka po odeslání (vygenerováno test/make.js). Volá UpdateParentWindow() stejně jako skript e-order.js. -->
<html><head><meta charset="utf-8"><title>e-Broker - demo123 - 12:03:21</title>${frameScripts}
<style>${oldCss}</style>
<script>function UpdateParentWindow(){ var parent_href = window.opener.location.href; if (parent_href.indexOf("portfolio.cgi") > -1 || parent_href.indexOf(".html") > -1) window.opener.location.reload(true); }</script></head>
<body onload="UpdateParentWindow()">
<div id="obal1"><div id="obal2"><div id="obsah">
 <h1 class="nakup">Nákup CP</h1><h2>ČEZ</h2>
 <p style="color: #000080"><b>Zkušební stránka:</b> pokyn nebyl nikam odeslán.</p>
 <p style="color: red">Takto vypadá chybová hláška v původní červené barvě.</p>
 <table class="tlacitka"><tbody><tr><td><input type="button" value="Zavřít" onclick="window.close();"></td></tr></tbody></table>
</div></div></div>
</body></html>`);

