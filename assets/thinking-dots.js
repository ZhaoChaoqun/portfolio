/* Hero cursor dots: tiny faint dot grid revealed only around the pointer, eased follow, idle when still. */
(function () {
  var hero = document.querySelector('.lx-hero, .case-hero');
  if (!hero) return;
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var cv = document.createElement('canvas');
  cv.className = 'lx-dots';
  cv.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(cv, document.body.firstChild);
  var ctx = cv.getContext('2d');
  var W = 0, H = 0, dpr = 1, GAP = 14, RAD = 150, raf = 0;
  var tx = 0, ty = 0, x = 0, y = 0, inside = false, a = 0, drawn = false;

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = document.documentElement.clientWidth;
    H = Math.round(hero.getBoundingClientRect().bottom + window.scrollY + 40);
    cv.style.height = H + 'px';
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    drawn = true; kick();
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (a < 0.01) return;
    var i0 = Math.max(0, Math.floor((x - RAD) / GAP)), i1 = Math.ceil((x + RAD) / GAP);
    var j0 = Math.max(0, Math.floor((y - RAD) / GAP)), j1 = Math.min(Math.ceil((y + RAD) / GAP), Math.floor(H / GAP));
    var R2 = RAD * RAD, buckets = [[], [], [], [], []];
    for (var j = j0; j <= j1; j++) {
      var py = j * GAP + GAP / 2, dy = py - y;
      for (var i = i0; i <= i1; i++) {
        var px = i * GAP + GAP / 2, dx = px - x, d2 = dx * dx + dy * dy;
        if (d2 > R2 || px > W) continue;
        var f = 1 - d2 / R2; f *= f;
        buckets[Math.min(4, Math.floor(f * 5))].push(px, py, 0.45 + 0.55 * f);
      }
    }
    for (var b = 0; b < 5; b++) {
      var p = buckets[b]; if (!p.length) continue;
      ctx.fillStyle = 'rgba(230,215,202,' + (a * (0.2 + 0.8 * (b + 1) / 5)).toFixed(3) + ')';
      ctx.beginPath();
      for (var n = 0; n < p.length; n += 3) { ctx.moveTo(p[n] + p[n + 2], p[n + 1]); ctx.arc(p[n], p[n + 1], p[n + 2], 0, 6.2832); }
      ctx.fill();
    }
  }

  function step() {
    raf = 0;
    x += (tx - x) * 0.14; y += (ty - y) * 0.14;
    a += ((inside ? 1 : 0) - a) * 0.12;
    draw();
    var moving = Math.abs(tx - x) > 0.3 || Math.abs(ty - y) > 0.3, fading = Math.abs((inside ? 1 : 0) - a) > 0.005;
    if (moving || fading) raf = requestAnimationFrame(step);
    else { if (!inside) { a = 0; draw(); } }
  }
  function kick() { if (!raf) raf = requestAnimationFrame(step); }

  window.addEventListener('pointermove', function (e) {
    var py = e.clientY + window.scrollY, was = inside;
    inside = py < H - 20;
    if (inside) { tx = e.clientX; ty = py; if (!was && a < 0.02) { x = tx; y = ty; } }
    if (inside || was) kick();
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', function () { inside = false; kick(); });
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 150); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);
  size();
})();
