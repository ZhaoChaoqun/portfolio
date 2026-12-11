(() => {
  const designs = {
    ea: {
      number: '02',
      lead: 'We made AI a',
      title: '<tspan textLength="151" lengthAdjust="spacingAndGlyphs">UI</tspan> <tspan x="248" textLength="825" lengthAdjust="spacingAndGlyphs">Designer</tspan>',
      titleLift: 18,
      credit: 'EA DESIGN SYSTEM',
      artwork: `
        <rect x="815" y="152" width="313" height="134" rx="67" fill="#f6bfd5"/>
        <rect class="cv-square" x="815" y="152" width="313" height="134" rx="11" fill="#f6bfd5"/>
        <g class="cv-button-label" fill="#332043">
          <text x="860" y="233">Radius</text>
          <text class="cv-radius-before" x="1083" y="233" text-anchor="end">08</text>
          <text class="cv-radius-after" x="1083" y="233" text-anchor="end">32</text>
        </g>
        <g transform="translate(839 168)">
          <g class="cv-token" fill="#ceed78">
            <circle r="10" stroke="#5058d9" stroke-width="3"/>
            <path d="M7 7l2 43 10-10 8 16 8-4-8-16 15-4Z" transform="scale(-1 1)" stroke="#5058d9" stroke-width="3" stroke-linejoin="round"/>
          </g>
        </g>`
    },
    video: {
      number: '01',
      lead: 'From storyboard to',
      title: 'Video',
      credit: 'PRODUCT SHOWCASE',
      artwork: `
        <defs>
          <clipPath id="cv-edit-strip">
            <rect x="722" y="154" width="406" height="125" rx="6"/>
          </clipPath>
        </defs>
        <g clip-path="url(#cv-edit-strip)">
          <rect x="722" y="154" width="406" height="125" fill="#f6bfd5"/>
          <rect class="cv-progress" x="722" y="154" width="406" height="125" fill="#f387b4"/>
          <path d="M852 154v125m135-125v125" stroke="#332043" stroke-opacity=".28" stroke-width="3"/>
          <g fill="#332043">
            <circle cx="805" cy="209" r="8"/>
            <path d="M743 252l25-24 14 12 11-10 32 22" fill="none" stroke="#332043" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="939" cy="207" r="16"/>
            <path d="M857 261l43-46 47 46H857Z"/>
            <path d="M1046 194l34 23-34 23Z"/>
          </g>
        </g>
        <g transform="translate(1110 117)" fill="#332043">
          <g class="cv-playhead">
            <path d="M-16 0h32v11L0 24-16 11Z"/>
            <path d="M0 19v164" stroke="#332043" stroke-width="5"/>
          </g>
        </g>`
    }
  };

  function render({ number, lead, title, titleLift = 0, credit, artwork }, height) {
    const bottom = height - 750;
    return `<svg class="cv-art" viewBox="0 0 1200 ${height}" aria-hidden="true" focusable="false">
      <text class="cv-meta" x="72" y="87">${number} / AGENT SKILLS</text>
      <g transform="translate(0 ${bottom / 3})">${artwork}</g>
      <g transform="translate(0 ${bottom})">
        <text class="cv-lead" x="72" y="${390 - titleLift}">${lead}</text>
        <text class="cv-display" x="68" y="${600 - titleLift}">${title}</text>
        <path class="cv-rule" d="M72 659H1128"/>
        <text class="cv-meta" x="72" y="707">${credit}</text>
      </g>
    </svg>`;
  }

  const items = [...document.querySelectorAll('figure[data-skill-cover]')]
    .filter(figure => Object.hasOwn(designs, figure.dataset.skillCover))
    .map(figure => ({
      figure,
      poster: figure.querySelector('.cv-poster'),
      reveal: figure.closest('.reveal'),
      inView: false
    }));
  if (!items.length || !window.IntersectionObserver || !document.fonts) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const collection = document.querySelector('.skills-collection');
  let revealCheck = 0;

  function update() {
    // The pinned collection can intersect the viewport before it fades in.
    const collectionVisible = !collection || Number(getComputedStyle(collection).opacity) > .01;
    for (const { figure, reveal, inView } of items) {
      const play = inView && collectionVisible && !document.hidden && !reduced.matches &&
        (!reveal || reveal.classList.contains('is-visible')) &&
        getComputedStyle(figure).visibility === 'visible';
      figure.classList.toggle('cv-playing', play);
    }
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
    for (const { figure, poster, reveal } of items) {
      figure.insertAdjacentHTML('beforeend', render(designs[figure.dataset.skillCover], Number(poster.getAttribute('height')) || 750));
      figure.classList.add('cv-ready');
      observer.observe(figure);
      if (reveal) revealObserver.observe(reveal, { attributeFilter: ['class'] });
    }
    document.addEventListener('visibilitychange', update);
    reduced.addEventListener('change', update);
    if (collection) {
      window.addEventListener('scroll', () => {
        if (revealCheck || document.hidden || reduced.matches || !items.some(item => item.inView)) return;
        // Check after the Skills page's own frame-batched visibility update.
        revealCheck = requestAnimationFrame(() => requestAnimationFrame(() => {
          revealCheck = 0;
          update();
        }));
      }, { passive: true });
    }
  }).catch(() => {
    // Leave the responsive posters visible if the cover faces are unavailable.
  });
})();
