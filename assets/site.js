(() => {
  document.documentElement.classList.remove('no-js');

  if (document.querySelector('.site-header--grid')) {
    let ticking = false;
    const update = () => { document.body.classList.toggle('is-scrolled', scrollY > 40); ticking = false; };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  const casePage = document.querySelector('body.case-v2');
  const editorialPage = document.querySelector('body.home, body.about-page');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const chapters = casePage?.querySelector('.lx-chapter-jumps');
  if (chapters && 'IntersectionObserver' in window) {
    const header = casePage.querySelector('.lx-hero');
    const back = casePage.querySelector('.back');
    const narrow = matchMedia('(max-width: 760px)');
    const links = [...chapters.querySelectorAll('a')];
    const sections = links.map(link => document.getElementById(link.hash.slice(1)).closest('section'));
    let observer;
    let active;
    let readingLine;

    const update = () => {
      const before = header.getBoundingClientRect().bottom > 0;
      const wasHidden = chapters.hasAttribute('data-before-chapters');
      chapters.toggleAttribute('data-before-chapters', before);
      let current = links[0];
      sections.forEach((section, i) => {
        if (section.getBoundingClientRect().top <= readingLine) current = links[i];
      });
      const changed = active !== current;
      if (changed) {
        active?.removeAttribute('aria-current');
        current.setAttribute('aria-current', 'location');
        active = current;
      }
      if (!before && (changed || wasHidden)) {
        const bar = chapters.getBoundingClientRect();
        const chip = current.getBoundingClientRect();
        if (chip.left < bar.left) chapters.scrollLeft += chip.left - bar.left - 2;
        if (chip.right > bar.right) chapters.scrollLeft += chip.right - bar.right + 2;
      }
    };
    const observe = () => {
      observer?.disconnect();
      if (!narrow.matches) return;
      const navBottom = Math.ceil(back.getBoundingClientRect().bottom) + 4;
      const barBottom = navBottom + chapters.offsetHeight;
      chapters.style.setProperty('--lx-nav-bottom', `${navBottom}px`);
      casePage.style.setProperty('--lx-chapter-bottom', `${barBottom}px`);
      readingLine = Math.min(innerHeight - 1, barBottom + 26);
      observer = new IntersectionObserver(update, {
        rootMargin: `-${readingLine}px 0px -${innerHeight - readingLine - 1}px`,
      });
      sections.forEach(section => observer.observe(section));
      update();
    };
    new IntersectionObserver(() => { if (narrow.matches) update(); }).observe(header);
    addEventListener('resize', observe);
    if ('ResizeObserver' in window) new ResizeObserver(observe).observe(back);
    observe();
  }

  const videos = [...document.querySelectorAll('video')];
  if (videos.length && 'IntersectionObserver' in window) {
    const home = Boolean(editorialPage?.classList.contains('home'));
    const inView = new Set();
    let settleTimer;
    const canPlay = video => inView.has(video) && !document.hidden && !reducedMotion.matches;

    const stop = video => {
      video.autoplay = false;
      video.pause();
    };
    const sync = () => {
      clearTimeout(settleTimer);
      videos.forEach(video => { if (!canPlay(video)) stop(video); });
      const play = () => {
        inView.forEach(video => {
          if (!canPlay(video)) return;
          video.autoplay = true;
          if (video.paused) video.play().catch(() => {});
        });
      };
      // Wait for the scroll to settle before decoding the large Home previews.
      if (home) settleTimer = setTimeout(play, 160);
      else play();
    };
    const observer = new IntersectionObserver(entries => {
      for (const { target, intersectionRatio } of entries) {
        // Home starts at 25% visible, but keeps playing until almost out of view.
        if (intersectionRatio >= (home ? .25 : .01)) inView.add(target);
        else if (intersectionRatio < (home ? .02 : .01)) inView.delete(target);
      }
      sync();
    }, { threshold: home ? [0, .02, .25] : [0, .01] });

    videos.forEach(video => {
      video.addEventListener('play', () => { if (!canPlay(video)) stop(video); });
      observer.observe(video);
    });
    document.addEventListener('visibilitychange', sync);
    reducedMotion.addEventListener('change', () => {
      sync();
      if (reducedMotion.matches) videos.forEach(video => {
        if (video.currentTime > 0) video.load();
      });
    });
  }

})();

// Keyboard focus should land instantly in view; smooth scrolling is kept for anchor clicks only.
(() => {
  const root = document.documentElement;
  addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    root.style.scrollBehavior = 'auto';
    clearTimeout(root._sbTimer);
    root._sbTimer = setTimeout(() => { root.style.scrollBehavior = ''; }, 400);
  }, true);
})();
