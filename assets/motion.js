/* Motion layer for case pages: GSAP + ScrollTrigger + SplitText, Lenis smooth scroll.
 * Text/content effects are vanilla ports of React Bits components (https://reactbits.dev, MIT, David Haz):
 *   - SplitText       → splitText()      (per-char rise, power3.out, staggered, triggered at "top 90%-=100px")
 *   - ScrollReveal    → scrollReveal()   (per-char opacity scrubbed from baseOpacity → 1; blur/rotation off for performance)
 *   - AnimatedContent → animatedContent() (fade + translateY, power3.out, once, start "top 90%")
 * Only transform/opacity are animated. Content stays visible without JS or under reduced motion. */
(() => {
  const root = document.documentElement;
  const done = () => { root.classList.remove('motion'); window.__motionReady = true; };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !window.gsap || !window.ScrollTrigger) return done();

  const { gsap, ScrollTrigger, SplitText, Lenis } = window;
  gsap.registerPlugin(ScrollTrigger, SplitText);

  /* ---- Lenis smooth scroll, driven by GSAP's ticker ---- */
  let lenis = null;
  if (Lenis) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, stopInertiaOnNavigate: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;
    // Same-page anchors scroll through Lenis (keeps the smooth glide and the header offset).
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const id = decodeURIComponent(a.getAttribute('href').slice(1));
      const target = id && document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      // Same offset the browser uses for fragments (scroll-padding-top + scroll-margin-top).
      const off = () => (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) + (parseFloat(getComputedStyle(target).scrollMarginTop) || 0);
      const go = () => lenis.scrollTo(Math.max(0, target.getBoundingClientRect().top + window.scrollY - off()), { duration: 1.1, force: true });
      go();
      setTimeout(() => { if (Math.abs(target.getBoundingClientRect().top - off()) > 4) go(); }, 1200);
      history.pushState(null, '', '#' + id);
      if (a.classList.contains('skip-link')) target.focus({ preventScroll: true });
    });
    // Pause smoothing while the image lightbox is open.
    const dlg = document.querySelector('dialog.lightbox');
    if (dlg) {
      dlg.setAttribute('data-lenis-prevent', '');
      new MutationObserver(() => (dlg.open ? lenis.stop() : lenis.start())).observe(dlg, { attributes: true, attributeFilter: ['open'] });
    }
  }

  // CJK has no spaces: splitting by words would make a whole sentence one unbreakable box.
  const CJK = /[\u3000-\u9fff\uff00-\uffef]/;
  const splitOpts = (el, cls) => (CJK.test(el.textContent) ? { type: 'chars', charsClass: cls } : { type: 'words,chars', wordsClass: 'st-w', charsClass: cls });

  /* ---- React Bits: SplitText ---- */
  function splitText(el, { delay = 50, duration = 1.25, ease = 'power3.out', y = 0.5, threshold = 0.1, rootMargin = 100, onMount = false } = {}) {
    const em = parseFloat(getComputedStyle(el).fontSize) || 16;
    const split = new SplitText(el, splitOpts(el, 'st-c'));
    const tween = gsap.fromTo(split.chars, { opacity: 0, y: em * y }, {
      opacity: 1, y: 0, duration, ease, stagger: delay / 1000, paused: !onMount,
      onComplete: () => { split.revert(); }
    });
    if (!onMount) {
      ScrollTrigger.create({ trigger: el, start: `top ${(1 - threshold) * 100}%-=${rootMargin}px`, once: true, onEnter: () => tween.play() });
    }
    return tween;
  }

  /* ---- React Bits: ScrollReveal (scrub) ---- */
  function scrollReveal(el, { baseOpacity = 0.1, stagger = 0.05, start = 'top bottom-=20%', end = 'bottom bottom' } = {}) {
    const split = new SplitText(el, splitOpts(el, 'sr-c'));
    gsap.fromTo(split.chars, { opacity: baseOpacity }, {
      opacity: 1, ease: 'none', stagger,
      scrollTrigger: { trigger: el, start, end, scrub: true }
    });
  }

  /* ---- React Bits: AnimatedContent ---- */
  function animatedContent(targets, { distance = 40, duration = 0.8, ease = 'power3.out', initialOpacity = 0, threshold = 0.1, stagger = 0 } = {}) {
    const list = gsap.utils.toArray(targets);
    if (!list.length) return;
    const trigger = list[0].parentElement && stagger ? list[0].parentElement : null;
    const make = (els, trig) => {
      gsap.set(els, { y: distance, opacity: initialOpacity });
      ScrollTrigger.create({
        trigger: trig, start: `top ${(1 - threshold) * 100}%`, once: true,
        onEnter: () => gsap.to(els, { y: 0, opacity: 1, duration, ease, stagger, clearProps: 'transform,opacity' })
      });
    };
    if (trigger) make(list, trigger); else list.forEach((el) => make(el, el));
  }

  const start = () => {
    root.classList.remove('motion');

    // Hero: chars rise on load, then subtitle/meta fade up.
    const h1 = document.querySelector('.lx-hero h1');
    const heroRest = document.querySelectorAll('.lx-hero .eyebrow, .lx-hero .sub, .lx-hero .lx-meta');
    if (h1) splitText(h1, { onMount: true, delay: 28, duration: 1 });
    gsap.fromTo(heroRest, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.08, delay: 0.25, clearProps: 'transform,opacity' });

    // Section titles.
    document.querySelectorAll('.lx-sec-title h2').forEach((h) => splitText(h, { delay: 30, duration: 1 }));

    // Statements scrubbed with scroll.
    document.querySelectorAll('.lx-vis-intro, .lx-closing p').forEach((p) => scrollReveal(p));

    // Positioning Venn (Figma): rings draw, outer arcs settle, titles rise, callouts pop in once.
    const venn = document.querySelector('.lx-venn-svg');
    if (venn) {
      // One quick reveal from the centre: the graphic scales up as the side circles glide out from the middle.
      const tl = gsap.timeline({ paused: true, defaults: { duration: 0.75, ease: 'expo.out' } });
      tl.fromTo(venn, { opacity: 0, scale: 0.85, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, clearProps: 'transform,opacity' })
        .fromTo(venn.querySelector('.v-side-l'), { x: 160 }, { x: 0, clearProps: 'transform' }, 0.04)
        .fromTo(venn.querySelector('.v-side-r'), { x: -160 }, { x: 0, clearProps: 'transform' }, 0.04);
      ScrollTrigger.create({ trigger: venn, start: 'top 82%', once: true, onEnter: () => tl.play() });
      animatedContent(document.querySelectorAll('.lx-venn-list > div'), { distance: 20, stagger: 0.1 });
    }

    // AI frameworks triptych (Figma 137-2218): panels rise in sequence, then the quadrant's products pop in.
    const ai = document.querySelector('.lx-ai-stage');
    if (ai) {
      const tl = gsap.timeline({ paused: true, defaults: { duration: 0.8, ease: 'expo.out' } });
      tl.fromTo(ai.children, { opacity: 0, y: 28 }, { opacity: 1, y: 0, stagger: 0.12, clearProps: 'transform,opacity' })
        .fromTo(ai.querySelectorAll('.ai-prod'), { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out', stagger: 0.05, clearProps: 'opacity' }, 0.3);
      ScrollTrigger.create({ trigger: ai, start: 'top 82%', once: true, onEnter: () => tl.play() });
    }

    // Visual base pyramid: base settles, slot tier drops in, callouts follow.
    const bs = document.querySelector('.lx-bs-svg');
    if (bs) {
      const tl = gsap.timeline({ paused: true, defaults: { duration: 0.8, ease: 'expo.out' } });
      tl.fromTo(bs.querySelector('.bs-rings'), { opacity: 0 }, { opacity: 1, duration: 1, ease: 'power2.out', clearProps: 'opacity' })
        .fromTo(bs.querySelector('.bs-pair-base .bs-tier'), { opacity: 0, y: 60 }, { opacity: 1, y: 0, clearProps: 'transform,opacity' }, 0)
        .fromTo(bs.querySelector('.bs-pair-top .bs-tier'), { opacity: 0, y: -60 }, { opacity: 1, y: 0, clearProps: 'transform,opacity' }, 0.12)
        .fromTo(bs.querySelectorAll('.bs-call'), { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out', stagger: 0.08, clearProps: 'opacity' }, 0.35);
      ScrollTrigger.create({ trigger: bs, start: 'top 82%', once: true, onEnter: () => tl.play() });
    }

    // Blocks and figures.
    const skip = (el) => el.closest('.lx-hero, .lx-cover, .lx-venn, .lx-ai, .lx-bs');
    const singles = gsap.utils.toArray('.lx .reveal, .lx-fig, .lx-vis-lead, .lx-vindex, .lx-loop, .lx-metrics, .lx-vis-apply > div, .lx-block > p, .lx-decision > p')
      .filter((el) => !skip(el) && !el.parentElement.closest('.reveal, .lx-fig, .lx-vis-pair, .lx-vis-color, .lx-row'));
    animatedContent(singles);
    document.querySelectorAll('.lx-row, .lx-vis-pair:not(.lx-row), .lx-vis-color:not(.lx-row), .lx-comps').forEach((row) => animatedContent(row.children, { stagger: 0.08 }));
    document.querySelectorAll('.lx-derive').forEach((g) => animatedContent(g.children, { distance: 24, stagger: 0.08 }));

    window.__motionReady = true;
    // After fonts + load, refresh trigger positions (deep-link hashes are left to the browser).
    const settle = () => requestAnimationFrame(() => ScrollTrigger.refresh());
    if (document.readyState === 'complete') settle(); else addEventListener('load', settle, { once: true });
  };

  // SplitText measures glyphs, so wait for web fonts (bounded).
  const fontsReady = document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 800))]) : Promise.resolve();
  fontsReady.then(start);
})();
