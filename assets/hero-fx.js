// Home hero: fit the wordmark to the grid, then a light Canvas 2D strip-displacement
// effect that only runs while the pointer is near the wordmark.
(() => {
  const hero = document.querySelector('.hx');
  const word = hero && hero.querySelector('.hx-word');
  if (!word) return;
  const rows = [...word.querySelectorAll('.hx-in')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function fit() {
    word.style.removeProperty('--fs');
    const fs = parseFloat(getComputedStyle(word).fontSize);
    let widest = 0;
    for (const r of rows) {
      const range = document.createRange();
      range.selectNodeContents(r);
      widest = Math.max(widest, range.getBoundingClientRect().width);
    }
    const cs = getComputedStyle(rows[0]);
    const avail = rows[0].clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const next = Math.min(232, fs * (avail / widest) * (innerWidth < 600 ? 0.88 : 0.905));
    word.style.setProperty('--fs', next.toFixed(2) + 'px');
  }

  let canvas, ctx, off, W = 0, H = 0, pad = 0, dpr = 1, fsPx = 100, seeds = [], bands = [], band = 0;
  const PITCH = 3;

  function build() {
    const box = word.getBoundingClientRect();
    const heroBox = hero.getBoundingClientRect();
    fsPx = parseFloat(getComputedStyle(word).fontSize);
    pad = Math.round(fsPx * 0.45);
    W = Math.round(box.width);
    H = Math.round(box.height + pad * 2);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'hx-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      hero.appendChild(canvas);
      ctx = canvas.getContext('2d');
      off = document.createElement('canvas');
    }
    canvas.width = off.width = Math.round(W * dpr);
    canvas.height = off.height = Math.round(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    canvas.style.top = (box.top - heroBox.top - pad) + 'px';
    canvas.style.left = (box.left - heroBox.left) + 'px';

    const o = off.getContext('2d');
    o.setTransform(dpr, 0, 0, dpr, 0, 0);
    o.clearRect(0, 0, W, H);
    o.textBaseline = 'alphabetic';
    for (const span of word.querySelectorAll('.hx-in > span')) {
      const st = getComputedStyle(span);
      o.font = `${st.fontStyle} ${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;
      o.fillStyle = st.color === 'rgba(0, 0, 0, 0)' ? getComputedStyle(word).color : st.color;
      const marker = document.createElement('span');
      marker.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
      span.appendChild(marker);
      const baseline = marker.getBoundingClientRect().top - box.top + pad;
      marker.remove();
      const text = span.firstChild;
      const range = document.createRange();
      for (let i = 0; i < text.length; i++) {
        const ch = text.data[i];
        if (ch === ' ') continue;
        range.setStart(text, i);
        range.setEnd(text, i + 1);
        const r = range.getBoundingClientRect();
        o.fillText(ch, r.left - box.left, baseline);
      }
    }
    bands = [...word.querySelectorAll('.hx-row')].map((r) => {
      const rb = r.getBoundingClientRect();
      return [rb.top - box.top + pad, rb.bottom - box.top + pad];
    });
    const n = Math.ceil(W / PITCH);
    seeds = Array.from({ length: n }, (_, i) => {
      const a = Math.sin(i * 12.9898) * 43758.5453;
      const b = Math.sin(i * 78.233) * 12345.678;
      const c = Math.sin(i * 39.425) * 24634.634;
      return [a - Math.floor(a), b - Math.floor(b), c - Math.floor(c)];
    });
    paintStatic();
    word.classList.add('fx-on');
  }

  function paintStatic() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(off, 0, 0);
  }

  // Effect state
  let px = 0, inRange = false, energy = 0, hold = 0, phase = 0, lastX = 0, raf = 0, last = 0, visible = true;

  function frame(now) {
    const dt = Math.min(64, now - (last || now));
    last = now;
    if (inRange) {
      energy += (1 - energy) * (1 - Math.exp(-dt / 70));
      hold = Math.min(1, hold + dt / 4000);
    } else {
      energy *= Math.exp(-dt / 600);
      hold *= Math.exp(-dt / 600);
    }
    phase += dt * 0.0008;

    if (energy < 0.003 && !inRange) {
      energy = hold = 0;
      paintStatic();
      raf = 0;
      last = 0;
      return;
    }

    const R = Math.max(36, W * 0.09);
    const amp = fsPx * 0.07;
    const s = dpr;
    const [b0, b1] = bands[band] || [0, H];
    const y0 = Math.round(b0 * s), y1 = Math.round(b1 * s);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let runStart = -1;
    const flush = (end) => {
      if (runStart < 0) return;
      const sx = Math.round(runStart * PITCH * s);
      const sw = Math.min(canvas.width, Math.round(end * PITCH * s)) - sx;
      if (sw > 0) { ctx.globalAlpha = 1; ctx.drawImage(off, sx, 0, sw, canvas.height, sx, 0, sw, canvas.height); }
      runStart = -1;
    };
    for (let i = 0; i < seeds.length; i++) {
      const x = i * PITCH + PITCH / 2;
      const d = Math.abs(x - px) / R;
      const infl = d < 1 ? energy * 0.5 * (1 + Math.cos(Math.PI * d)) : 0;
      if (infl < 0.01) { if (runStart < 0) runStart = i; continue; }
      flush(i);
      const [r1, r2, r3] = seeds[i];
      const w = PITCH * (1 - 0.45 * infl * (0.5 + r1 * 0.5));
      const dy = amp * infl * (0.4 + r2) * Math.sin(phase * 6 + r3 * 6.283 + (x - lastX) * 0.002) * 1.6;
      const stretch = 1 + hold * 1.5 * infl * r1;
      const sx = Math.round(i * PITCH * s);
      const fullW = Math.round(PITCH * s);
      ctx.globalAlpha = 1;
      if (y0 > 0) ctx.drawImage(off, sx, 0, fullW, y0, sx, 0, fullW, y0);
      if (y1 < canvas.height) ctx.drawImage(off, sx, y1, fullW, canvas.height - y1, sx, y1, fullW, canvas.height - y1);
      const bh = y1 - y0;
      const hh = bh * stretch;
      const sw = Math.max(1, Math.round(w * s));
      ctx.globalAlpha = 1 - 0.3 * infl;
      ctx.save();
      ctx.beginPath();
      ctx.rect(sx, y0, sw, bh);
      ctx.clip();
      ctx.drawImage(off, sx, y0, sw, bh, sx, y0 + (bh - hh) / 2 + dy * s, sw, hh);
      ctx.restore();
    }
    flush(seeds.length);
    raf = requestAnimationFrame(frame);
  }

  function kick() { if (!raf && visible && canvas) raf = requestAnimationFrame(frame); }

  function onMove(e) {
    if (!canvas) return;
    const r = canvas.getBoundingClientRect();
    const nx = e.clientX - r.left;
    phase += Math.abs(nx - px) * 0.004;
    lastX = px;
    px = nx;
    const ny = e.clientY - r.top;
    const k = bands.findIndex(([a, b]) => ny >= a && ny <= b);
    if (k >= 0 && k !== band) { band = k; energy = Math.min(energy, 0.12); hold = 0; }
    inRange = k >= 0 && nx > -40 && nx < W + 40;
    if (inRange) kick();
  }
  function onLeave() { inRange = false; }

  async function init() {
    if (document.fonts && document.fonts.ready) { try { await document.fonts.ready; } catch (e) {} }
    fit();
    if (reduce) return;
    // Wait for the entrance animation to settle before snapshotting glyph positions.
    setTimeout(() => {
      build();
      hero.addEventListener('pointermove', onMove, { passive: true });
      hero.addEventListener('pointerdown', onMove, { passive: true });
      hero.addEventListener('pointerleave', onLeave, { passive: true });
      hero.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') onLeave(); }, { passive: true });
      hero.addEventListener('pointercancel', onLeave, { passive: true });
      new IntersectionObserver(([en]) => {
        visible = en.isIntersecting;
        if (!visible && raf) { cancelAnimationFrame(raf); raf = 0; last = 0; energy = hold = 0; inRange = false; paintStatic(); }
      }).observe(word);
    }, 1150);
  }

  let rt = 0, lastW = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === lastW) return;
    lastW = innerWidth;
    clearTimeout(rt);
    rt = setTimeout(() => { fit(); if (canvas) build(); }, 160);
  }, { passive: true });

  init();
})();
