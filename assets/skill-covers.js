(() => {
  const designs = {
    ea: {
      number: '02',
      lead: 'We made AI a',
      title: '<tspan textLength="151" lengthAdjust="spacingAndGlyphs">UI</tspan> <tspan x="248" textLength="825" lengthAdjust="spacingAndGlyphs">Designer</tspan>',
      titleLift: 18,
      credit: 'EA DESIGN SYSTEM',
      layers: layer => `
        ${layer([815, 152, 313, 134], '<rect x="815" y="152" width="313" height="134" rx="67" fill="#f6bfd5"/>')}
        ${layer([815, 152, 313, 134], '<rect x="815" y="152" width="313" height="134" rx="11" fill="#f6bfd5"/>', 'cv-square')}
        ${layer([850, 185, 171, 68], '<text class="cv-button-label" x="860" y="233" fill="#332043">Radius</text>')}
        ${layer([1023, 185, 68, 68], '<text class="cv-button-label" x="1083" y="233" text-anchor="end" fill="#332043">08</text>', 'cv-radius-before')}
        ${layer([1023, 185, 68, 68], '<text class="cv-button-label" x="1083" y="233" text-anchor="end" fill="#332043">32</text>', 'cv-radius-after')}
        ${layer([795, 154, 58, 76], `
          <g transform="translate(839 168)" fill="#ceed78">
            <circle r="10" stroke="#5058d9" stroke-width="3"/>
            <path d="M7 7l2 43 10-10 8 16 8-4-8-16 15-4Z" transform="scale(-1 1)" stroke="#5058d9" stroke-width="3" stroke-linejoin="round"/>
          </g>`, 'cv-token', '--cv-x-from:-113.793103%;--cv-y-from:-26.315789%')}`
    },
    video: {
      number: '01',
      lead: 'From storyboard to',
      title: 'Video',
      credit: 'PRODUCT SHOWCASE',
      layers: (layer, box) => `
        <div class="cv-strip cv-layer" style="${box([722, 154, 406, 125])}"><div class="cv-progress"></div></div>
        ${layer([722, 154, 406, 125], `
          <path d="M852 154v125m135-125v125" stroke="#332043" stroke-opacity=".28" stroke-width="3"/>
          <g fill="#332043">
            <circle cx="805" cy="209" r="8"/>
            <path d="M743 252l25-24 14 12 11-10 32 22" fill="none" stroke="#332043" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="939" cy="207" r="16"/>
            <path d="M857 261l43-46 47 46H857Z"/>
            <path d="M1046 194l34 23-34 23Z"/>
          </g>`)}
        ${layer([1092, 116, 36, 185], `
          <g transform="translate(1110 117)" fill="#332043">
            <path d="M-16 0h32v11L0 24-16 11Z"/>
            <path d="M0 19v164" stroke="#332043" stroke-width="5"/>
          </g>`, 'cv-playhead', '--cv-x-from:-1027.777778%')}`
    }
  };

  function render({ number, lead, title, titleLift = 0, credit, layers }, height) {
    const bottom = height - 750;
    const box = ([x, y, w, h]) =>
      `left:${x / 12}%;top:${(y + bottom / 3) / height * 100}%;width:${w / 12}%;height:${h / height * 100}%`;
    // Animate small HTML layers, leaving the vector artwork itself static.
    const layer = (bounds, content, className = '', properties = '') =>
      `<div class="cv-layer ${className}" style="${box(bounds)};${properties}">
        <svg viewBox="${bounds.join(' ')}" focusable="false">${content}</svg>
      </div>`;
    return `<div class="cv-art" aria-hidden="true" style="--cv-ratio:${1200 / height}">
      <div class="cv-canvas">
        <svg class="cv-base" viewBox="0 0 1200 ${height}" focusable="false">
          <text class="cv-meta" x="72" y="87">${number} / AGENT SKILLS</text>
          <g transform="translate(0 ${bottom})">
            <text class="cv-lead" x="72" y="${390 - titleLift}">${lead}</text>
            <text class="cv-display" x="68" y="${600 - titleLift}">${title}</text>
            <path class="cv-rule" d="M72 659H1128"/>
            <text class="cv-meta" x="72" y="707">${credit}</text>
          </g>
        </svg>
        ${layers(layer, box)}
      </div>
    </div>`;
  }

  const items = [...document.querySelectorAll('figure[data-skill-cover]')]
    .filter(figure => Object.hasOwn(designs, figure.dataset.skillCover))
    .map(figure => ({
      figure,
      poster: figure.querySelector('.cv-poster'),
      reveal: figure.closest('.reveal'),
      inView: false,
      remaining: figure.dataset.skillCover === 'ea' ? 2200 : 2300,
      timer: 0,
      mounted: false
    }));
  if (!items.length || !window.IntersectionObserver || !document.fonts) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const collection = document.querySelector('.skills-collection');
  const collectionReveal = collection?.closest('.skills-reveal');
  let collectionVisible = true;

  function mount(item) {
    const { figure, poster } = item;
    figure.insertAdjacentHTML('beforeend', render(designs[figure.dataset.skillCover], Number(poster.getAttribute('height')) || 750));
    figure.classList.add('cv-ready', 'cv-playing');
    item.mounted = true;
  }

  function update() {
    for (const item of items) {
      const { figure, reveal, inView } = item;
      const play = inView && collectionVisible && !document.hidden && !reduced.matches &&
        (!reveal || reveal.classList.contains('is-visible')) &&
        getComputedStyle(figure).visibility === 'visible';
      if (item.mounted) {
        figure.classList.toggle('cv-playing', play);
      } else if (play && !item.timer) {
        // The poster already depicts the opening hold; don't rasterize live art until it moves.
        item.started = performance.now();
        item.timer = setTimeout(() => {
          item.timer = 0;
          mount(item);
        }, item.remaining);
      } else if (!play && item.timer) {
        clearTimeout(item.timer);
        item.timer = 0;
        item.remaining = Math.max(0, item.remaining - (performance.now() - item.started));
      }
    }
  }

  function updateCollection() {
    const visible = Number(getComputedStyle(collection).opacity) > .01;
    if (visible === collectionVisible) return;
    collectionVisible = visible;
    update();
  }

  Promise.all([
    document.fonts.load('800 20px "Cover Bricolage"'),
    document.fonts.load('italic 300 20px Fraunces')
  ]).then(fonts => {
    if (fonts.some(faces => !faces.length)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        items.find(({ figure }) => figure === entry.target).inView = entry.intersectionRatio >= .01;
      }
      update();
    }, { threshold: .01 });
    const revealObserver = new MutationObserver(update);
    for (const { figure, reveal } of items) {
      observer.observe(figure);
      if (reveal) revealObserver.observe(reveal, { attributeFilter: ['class'] });
    }
    document.addEventListener('visibilitychange', update);
    reduced.addEventListener('change', () => {
      if (collection) updateCollection();
      update();
    });
    if (!collection) return;
    // Native scroll animations notify at their boundaries; the fallback writes inline opacity.
    const collectionObserver = new MutationObserver(updateCollection);
    collectionObserver.observe(collection, { attributeFilter: ['style'] });
    if (collectionReveal) collectionObserver.observe(collectionReveal, { attributeFilter: ['data-scroll-reveal'] });
    for (const type of ['animationstart', 'animationend', 'animationcancel']) {
      collection.addEventListener(type, event => {
        if (event.target === collection && event.animationName === 'skills-fade-collection') updateCollection();
      });
    }
    collection.addEventListener('focusin', updateCollection);
    collection.addEventListener('focusout', () => queueMicrotask(updateCollection));
    updateCollection();
  }).catch(() => {
    // Leave the responsive posters visible if the cover faces are unavailable.
  });
})();
