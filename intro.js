'use strict';
// A decorative startup only. It never draws an outcome, plays a sound,
// touches localStorage or triggers a gameplay screen change.
(() => {
  const root = document.documentElement;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || document.hidden) return;

  let done = false, overlay, main, locked = false, watchdog;
  function finish() {
    if (done) return;
    done = true;
    clearTimeout(watchdog);
    root.classList.remove('intro-pending', 'intro-running');
    if (locked) main.removeAttribute('inert');
    overlay?.removeEventListener('click', finish);
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('visibilitychange', onVisibility);
    motion.removeEventListener?.('change', onMotion);
    window.removeEventListener('pagehide', finish);
  }
  function onKey(event) {
    if (event.key === 'Escape') finish();
  }
  function onVisibility() {
    if (document.hidden) finish();
  }
  function onMotion(event) {
    if (event.matches) finish();
  }
  function start() {
    if (done || motion.matches || document.hidden) { finish(); return; }
    try {
      overlay = document.getElementById('startup-intro');
      main = document.querySelector('main.app');
      const mount = document.getElementById('intro-wheel-mount');
      const wheel = document.getElementById('wheel');
      if (!overlay || !main || !mount || !wheel?.querySelector('#rotor')) { finish(); return; }
      // Clone the real wheel, with private SVG IDs and gradient references.
      // The animation must not modify the game's own rotor or ball.
      const copy = wheel.cloneNode(true);
      const descendants = [copy, ...copy.querySelectorAll('*')];
      for (const el of descendants) {
        if (el.id) el.id = 'intro-' + el.id;
        for (const attr of [...el.attributes]) {
          if (attr.value.includes('url(#')) el.setAttribute(attr.name, attr.value.replace(/url\(#([^)]+)\)/g, 'url(#intro-$1)'));
        }
      }
      copy.removeAttribute('role');
      copy.removeAttribute('aria-label');
      copy.setAttribute('aria-hidden', 'true');
      copy.setAttribute('focusable', 'false');
      copy.querySelector('#intro-ball')?.remove();
      copy.querySelector('#intro-ball-shadow')?.remove();
      copy.querySelector('#intro-winning-pocket')?.remove();
      mount.replaceChildren(copy);
      if (!main.hasAttribute('inert')) {
        main.setAttribute('inert', '');
        locked = true;
      }
      overlay.addEventListener('click', finish);
      overlay.addEventListener('animationend', event => {
        if (event.target === overlay && event.animationName === 'intro-exit') finish();
      });
      root.classList.add('intro-running');
      // A fallback also releases the interface if animations are interrupted.
      clearTimeout(watchdog);
      watchdog = setTimeout(finish, 2100);
    } catch {
      finish();
    }
  }

  // Runs before the body is painted, so the main menu does not flash first.
  root.classList.add('intro-pending');
  // Slow or failed loads must never leave the splash blocking the app.
  watchdog = setTimeout(finish, 3200);
  document.addEventListener('DOMContentLoaded', start, {once:true});
  document.addEventListener('visibilitychange', onVisibility);
  document.addEventListener('keydown', onKey);
  motion.addEventListener?.('change', onMotion);
  window.addEventListener('pagehide', finish, {once:true});
})();
