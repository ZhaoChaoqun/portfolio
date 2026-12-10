// File viewer: fade the bottom edge only while more code is below.
(() => {
  const v = document.querySelector('.nb .sk-viewer'); const pre = v && v.querySelector('pre');
  if (!pre) return;
  const upd = () => v.classList.toggle('has-more', pre.scrollHeight - pre.clientHeight - pre.scrollTop > 2);
  pre.addEventListener('scroll', upd, { passive: true });
  new MutationObserver(upd).observe(pre, { childList: true, subtree: true, characterData: true });
  addEventListener('resize', upd); upd();
})();
// One entry per chapter; only a few notebook details retain their draw-on.
(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || !('IntersectionObserver' in window)) return;
  const root = document.documentElement;
  const style = getComputedStyle(root);
  const chapters = new IntersectionObserver(entries => {
    for (const { target, intersectionRatio } of entries) {
      if (intersectionRatio < .1) continue;
      chapters.unobserve(target);
      if (!target.matches(':focus-within')) {
        target.animate([{ opacity: .88, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], {
          duration: parseFloat(style.getPropertyValue('--v2-reveal')),
          easing: style.getPropertyValue('--v2-ease-out').trim()
        });
      }
    }
  }, { threshold: .1, rootMargin: '0px 0px -8% 0px' });
  const deepLink = document.getElementById(location.hash.slice(1));
  document.querySelectorAll('.nb .nb-head, .wk .wk-section-head').forEach(head => {
    if (!head.closest('section').contains(deepLink) && head.getBoundingClientRect().top >= innerHeight) {
      chapters.observe(head);
    }
  });
  motion.addEventListener('change', ({ matches }) => {
    if (!matches) return;
    chapters.disconnect();
    root.classList.remove('nb-anim');
    document.querySelectorAll('.nb-head, .wk-section-head').forEach(head =>
      head.getAnimations().forEach(animation => animation.cancel()));
  });

  if (!matchMedia('(min-width: 761px)').matches) return;
  const draws = document.querySelectorAll('.nb .nb-callout .nb-mk, .nb .nb-note-hand .nb-mk, .nb .nb-gate .nb-mk');
  const writes = document.querySelectorAll('.nb :is(h1, .nb-closing) .nb-hl, .wk :is(h1, .wk-closing) .ec-hl');
  if (!draws.length && !writes.length) return;
  [...draws, ...writes].forEach(el => el.classList.add('draw-on'));
  draws.forEach(svg => svg.querySelectorAll('path').forEach(path => path.setAttribute('pathLength', '1')));
  root.classList.add('nb-anim');
  const groups = new Map();
  [...draws, ...writes].forEach((el) => {
    let host = el.parentElement;
    while (host.matches('.nb-hand, .nb-hl, .wk-hand, .wk-under, .wk-loop, .ec-hl, svg')) host = host.parentElement;
    if (!groups.has(host)) groups.set(host, []);
    groups.get(host).push(el);
  });
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      groups.get(e.target).forEach((el) => el.classList.add('is-drawn'));
      io.unobserve(e.target);
    }
  }, { threshold: 0.2, rootMargin: document.body.classList.contains('wk') ? '0px' : '0px 0px -10% 0px' });
  groups.forEach((_, host) => io.observe(host));
  motion.addEventListener('change', ({ matches }) => { if (matches) io.disconnect(); });
})();
