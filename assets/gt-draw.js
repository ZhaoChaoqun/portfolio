(() => {
  const el = document.querySelector('.goal-table.gt');
  if (!el || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  el.classList.add('gt-anim');
  const io = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) { requestAnimationFrame(() => el.classList.add('is-drawn')); io.disconnect(); }
  }, { threshold: 0.35 });
  io.observe(el);
})();
(() => {
  const el = document.querySelector('.wx-lo');
  if (!el || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  el.classList.add('wl-anim');
  const io = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) { requestAnimationFrame(() => el.classList.add('is-in')); io.disconnect(); }
  }, { threshold: 0.3 });
  io.observe(el);
})();
