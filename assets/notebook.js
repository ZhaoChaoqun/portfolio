// File viewer: fade the bottom edge only while more code is below.
(() => {
  const v = document.querySelector('.nb .sk-viewer'); const pre = v && v.querySelector('pre');
  if (!pre) return;
  const upd = () => v.classList.toggle('has-more', pre.scrollHeight - pre.clientHeight - pre.scrollTop > 2);
  pre.addEventListener('scroll', upd, { passive: true });
  new MutationObserver(upd).observe(pre, { childList: true, subtree: true, characterData: true });
  addEventListener('resize', upd); upd();
})();
// Hand-drawn strokes and handwritten notes "write themselves" when they enter the viewport.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const draws = document.querySelectorAll('.nb .nb-draw, .nb .nb-pen, .nb .nb-mk, .wk .wk-draw, .wk .wk-mk');
  const writes = document.querySelectorAll('.nb .nb-hand, .nb .nb-hl, .nb .nb-dash, .wk .wk-hand, .wk .ec-hl, .wk .wk-dash');
  if (!draws.length && !writes.length) return;
  draws.forEach((svg) => svg.querySelectorAll('path').forEach((p) => p.setAttribute('pathLength', '1')));
  document.documentElement.classList.add('nb-anim');
  // Hidden (clipped) marks can't be observed directly, so watch their parent and reveal its marks together.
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
})();
