// Běží na začátku načítání: schová původní stránku dřív, než problikne.
// Přihlašovací stránku (#login_table) a nepodporované adresy nechává být.
(function () {
  'use strict';
  var SUPPORTED = /\/e-(portfolio|pokyny|obchody|penize)\.cgi$/;
  if (!SUPPORTED.test(location.pathname)) return;
  var off = false, theme = null;
  try {
    off = localStorage.getItem('ebx-off') === '1';
    theme = localStorage.getItem('ebx-theme');
  } catch (e) {}
  if (off) return;
  if (!theme) theme = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  var root = document.documentElement;
  var st = document.createElement('style');
  st.id = 'ebx-early';
  st.textContent =
    'html.ebx-on:not(:has(#login_table)){background:' + (theme === 'dark' ? '#05090F' : '#E9EEF2') + '!important;overflow:hidden!important}' +
    'html.ebx-on:not(:has(#login_table)) body>*:not(#ebx-root){display:none!important}';
  root.classList.add('ebx-on');
  root.appendChild(st);
  // Pojistka: kdyby se hlavní skript nespustil, původní stránka se po chvíli sama ukáže.
  window.addEventListener('load', function () {
    setTimeout(function () {
      if (!document.getElementById('ebx-root')) root.classList.remove('ebx-on');
    }, 1500);
  });
})();
