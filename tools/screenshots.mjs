// Vyrobí snímky obrazovky do docs/screenshots ze zkušebních stránek (test/*.html, smyšlená data).
// Spuštění: node tools/screenshots.mjs        (potřebuje Node 22+ a Google Chrome)
// Jiná cesta k prohlížeči: CHROME=/cesta/k/chrome node tools/screenshots.mjs
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'docs', 'screenshots');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const W = 1360, H = 850, SCALE = 2;
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ── malý statický server nad složkou projektu ──
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.css': 'text/css', '.json': 'application/json' };
const server = createServer(async (req, res) => {
  const file = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  try { const body = await readFile(file); res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' }).end(body); }
  catch { res.writeHead(404).end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}`;

// ── Chrome bez okna, s dočasným profilem ──
const profile = await mkdtemp(path.join(tmpdir(), 'ebx-shots-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check',
  '--hide-scrollbars', '--disable-extensions', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const wsUrl = await new Promise((resolve, reject) => {
  let buf = '';
  chrome.stderr.on('data', d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) resolve(m[1]); });
  chrome.on('exit', c => reject(new Error('Chrome skončil (kód ' + c + ')')));
  setTimeout(() => reject(new Error('Chrome se nespustil')), 15000);
});

const ws = new WebSocket(wsUrl);
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let seq = 0; const waiting = new Map();
ws.onmessage = e => {
  const m = JSON.parse(e.data), w = waiting.get(m.id);
  if (!w) return;
  waiting.delete(m.id);
  m.error ? w.reject(new Error(m.error.message)) : w.resolve(m.result);
};
const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
  const id = ++seq; waiting.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params, sessionId }));
});

const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
const cdp = (method, params) => send(method, params, sessionId);
await cdp('Page.enable');
await cdp('Runtime.enable');

async function js(expression) {
  const r = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
}
async function size(w, h) { await cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: SCALE, mobile: false }); }
async function open(page, { app = true, wait = 900 } = {}) {
  await cdp('Page.navigate', { url: `${BASE}/${page}` });
  for (let i = 0; i < 100; i++) {
    if (await js(`document.readyState === 'complete' && (${!app} || !!(document.getElementById('ebx-root') || {}).shadowRoot)`).catch(() => false)) break;
    await sleep(100);
  }
  await sleep(wait);           // grafy se čtou z obrázku až po jeho načtení
}
async function shot(name) {
  const { data } = await cdp('Page.captureScreenshot', { format: 'png' });
  await writeFile(path.join(OUT, name), Buffer.from(data, 'base64'));
  console.log('  ' + name);
}
const ROOT_JS = `document.getElementById('ebx-root').shadowRoot`;

try {
  await mkdir(OUT, { recursive: true });
  await size(W, H);
  for (const theme of ['dark', 'light']) {
    console.log(theme === 'dark' ? 'tmavý režim' : 'světlý režim');
    await open('test/pokyn-ok.html', { app: false, wait: 0 });
    await js(`localStorage.setItem('ebx-theme', '${theme}'); localStorage.setItem('ebx-heat', 'day'); localStorage.removeItem('ebx-notice'); sessionStorage.clear()`);

    // první spuštění: úvodní upozornění, pak ho potvrdit
    await open('test/stav.html');
    await shot(`upozorneni-${theme}.png`);
    await js(`${ROOT_JS}.querySelector('.fr .btn.pri').click()`);

    // Výkonnost jako první: Přehled z ní bere zisk, výnos a změny za období
    await open('test/vyvoj.html', { wait: 1500 });
    await shot(`vykonnost-${theme}.png`);

    await open('test/stav.html');
    await shot(`prehled-${theme}.png`);

    await js(`[...${ROOT_JS}.querySelectorAll('.panel.c5 .seg button')].find(b => b.dataset.m === 'total').click()`);
    await sleep(300);
    await shot(`prehled-celkem-${theme}.png`);
    await js(`localStorage.setItem('ebx-heat', 'day')`);

    await open('test/detail.html', { wait: 1500 });
    // kříž s bublinou uprostřed grafu
    await js(`(() => { const s = ${ROOT_JS}.querySelector('.cx svg'); if (!s) return; const r = s.getBoundingClientRect();
      s.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: r.left + r.width * 0.62, clientY: r.top + r.height * 0.4 }));
      s.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: r.left + r.width * 0.62, clientY: r.top + r.height * 0.4 })); })()`);
    await sleep(200);
    await shot(`detail-${theme}.png`);

    await open('test/stav.html');
    // tlačítko K (koupit) v řádku ČEZ: otevře formulář Fio ve vysouvacím panelu
    await js(`[...[...${ROOT_JS}.querySelectorAll('tr')].find(r => /BAACEZ/.test(r.textContent)).querySelectorAll('.qa a, .qa button')].find(b => b.textContent.trim() === 'K').click()`);
    await sleep(1600);
    await shot(`pokyn-${theme}.png`);

    await open('test/penize.html');
    await shot(`penize-${theme}.png`);
  }

  // úvodní obrázek README: skládá se z hotových snímků
  console.log('banner');
  await size(1280, 640);
  await open('docs/banner.html', { app: false, wait: 700 });
  await shot('../banner.png');
} finally {
  ws.close();
  chrome.kill();
  server.close();
  await sleep(300);
  await rm(profile, { recursive: true, force: true }).catch(() => {});
}
