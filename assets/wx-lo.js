(() => {
  const svg = document.querySelector('.wx-lo-svg');
  if (!svg) return;
  const VIEW_W = svg.viewBox.baseVal.width;
  const BODY_PX = 13;
  const GAP_PX = 10;
  const groups = [...svg.querySelectorAll('.wl-label')].map((g) => {
    const head = g.querySelector('.wl-label-heading');
    const body = g.querySelector('.wl-label-body');
    return { head, body, hx: +head.getAttribute('x'), hy: +head.getAttribute('y'), dx: +body.dataset.dx };
  });
  // Keep the annotation copy at a true 13px while the drawing scales with the layout.
  const fit = () => {
    const scale = svg.getBoundingClientRect().width / VIEW_W;
    if (!scale) return;
    const size = BODY_PX / scale;
    for (const { head, body, hx, hy, dx } of groups) {
      const headSize = parseFloat(getComputedStyle(head).fontSize);
      const x = hx + dx;
      body.style.fontSize = `${size}px`;
      body.setAttribute('y', hy + headSize * 0.4 + GAP_PX / scale + size * 0.46);
      body.querySelectorAll('tspan').forEach((t) => t.setAttribute('x', x));
    }
  };
  fit();
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(svg);
  document.fonts?.ready.then(fit);
})();
