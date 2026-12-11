// File viewer: fade the bottom edge only while more code is below.
(() => {
  const v = document.querySelector('.nb .sk-viewer'); const pre = v && v.querySelector('pre');
  if (!pre) return;
  const upd = () => v.classList.toggle('has-more', pre.scrollHeight - pre.clientHeight - pre.scrollTop > 2);
  pre.addEventListener('scroll', upd, { passive: true });
  new MutationObserver(upd).observe(pre, { childList: true, subtree: true, characterData: true });
  addEventListener('resize', upd); upd();
})();
// A few notebook details retain their draw-on; chapter entrances come from motion.js.
(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || !('IntersectionObserver' in window)) return;
  const root = document.documentElement;
  motion.addEventListener('change', ({ matches }) => { if (matches) root.classList.remove('nb-anim'); });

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
