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
