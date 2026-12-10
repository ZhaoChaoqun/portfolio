(() => {
  const root = document.querySelector('.wx-carousel');
  if (!root) return;
  const track = root.querySelector('.wx-carousel-track');
  const slides = [...track.querySelectorAll('.wx-carousel-slide')];
  const prev = root.querySelector('.wx-carousel-prev');
  const next = root.querySelector('.wx-carousel-next');
  const status = root.querySelector('.wx-carousel-status');
  const n = slides.length;
  let active = 0;
  let timer;

  const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
  const maxScroll = (slide) => {
    const img = slide.querySelector('img');
    return img ? Math.max(0, img.offsetHeight - slide.clientHeight) : 0;
  };
  const setScroll = (slide, v) => slide.style.setProperty('--wx-c-scroll', `${Math.round(v)}px`);

  const layout = () => {
    const s = slides[active];
    const scale = parseFloat(getComputedStyle(root).getPropertyValue('--wx-c-side-scale')) || .72;
    root.style.setProperty('--wx-c-side-shift', `${Math.round(Math.max(0, (track.clientWidth - s.offsetWidth * scale) / 2))}px`);
    // Track holds the tallest card so heights never jump between slides.
    root.style.setProperty('--wx-c-track-h', `${Math.round(Math.max(...slides.map((x) => x.offsetHeight)) + 40)}px`);
  };

  const update = (dir, announce) => {
    root.classList.toggle('is-forward', dir === 'forward');
    root.classList.toggle('is-backward', dir === 'backward');
    clearTimeout(timer);
    timer = setTimeout(() => root.classList.remove('is-forward', 'is-backward'), 540);
    const p = (active - 1 + n) % n;
    const q = (active + 1) % n;
    slides.forEach((s, i) => {
      s.classList.toggle('is-active', i === active);
      s.classList.toggle('is-prev', i === p);
      s.classList.toggle('is-next', i === q);
      s.setAttribute('aria-hidden', i === active ? 'false' : 'true');
      s.inert = i !== active;
      setScroll(s, 0);
    });
    if (announce) status.textContent = `第 ${active + 1} 张，共 ${n} 张`;
    requestAnimationFrame(layout);
  };
  const go = (step) => {
    active = (active + step + n) % n;
    update(step > 0 ? 'forward' : 'backward', true);
  };

  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
  });

  // Over the front slide, the wheel first scrolls the image, then hands back to the page.
  // Trackpad horizontal swipe: accumulate deltaX, switch once, then cool down to absorb inertia.
  let accX = 0, coolUntil = 0, idle;
  track.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    clearTimeout(idle);
    idle = setTimeout(() => { accX = 0; }, 180);
    const now = performance.now();
    if (now < coolUntil) { accX = 0; coolUntil = Math.max(coolUntil, now + 150); return; }
    accX += e.deltaX;
    if (Math.abs(accX) < 50) return;
    go(accX > 0 ? 1 : -1);
    accX = 0;
    coolUntil = now + 500;
  }, { passive: false });

  track.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const s = slides[active];
    const r = s.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
    const max = maxScroll(s);
    const cur = parseFloat(s.style.getPropertyValue('--wx-c-scroll')) || 0;
    if (!max || (e.deltaY > 0 && cur >= max) || (e.deltaY < 0 && cur <= 0)) return;
    e.preventDefault();
    setScroll(s, clamp(cur + e.deltaY, 0, max));
  }, { passive: false });

  let x0 = null, y0 = 0;
  track.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') { x0 = e.clientX; y0 = e.clientY; } });
  track.addEventListener('pointerup', (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) go(dx < 0 ? 1 : -1);
  });
  track.addEventListener('pointercancel', () => { x0 = null; });

  addEventListener('resize', layout, { passive: true });
  update();
})();
