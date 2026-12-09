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
  const revealPage = casePage || editorialPage;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  // Signature scenes keep their own choreography. On Home, the cover player
  // also reads is-visible to start only after its card has entered.
  const items = document.querySelectorAll('.reveal');
  if (revealPage && 'IntersectionObserver' in window && !reducedMotion.matches) {
    const selector = casePage
      ? '.reveal, .lx-sec-title, .sec-head, .lx-h3, .lx-decision > h3, .lx-fig, .wx-shot, .wx-lo, .goal-table.gt, .solution-copy > h3'
      : '.reveal';
    const show = (target) => {
      target.classList.remove('case-reveal-pending');
      if (editorialPage) target.classList.add('is-visible');
    };
    const io = new IntersectionObserver((entries) => {
      for (const { target, intersectionRatio } of entries) {
        if (intersectionRatio < 0.1) continue;
        show(target);
        io.unobserve(target);
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    const groups = new Map();
    const deepLink = document.getElementById(location.hash.slice(1));
    const candidates = [...revealPage.querySelectorAll(`main :is(${selector})`)].filter((el) => {
      if (el.parentElement.closest(selector) || el.contains(deepLink) || deepLink?.contains(el)) return false;
      const { top, height } = el.getBoundingClientRect();
      return top >= innerHeight && height > 0 && height <= 6 * innerHeight;
    });
    if (editorialPage) items.forEach((el) => el.classList.add('is-visible'));
    for (const el of candidates) {
      const parent = el.parentElement;
      const step = groups.get(parent) || 0;
      if (step > 0) el.style.setProperty('--reveal-step', Math.min(step, 3));
      groups.set(parent, step + 1);
      if (editorialPage) el.classList.remove('is-visible');
      el.classList.add('case-reveal', 'case-reveal-pending');
      io.observe(el);
    }
    revealPage.addEventListener('focusin', ({ target }) => {
      const section = target.closest('.case-reveal-pending');
      if (!section) return;
      section.classList.remove('case-reveal');
      show(section);
      io.unobserve(section);
    });
    reducedMotion.addEventListener('change', ({ matches }) => {
      if (!matches) return;
      io.disconnect();
      revealPage.querySelectorAll('.case-reveal-pending').forEach(show);
    });
  } else if (!revealPage && items.length && document.documentElement.dataset.motion !== 'gsap' && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach((el) => io.observe(el));
  } else if (!casePage) {
    items.forEach((el) => el.classList.add('is-visible'));
  }


  window.createPortfolioMotionControl = (host, { label, replay = false, toggle }) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'case-play-control case-motion-control';
    button.lang = 'zh-CN';
    button.addEventListener('click', toggle);
    host.classList.add(replay ? 'case-motion-host' : 'preview-motion-host');
    host.appendChild(button);
    return (playing) => {
      const action = playing ? '暂停' : replay ? '重播' : '播放';
      if (button.dataset.action === action) return;
      button.dataset.action = action;
      button.setAttribute('aria-label', `${action}：${label}`);
      button.innerHTML = `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${
        playing ? 'M9 5v14m6-14v14' : replay ? 'M4 11a8 8 0 1 1 1.8 6M4 5v6h6' : 'M9 5l11 7-11 7z'
      }"/></svg>`;
    };
  };

  // A manual pause persists when a demo scrolls out of view and back.
  const manuallyPaused = new WeakSet();
  const home = editorialPage?.classList.contains('home');
  const motionHosts = home ? editorialPage.querySelectorAll('.story-video') : casePage?.querySelectorAll('.lx-vid, .lx-tone-stage');
  motionHosts?.forEach((host) => {
    const video = host.querySelector('video[data-inview][loop]');
    if (!video) return;
    const updateControl = window.createPortfolioMotionControl(host, {
      label: video.getAttribute('aria-label') || '柔性光感动效',
      replay: !home,
      toggle: () => {
        if (video.paused) {
          manuallyPaused.delete(video);
          if (!home) video.currentTime = 0;
          video.play().catch(() => {});
        } else {
          manuallyPaused.add(video);
          video.pause();
        }
        updateControl(!video.paused);
      }
    });
    const sync = () => updateControl(!video.paused);
    video.addEventListener('play', sync);
    video.addEventListener('pause', sync);
    sync();
  });

  // Autoplay muted videos only while visible, and never under reduced motion.
  const vids = document.querySelectorAll('video[data-inview]');
  if (vids.length && 'IntersectionObserver' in window && (home || !reducedMotion.matches)) {
    const inView = new Set();
    let settleTimer;
    const resumePreviews = () => {
      clearTimeout(settleTimer);
      if (!inView.size || reducedMotion.matches || document.hidden) return;
      // Wait for the scroll to settle before decoding the large Home previews.
      settleTimer = setTimeout(() => {
        if (document.hidden || reducedMotion.matches) return;
        inView.forEach(video => { if (!manuallyPaused.has(video)) video.play().catch(() => {}); });
      }, 160);
    };
    const vio = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (home) {
          // Hysteresis: start at 25% visible, stop only once the preview has essentially left view.
          if (e.intersectionRatio >= 0.25) inView.add(e.target);
          else if (e.intersectionRatio < 0.02) {
            inView.delete(e.target);
            e.target.pause();
          }
        } else if (!e.isIntersecting) e.target.pause();
        else if (!reducedMotion.matches && !manuallyPaused.has(e.target)) e.target.play().catch(() => {});
      }
      if (home) resumePreviews();
    }, { threshold: home ? [0, 0.02, 0.25] : 0.25 });
    vids.forEach((v) => vio.observe(v));
    if (home) {
      // Playback only stops when a preview leaves view (IO above) or the tab is hidden.
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          clearTimeout(settleTimer);
          vids.forEach(video => { if (!video.paused) video.pause(); });
        }
        else resumePreviews();
      });
    }
    if (revealPage) reducedMotion.addEventListener('change', ({ matches }) => {
      if (matches) {
        clearTimeout(settleTimer);
        vids.forEach((video) => video.pause());
      } else if (home) resumePreviews();
    });
  }


  // Whole-section hit area for sections that can't use a stretched link (sticky intro).
  document.querySelectorAll('[data-href]').forEach((sec) => {
    sec.addEventListener('click', (e) => {
      if (e.target.closest('a, button') || (getSelection && String(getSelection()))) return;
      location.href = sec.dataset.href;
    });
  });

  if (!casePage || typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;

  const figureTargets = casePage.querySelectorAll([
    '.zoom', '.wx-shot', '.wx-lo', '.wx-dx', '.wx-ba .wx-big',
    '.rc-plain', '.rc-modal', '.hr-rs2-list > li', '.hr-pr2-dia', '.hr-pr2'
  ].join(', '));
  const expandIcon = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4H4v5m11-5h5v5m0 6v5h-5M4 15v5h5"/></svg>';
  const dlg = document.createElement('dialog');
  dlg.className = 'lightbox case-lightbox';
  dlg.setAttribute('aria-labelledby', 'case-lightbox-title');
  dlg.innerHTML = `
    <header class="case-lightbox-bar">
      <h2 id="case-lightbox-title">查看图片</h2>
      <button type="button" class="case-lightbox-scale" aria-pressed="false">原图大小</button>
      <button type="button" class="case-lightbox-close" aria-label="关闭图片" autofocus>×</button>
    </header>
    <div class="case-lightbox-view" tabindex="0" role="region" aria-label="图片查看区，可滚动"></div>
    <p class="case-lightbox-caption" hidden></p>`;
  document.body.appendChild(dlg);
  const pane = dlg.querySelector('.case-lightbox-view');
  const scale = dlg.querySelector('.case-lightbox-scale');
  const close = dlg.querySelector('.case-lightbox-close');
  const caption = dlg.querySelector('.case-lightbox-caption');
  let opener;
  const setScale = (actual) => {
    dlg.classList.toggle('is-actual', actual);
    scale.setAttribute('aria-pressed', String(actual));
    pane.scrollTo(0, 0);
  };
  scale.addEventListener('click', () => setScale(!dlg.classList.contains('is-actual')));
  close.addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => {
    if (e.target !== dlg) return;
    const { top, right, bottom, left } = dlg.getBoundingClientRect();
    if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) dlg.close();
  });
  dlg.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    if (e.shiftKey && document.activeElement === scale) {
      e.preventDefault();
      pane.focus();
    } else if (!e.shiftKey && document.activeElement === pane) {
      e.preventDefault();
      scale.focus();
    }
  });
  dlg.addEventListener('close', () => {
    if (dlg.open) return;
    pane.replaceChildren();
    if (document.activeElement === document.body || dlg.contains(document.activeElement)) opener?.focus({ preventScroll: true });
  });

  const registeredMedia = new Set();
  for (const host of figureTargets) {
    const media = host.querySelector(':scope > img, :scope > picture img, :scope > video[poster], :scope > .wx-lo-svg');
    if (!media || registeredMedia.has(media)) continue;
    registeredMedia.add(media);
    const video = media instanceof HTMLVideoElement;
    const diagram = media instanceof SVGSVGElement;
    const label = video || diagram ? media.getAttribute('aria-label') : media.alt;
    const figcap = host.closest('figure')?.querySelector(':scope > figcaption')?.textContent.trim();
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'case-zoom-control';
    if (media.matches('.hr-pr2-full')) button.classList.add('case-zoom-desktop');
    button.setAttribute('aria-label', `放大查看${label || figcap ? `：${label || figcap}` : '图片'}`);
    button.setAttribute('aria-haspopup', 'dialog');
    button.innerHTML = expandIcon;
    host.classList.add('case-zoom-host');
    const poster = video ? media.poster : null;
    if (video && host.matches('.rc-video')) {
      const still = new Image(media.width, media.height);
      if (media.width && media.height) host.style.setProperty('--case-play-aspect', `${media.width} / ${media.height}`);
      still.className = 'case-play-poster';
      still.alt = '';
      still.decoding = 'async';
      still.src = poster;
      media.before(still);
      media.hidden = true;
      media.removeAttribute('poster');
      const play = document.createElement('button');
      play.type = 'button';
      play.className = 'case-play-control';
      play.innerHTML = '<span aria-hidden="true">▶</span> 播放演示';
      play.setAttribute('aria-label', `播放演示：${label || '录屏'}`);
      play.addEventListener('click', () => {
        media.hidden = false;
        media.focus({ preventScroll: true });
        still.hidden = true;
        play.hidden = true;
        media.play().catch(() => {});
      });
      host.appendChild(play);
    }
    host.appendChild(button);
    button.addEventListener('click', () => {
      opener = button;
      if (video) media.pause();
      if (diagram) {
        const clone = media.cloneNode(true);
        const { width, height } = media.viewBox.baseVal;
        clone.setAttribute('width', width);
        clone.setAttribute('height', height);
        pane.replaceChildren(clone);
      } else {
        const mobileSource = media.closest('picture')?.querySelector('source[media]');
        const useMobile = mobileSource && matchMedia(mobileSource.media).matches;
        const big = new Image();
        big.src = video ? poster : media.dataset.full || (useMobile ? media.currentSrc : media.src);
        big.alt = label || figcap || '';
        pane.replaceChildren(big);
      }
      caption.textContent = figcap || '';
      caption.hidden = !figcap;
      setScale(false);
      button.focus({ preventScroll: true });
      dlg.showModal();
      close.focus({ preventScroll: true });
    });
    if (!video) media.addEventListener('click', () => button.click());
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
