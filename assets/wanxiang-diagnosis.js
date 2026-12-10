(() => {
  const map = document.querySelector('.wx-diagnostic-map');
  const svg = map.querySelector('.wx-dx-connections');
  const rows = [...map.querySelectorAll('tbody tr')];
  const image = map.querySelector('img');
  const markers = svg.querySelector('g');
  // Sidebar icon centers in the 960 × 628 screenshot, ordered top to bottom.
  const sidebar = [98, 147, 196, 245, 294, 343, 392];
  const destinations = [[1], [0, 2], [4], [3], [5], [6]];
  const swatches = sidebar.map((_, i) => {
    const rect = document.createElementNS(svg.namespaceURI, 'rect');
    rect.setAttribute('width', 8);
    rect.setAttribute('height', 8);
    rect.setAttribute('fill', i < 3 ? 'var(--v2-primary)' : i === 4 ? '#b6b6b6' : '#d4d4d4');
    markers.append(rect);
    return rect;
  });

  const resize = new ResizeObserver(() => {
    const frame = svg.getBoundingClientRect();
    if (!frame.width) return;
    const shot = image.getBoundingClientRect();
    const end = shot.left - frame.left - 5;
    const levels = sidebar.map(y => shot.top - frame.top + y * shot.height / 628);
    svg.querySelector('path').setAttribute('d', rows.flatMap((row, i) => {
      const bounds = row.getBoundingClientRect();
      const start = bounds.right - frame.left + 2;
      const y = bounds.top - frame.top + bounds.height / 2;
      const mid = (start + end) / 2;
      return destinations[i].map(j => `M${start} ${y} C${mid} ${y} ${mid} ${levels[j]} ${end} ${levels[j]}`);
    }).join(' '));
    swatches.forEach((rect, i) => {
      rect.setAttribute('x', end - 8);
      rect.setAttribute('y', levels[i] - 4);
    });
  });
  [map, image, ...rows].forEach(el => resize.observe(el));
})();

(() => {
  const svg = document.querySelector('.wx-lo-svg');
  const viewBoxWidth = svg.viewBox.baseVal.width;
  new ResizeObserver(([entry]) => {
    const width = entry.contentRect.width;
    if (width) svg.style.setProperty('--wx-lo-label-size', `${13 * viewBoxWidth / width}px`);
  }).observe(svg);
})();
