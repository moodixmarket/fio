// Běží ve světě stránky a jen tehdy, když je formulář Fio otevřený ve vrstvě nového vzhledu (ne v samostatném okně).
// Formuláře Fio počítají s vyskakovacím oknem: zavírají se přes window.close() a po odeslání pokynu obnovují
// stránku, ze které byly otevřeny, přes window.opener. V rámu ani jedno nefunguje, proto se to předá vrstvě.
// Do formuláře se nic nevyplňuje a nic se za uživatele neodesílá.
(function () {
  'use strict';
  var fe = null;
  try { fe = window.top !== window ? window.frameElement : null; } catch (e) { return; }
  if (!fe || fe.getAttribute('data-ebx-layer') !== '1') return;
  var key = fe.getAttribute('data-ebx-key');
  function say(type) { try { window.parent.postMessage({ ebx: type, key: key }, location.origin); } catch (e) {} }

  window.close = function () { say('close'); };
  window.resizeTo = function () {};
  window.resizeBy = function () {};
  var href = '';
  try { href = window.parent.location.href; } catch (e) {}
  // UpdateParentWindow() ve skriptu Fio čte opener.location.href a volá opener.location.reload()
  window.opener = { closed: false, focus: function () {}, location: { href: href, reload: function () { say('reload'); } } };
})();
