'use strict';
// Decorative startup. The optional cue is separate from gameplay audio;
// the intro never changes game state, storage or outcome selection.
(() => {
  const root = document.documentElement;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || document.hidden) return;

  let done = false, overlay, main, locked = false, watchdog;
  let soundButton, audio, objectURL, soundFetch, animationStarted = 0;

  function hideSoundButton() {
    if (soundButton) soundButton.hidden = true;
    overlay?.setAttribute('aria-hidden', 'true');
  }
  function offerSound() {
    if (done || !soundButton || !audio) return;
    soundButton.hidden = false;
    overlay.setAttribute('aria-hidden', 'false');
  }
  function runAnimation(replay = false) {
    if (replay) {
      root.classList.remove('intro-running');
      // Flush the old animation so the same sequence starts from its first frame.
      void overlay.offsetWidth;
    }
    root.classList.add('intro-running');
    animationStarted = performance.now();
    clearTimeout(watchdog);
    watchdog = setTimeout(finish, 3600);
  }
  function stopIntroSound() {
    soundFetch?.abort();
    if (audio) {
      try { audio.pause(); audio.removeAttribute('src'); audio.load(); } catch {}
    }
    if (objectURL) URL.revokeObjectURL(objectURL);
    objectURL = null;
  }
  function trySound(automatic) {
    if (done || !audio) return;
    try {
      const playing = audio.play();
      if (playing?.then) playing.then(() => {
        if (done) audio.pause();
      }).catch(error => {
        if (automatic && error?.name === 'NotAllowedError') offerSound();
      });
    } catch (error) {
      if (automatic && error?.name === 'NotAllowedError') offerSound();
    }
  }
  function replayWithSound(event) {
    event.stopPropagation();
    if (done || !audio) return;
    hideSoundButton();
    try { audio.currentTime = 0; } catch {}
    runAnimation(true);
    // The call is directly inside the user's click, as iOS requires.
    trySound(false);
  }
  async function prepareSound() {
    // Read the current setting applied by the game's existing initialization.
    if (!document.getElementById('setup-sound')?.checked || !soundButton) return;
    try {
      soundFetch = new AbortController();
      // Fetch a full cached WAV rather than making a media range request.
      const response = await fetch('./audio/roulette-intro.wav', {signal: soundFetch.signal});
      if (!response.ok) return;
      const blob = await response.blob();
      if (done) return;
      objectURL = URL.createObjectURL(blob);
      audio = new Audio(objectURL);
      audio.preload = 'auto';
      // Keep the visual sequence unchanged and offer a replay if loading took too long.
      if (performance.now() - animationStarted > 400) offerSound();
      else trySound(true);
    } catch { /* No sound must never delay or interrupt the intro. */ }
  }
  function finish() {
    if (done) return;
    done = true;
    clearTimeout(watchdog);
    root.classList.remove('intro-pending', 'intro-running');
    hideSoundButton();
    soundButton?.removeEventListener('click', replayWithSound);
    stopIntroSound();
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
      soundButton = document.getElementById('intro-play-sound');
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
      soundButton?.addEventListener('click', replayWithSound);
      runAnimation();
      prepareSound();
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
