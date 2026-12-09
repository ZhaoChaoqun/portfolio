(() => {
  const section = document.querySelector('#experience.journey');
  if (!section) return;

  const intro = section.querySelector('.journey-intro');
  const route = section.querySelector('.journey-route path');
  const dots = [...section.querySelectorAll('.journey-route circle')];
  const gaps = [...section.querySelectorAll('.journey-route-gap')];
  const anchors = [...section.querySelectorAll('.journey-anchor')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let length, milestones, start, span, previousDistance;
  let frame = 0;
  let needsMeasure = true;

  function measure() {
    const box = section.getBoundingClientRect();
    const w = box.width;
    const h = box.height;
    const unit = Math.min(w, 1600);
    const origin = intro.getBoundingClientRect().bottom - box.top;
    const [[ax, ay], [bx, by], [cx, cy]] = anchors.map(anchor => {
      const { left, top } = anchor.getBoundingClientRect();
      return [left - box.left, top - box.top];
    });
    const mobile = getComputedStyle(section).getPropertyValue('--route-mobile').trim() === '1';
    const descent = cy - by;
    const loop = by + descent * .31;
    const parts = mobile ? [
      `M ${ax + 9} ${origin + 20} C ${ax + 8} ${ay - 34}, ${ax - 5} ${ay - 24}, ${ax} ${ay}`,
      `C ${ax + 27} ${ay + (by - ay) * .48}, ${bx - 24} ${by - 68}, ${bx} ${by}`,
      `C ${bx + 19} ${by + 52}, ${cx - 21} ${cy - 54}, ${cx} ${cy}`,
      `C ${cx + 19} ${cy + 50}, ${cx - 12} ${h - 35}, ${cx + 4} ${h + 8}`,
    ] : [
      `M ${ax - .067 * unit} ${origin + 14} C ${ax - .13 * unit} ${ay - .075 * unit}, ${ax - .09 * unit} ${ay - .023 * unit}, ${ax} ${ay}`,
      `C ${ax + .20 * unit} ${ay + .05 * unit}, ${bx + .33 * unit} ${ay - .066 * unit}, ${bx} ${by}`,
      `C ${bx - .10 * unit} ${by + .38 * descent}, ${cx - .17 * unit} ${loop + .51 * descent}, ${cx - .182 * unit} ${loop + .145 * descent}
       C ${cx - .201 * unit} ${loop - .15 * descent}, ${cx - .052 * unit} ${loop - .043 * descent}, ${cx - .027 * unit} ${loop + .264 * descent}
       C ${cx - .005 * unit} ${loop + .535 * descent}, ${cx - .004 * unit} ${cy - .21 * descent}, ${cx} ${cy}`,
      `C ${cx + .004 * unit} ${cy + .079 * unit}, ${cx + .191 * unit} ${cy + .077 * unit}, ${cx + .341 * unit} ${cy + .109 * unit}
       C ${cx + .495 * unit} ${cy + .142 * unit}, ${w - .145 * unit} ${cy + .157 * unit}, ${w + 18} ${h - .13 * unit}`,
    ];

    // Leave paper-coloured breaks where the continuous path meets the desktop copy.
    gaps.forEach((gap, i) => {
      const node = anchors[i + 1].parentElement.getBoundingClientRect();
      const x = i === 0 ? node.left - box.left - 16 : cx - 1;
      const y = (i === 0 ? by : cy) + 2;
      gap.setAttribute('x', x);
      gap.setAttribute('y', y);
      gap.setAttribute('width', mobile ? 0 : node.right - box.left + 16 - x);
      gap.setAttribute('height', Math.max(node.bottom - box.top + 12 - y, i === 0 ? 0 : unit * .13));
    });

    // Measure the actual path prefix to reveal each marker exactly at its junction.
    let d = '';
    milestones = parts.map(part => {
      d += ` ${part}`;
      route.setAttribute('d', d);
      return route.getTotalLength();
    });
    length = milestones.pop();
    route.style.strokeDasharray = `${length + 1}`;
    const points = [[ax, ay], [bx, by], [cx, cy]];
    dots.forEach((dot, i) => {
      dot.setAttribute('cx', points[i][0]);
      dot.setAttribute('cy', points[i][1]);
      dot.setAttribute('r', mobile ? 3 : Math.max(3.5, unit * .0032));
    });
    start = box.top + scrollY - innerHeight * .72 + origin;
    // Finish before the last bend leaves the viewport; outside this span the
    // clamped distance is constant, so scrolling does not repaint the route.
    span = Math.max(1, h - origin + innerHeight * .22);
    previousDistance = undefined;
  }

  function update() {
    frame = 0;
    if (needsMeasure) {
      measure();
      needsMeasure = false;
    }
    const progress = reducedMotion.matches ? 1 : Math.min(1, Math.max(0, (scrollY - start) / span));
    const distance = progress * length;
    if (distance === previousDistance) return;
    previousDistance = distance;
    route.style.strokeDashoffset = progress === 0 ? length + 1 : length - distance;
    dots.forEach((dot, i) => {
      const fraction = Math.min(1, Math.max(0, (distance - milestones[i]) / 24));
      const opacity = String(1 - (1 - fraction) ** 3);
      if (dot.style.opacity !== opacity) dot.style.opacity = opacity;
    });
  }

  function requestUpdate() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function invalidate() {
    needsMeasure = true;
    requestUpdate();
  }

  addEventListener('scroll', requestUpdate, { passive: true });
  addEventListener('resize', invalidate);
  addEventListener('pageshow', invalidate);
  reducedMotion.addEventListener('change', requestUpdate);
  const observer = new ResizeObserver(invalidate);
  [section, intro, section.previousElementSibling, ...anchors.map(anchor => anchor.parentElement)]
    .forEach(element => observer.observe(element));
  update();
})();
