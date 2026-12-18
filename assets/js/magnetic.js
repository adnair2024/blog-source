// Magnetic buttons: buttons lean a few px toward the mouse. Mouse only, off under reduced motion.
// Same effect as adnr.me (adnair2024.github.io: src/scripts/magnetic.ts, magnetic-core.ts). Keep in sync.
(function () {
  var SEL = 'a.btn, button.btn, .ws-btn, a.chip, button.chip, [data-magnetic]';
  var MAX = { x: 6, y: 4 };
  var fine = matchMedia('(hover: hover) and (pointer: fine)');
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  var cur = null, applied = { x: 0, y: 0 }, px = 0, py = 0, frame = 0;
  function clamp(n) { return Math.max(-1, Math.min(1, n)); }
  function round(n) { return Math.round(n * 100) / 100 || 0; }
  // getBoundingClientRect includes the transform, so take the applied offset back out.
  function pull(box) {
    var cx = box.left - applied.x + box.width / 2, cy = box.top - applied.y + box.height / 2;
    var nx = box.width ? clamp((px - cx) / (box.width / 2)) : 0;
    var ny = box.height ? clamp((py - cy) / (box.height / 2)) : 0;
    return { x: round(nx * MAX.x), y: round(ny * MAX.y) };
  }
  function release() {
    if (!cur) return;
    cur.classList.remove('is-magnet');
    cur.style.removeProperty('--mx');
    cur.style.removeProperty('--my');
    cur = null;
    applied = { x: 0, y: 0 };
  }
  function draw() {
    frame = 0;
    if (!cur) return;
    applied = pull(cur.getBoundingClientRect());
    cur.style.setProperty('--mx', applied.x + 'px');
    cur.style.setProperty('--my', applied.y + 'px');
  }
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || !fine.matches || still.matches) return release();
    var el = e.target instanceof Element ? e.target.closest(SEL) : null;
    if (el !== cur) {
      release();
      if (!el) return;
      cur = el;
      cur.classList.add('is-magnet');
    }
    px = e.clientX;
    py = e.clientY;
    if (!frame) frame = requestAnimationFrame(draw);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', release);
  window.addEventListener('blur', release);
  still.addEventListener('change', release);
})();
