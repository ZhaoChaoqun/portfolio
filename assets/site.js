(() => {
  document.documentElement.classList.remove('no-js');

  if (document.querySelector('.site-header--grid')) {
    let ticking = false;
    const update = () => { document.body.classList.toggle('is-scrolled', scrollY > 40); ticking = false; };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  // Pages with data-motion="gsap" animate reveals in motion.js instead.
  const items = document.documentElement.dataset.motion === 'gsap' ? [] : document.querySelectorAll('.reveal');
  if (!items.length) {} else if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add('is-visible'));
  }


  // Autoplay muted videos only while visible; poster only under reduced motion.
  const vids = document.querySelectorAll('video[data-inview]');
  if (vids.length && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const vio = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) { const pr = e.target.play(); if (pr && pr.catch) pr.catch(() => {}); }
        else e.target.pause();
      }
    }, { threshold: 0.25 });
    vids.forEach((v) => vio.observe(v));
  }


  // Whole-section hit area for sections that can't use a stretched link (sticky intro).
  document.querySelectorAll('[data-href]').forEach((sec) => {
    sec.addEventListener('click', (e) => {
      if (e.target.closest('a, button') || (getSelection && String(getSelection()))) return;
      location.href = sec.dataset.href;
    });
  });


  // The video sits above the stretched link (so only it triggers the zoom); forward clicks.
  document.querySelectorAll('.story .story-video').forEach((m) => {
    const link = m.closest('.story').querySelector('a.stretch');
    if (link) m.addEventListener('click', () => link.click());
  });

  // Click-to-enlarge for screenshots with small UI text.
  const zooms = document.querySelectorAll('button.zoom');
  if (!zooms.length || typeof HTMLDialogElement === 'undefined') return;
  const dlg = document.createElement('dialog');
  dlg.className = 'lightbox';
  dlg.innerHTML = '<button type="button" aria-label="关闭">×</button><img alt="">';
  document.body.appendChild(dlg);
  const big = dlg.querySelector('img');
  dlg.querySelector('button').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  zooms.forEach((b) => b.addEventListener('click', () => {
    const img = b.querySelector('img');
    big.src = img.dataset.full || img.getAttribute('src');
    big.alt = img.alt;
    dlg.showModal();
  }));
})();
