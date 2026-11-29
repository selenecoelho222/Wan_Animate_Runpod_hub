/* Protected viewing layer. Deterrent, not DRM: a web page cannot truly stop OS screenshots or a photo of the screen.
   What it does: blacks the screen on capture shortcuts, tab/app switch, print and focus loss; blocks save, drag, copy
   and right-click; draws media on canvas with a member watermark; reports strikes to the server (3 strikes = pass revoked). */
(function () {
  var cfg = window.PROTECT_CFG || {};
  var active = cfg.active || function () { return true; };
  var ov = document.createElement('div');
  ov.setAttribute('role', 'alert');
  ov.style.cssText = 'position:fixed;inset:0;background:#000;color:#fff;z-index:2147483647;display:none;align-items:center;justify-content:center;text-align:center;padding:24px;font:600 18px system-ui,sans-serif';
  var msgEl = document.createElement('div'); ov.appendChild(msgEl);
  document.addEventListener('DOMContentLoaded', function () { document.body.appendChild(ov); });
  if (document.body) document.body.appendChild(ov);
  var timer = null;

  function black(msg, ms) {
    msgEl.textContent = msg || '';
    ov.style.display = 'flex';
    clearTimeout(timer);
    if (ms) timer = setTimeout(maybeClear, ms);
  }
  function maybeClear() { if (document.visibilityState === 'visible' && document.hasFocus()) ov.style.display = 'none'; }
  function strike(kind) {
    if (cfg.strike) return cfg.strike(kind);
    try {
      fetch('/api/strike', { method: 'POST', credentials: 'same-origin', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: kind }) })
        .then(function (r) { return r.json(); })
        .then(function (j) { if (j.revoked) { black('Access ended: screenshots are not allowed.'); setTimeout(function () { location.href = '/unlock'; }, 1500); } else if (j.strikes) { black('Capture blocked. Warning ' + j.strikes + ' of ' + j.max + '.', 4000); } })
        .catch(function () {});
    } catch (e) {}
  }
  function clipWipe() { try { navigator.clipboard && navigator.clipboard.writeText(' ').catch(function () {}); } catch (e) {} }
  function block(e) { if (active()) e.preventDefault(); }

  ['contextmenu', 'dragstart', 'selectstart', 'copy', 'cut'].forEach(function (t) { document.addEventListener(t, block); });

  function isCapture(e) {
    var k = (e.key || '').toLowerCase();
    if (e.key === 'PrintScreen' || e.code === 'PrintScreen') return true;
    if (e.metaKey && e.shiftKey && ['3', '4', '5', 's'].indexOf(k) >= 0) return true;      // macOS, Windows Snip
    if ((e.ctrlKey || e.metaKey) && ['p', 's'].indexOf(k) >= 0) return true;                 // print, save
    if (e.altKey && e.key === 'PrintScreen') return true;
    return false;
  }
  function onKey(e) {
    if (!active() || !isCapture(e)) return;
    e.preventDefault(); clipWipe();
    black('Screenshots are not allowed here.', 4000);
    // PrintScreen only fires keyup on Windows, so count it there; every other shortcut counts on keydown
    var ps = e.key === 'PrintScreen' || e.code === 'PrintScreen';
    if (ps ? e.type === 'keyup' : e.type === 'keydown') strike('shortcut');
  }
  document.addEventListener('keydown', onKey, true);
  document.addEventListener('keyup', onKey, true);

  // leaving the page or losing focus is how most capture tools start: hide everything
  document.addEventListener('visibilitychange', function () {
    if (!active()) return;
    if (document.visibilityState === 'hidden') black('Paused'); else maybeClear();
  });
  window.addEventListener('blur', function () { if (active()) black('Paused. Click to continue.'); });
  window.addEventListener('focus', maybeClear);
  ov.addEventListener('click', maybeClear);
  window.addEventListener('beforeprint', function () { if (active()) { black('Printing is not allowed.'); strike('print'); } });
  // screen recording / capture start in some browsers
  try {
    if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
      var orig = navigator.mediaDevices.getDisplayMedia.bind(navigator.mediaDevices);
      navigator.mediaDevices.getDisplayMedia = function () { if (active()) { strike('record'); black('Screen recording is not allowed.', 4000); return Promise.reject(new DOMException('Blocked', 'NotAllowedError')); } return orig.apply(null, arguments); };
    }
  } catch (e) {}

  // draw protected media on canvas: no <img> to save, watermark baked into the pixels
  function drawAll() {
    var mid = document.body.getAttribute('data-mid') || '';
    [].forEach.call(document.querySelectorAll('canvas[data-src]'), function (cv) {
      fetch(cv.dataset.src, { credentials: 'same-origin', cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) {
        var url = URL.createObjectURL(b), im = new Image();
        im.onload = function () {
          var ctx = cv.getContext('2d'), w = cv.width, h = cv.height, s = Math.max(w / im.width, h / im.height);
          ctx.drawImage(im, (w - im.width * s) / 2, (h - im.height * s) / 2, im.width * s, im.height * s);
          ctx.save(); ctx.globalAlpha = .22; ctx.fillStyle = '#fff'; ctx.font = '600 ' + Math.round(w / 16) + 'px sans-serif'; ctx.rotate(-0.42);
          for (var y = -h; y < h * 2; y += w / 4) for (var x = -w; x < w * 2; x += w / 1.6) ctx.fillText('MEMBER ' + mid, x, y);
          ctx.restore(); URL.revokeObjectURL(url);
        };
        im.src = url;
      }).catch(function () {});
    });
  }
  if (document.readyState !== 'loading') drawAll(); else document.addEventListener('DOMContentLoaded', drawAll);
})();
