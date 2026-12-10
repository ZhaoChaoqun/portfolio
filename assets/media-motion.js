(() => {
  const main = document.querySelector('body.case-page main');
  if (!main || typeof IntersectionObserver !== 'function' || !('animate' in Element.prototype)) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;

  const selector = 'figure img, :is(.wx-shot, .lx-shot, .lx-fig, .gr-img, .evidence, .lx-cs-frame, .wk-hero-visual) img';
  const targets = [...main.querySelectorAll(selector)].filter(img =>
    Number(img.getAttribute('width')) >= 300 &&
    Number(img.getAttribute('height')) >= 150 &&
    !img.closest('.lx-sig, .wx-lo, .about-card, .nb-laptop, [aria-hidden="true"]'));

  const pending = new Set();
  const revealing = new Set();
  let observer;

  function hashSection() {
    const raw = location.hash.slice(1);
    if (!raw) return null;
    let id = raw;
    try { id = decodeURIComponent(raw); } catch { /* Invalid fragment escape. */ }
    const anchor = document.getElementById(id);
    return anchor?.closest('section') || anchor;
  }

  function show(target) {
    pending.delete(target);
    revealing.delete(target);
    observer?.unobserve(target);
    target.classList.remove('mm-pending', 'mm-revealing');
  }

  function observe() {
    observer?.disconnect();
    if (!pending.size && !revealing.size) return;
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const target = entry.target;
        if (revealing.has(target)) {
          if (!entry.isIntersecting) show(target);
          continue;
        }
        if (!pending.has(target)) continue;
        if (!entry.isIntersecting) {
          if (entry.boundingClientRect.bottom < 0 && entry.boundingClientRect.height) show(target);
          continue;
        }
        pending.delete(target);
        revealing.add(target);
        target.classList.replace('mm-pending', 'mm-revealing');
      }
    }, {
      // Percentage root margins resolve against width; use 15% of viewport height instead.
      rootMargin: `0px 0px -${innerHeight * .15}px 0px`,
    });
    pending.forEach(target => observer.observe(target));
    revealing.forEach(target => observer.observe(target));
  }

  const shells = targets.map(img => {
    const floating = img.closest('.wx-float-shot');
    let target = img;
    if (floating) {
      img.classList.add('mm-float');
    } else {
      const media = img.closest('picture') || img;
      target = document.createElement('span');
      target.className = 'mm-shell';
      media.before(target);
      target.append(media);
    }

    for (let parent = target.parentElement; parent && parent !== main; parent = parent.parentElement) {
      if (parent.matches('.case-reveal')) parent.classList.add('mm-owned');
    }

    return target;
  });

  const linked = hashSection();
  shells.filter(target => {
    if (linked?.contains(target) || target.contains(linked)) return false;
    const { top, width, height } = target.getBoundingClientRect();
    return top >= innerHeight && width > 0 && height > 0;
  }).forEach(target => {
    target.classList.add('mm-pending');
    pending.add(target);
  });

  main.addEventListener('animationend', ({ target, animationName }) => {
    if (animationName !== 'mm-rise' && animationName !== 'mm-settle') return;
    show(target.classList.contains('mm-float') ? target : target.closest('.mm-shell'));
  });
  addEventListener('resize', observe, { passive: true });
  addEventListener('hashchange', () => {
    const section = hashSection();
    if (section) [...pending, ...revealing].forEach(target => {
      if (section.contains(target) || target.contains(section)) show(target);
    });
  });
  reduced.addEventListener('change', ({ matches }) => {
    if (matches) [...pending, ...revealing].forEach(show);
  });
  observe();
})();

// LUMOS positioning Venn: one quick centre reveal, side circles glide out from the middle.
(() => {
  const svg = document.querySelector('.lx-venn-svg');
  if (!svg || typeof IntersectionObserver !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const fig = svg.closest('.lx-venn');
  fig?.classList.remove('case-reveal', 'case-reveal-pending');
  if (svg.getBoundingClientRect().top < innerHeight * .82) return;
  fig.classList.add('vn-pending');
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    requestAnimationFrame(() => fig.classList.replace('vn-pending', 'vn-in'));
  }, { rootMargin: `0px 0px -${innerHeight * .18}px 0px` });
  io.observe(svg);
})();
