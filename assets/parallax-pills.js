/* Parallax pills (original vanilla build): large rounded pills in a stage; elastic drop-in entry (some with a hinge tilt)
   and spring parallax drift that follows the cursor. Idle when settled; static under touch / reduced motion / narrow. */
(function () {
  var stage = document.querySelector('.wx-pps');
  if (!stage) return;
  var live = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!live) { stage.classList.add('is-static'); return; }
  stage.classList.add('is-live');
  var LAG = 3.2, E_K = 140, E_C = 11, P_K = 60, P_C = 18, STR = 24, DIST = 2.2, HINGE = 18, STAGGER = 0.08;
  var items = [].slice.call(stage.querySelectorAll('.wx-pp')).map(function (li, i) {
    var body = li.querySelector('.wx-pp-body'), h = body.offsetHeight || 60;
    var hinge = (i % 2 === 0) ? (i % 4 === 0 ? 1 : -1) : 0; // deterministic ~50% hinge chance
    body.style.transformOrigin = hinge > 0 ? '0% 50%' : hinge < 0 ? '100% 50%' : '50% 50%';
    return { li: li, body: body, m: parseFloat(li.dataset.par) || 1, h: h, delay: i * STAGGER,
      ey: -DIST * h, ev: 0, er: hinge * HINGE, erv: 0, started: false, px: 0, py: 0, pvx: 0, pvy: 0 };
  });
  items.forEach(function (it) { it.body.style.transform = 'translateY(' + it.ey + 'px)'; it.body.style.opacity = '0'; });
  var tx = 0, ty = 0, raf = 0, last = 0, t0 = 0, entering = false;
  function spring(x, v, target, k, c, dt) { var a = -k * (x - target) - c * v; v += a * dt; x += v * dt; return [x, v]; }
  function frame(now) {
    raf = 0; var dt = Math.min(0.032, (now - (last || now)) / 1000) || 0.016; last = now;
    var busy = false, el = (now - t0) / 1000;
    items.forEach(function (it) {
      if (entering && !it.started && el >= it.delay) { it.started = true; it.body.style.opacity = '1'; }
      var steps = 4, h = dt / steps;
      for (var s = 0; s < steps; s++) {
        if (it.started) { var r = spring(it.ey, it.ev, 0, E_K, E_C, h); it.ey = r[0]; it.ev = r[1]; r = spring(it.er, it.erv, 0, E_K, E_C, h); it.er = r[0]; it.erv = r[1]; }
        var gx = tx * STR * it.m, gy = ty * STR * it.m, f = 1 - Math.exp(-LAG * h);
        it.px += (gx - it.px) * f; it.py += (gy - it.py) * f; it.pvx = it.pvy = 0;
      }
      if (!it.started || Math.abs(it.ey) > 0.05 || Math.abs(it.ev) > 0.05 || Math.abs(it.er) > 0.01 || Math.abs(it.erv) > 0.01 ||
          Math.abs(it.px - tx * STR * it.m) > 0.05 || Math.abs(it.py - ty * STR * it.m) > 0.05 || Math.abs(it.pvx) > 0.05 || Math.abs(it.pvy) > 0.05) busy = true;
      it.body.style.transform = 'translate(' + it.px.toFixed(2) + 'px,' + (it.py + it.ey).toFixed(2) + 'px) rotate(' + it.er.toFixed(2) + 'deg)';
    });
    if (busy) raf = requestAnimationFrame(frame); else last = 0;
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  new IntersectionObserver(function (es, io) {
    if (es[0].isIntersecting) { io.disconnect(); entering = true; t0 = performance.now(); kick(); }
  }, { threshold: 0.3 }).observe(stage);
  stage.addEventListener('pointermove', function (e) {
    var r = stage.getBoundingClientRect();
    tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
    ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2)); kick();
  });
  stage.addEventListener('pointerleave', function () { tx = 0; ty = 0; kick(); });
})();
