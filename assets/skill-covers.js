(() => {
  const flower = 'M32 23C29 11 37 2 49 2 61 1 70 10 68 22Q67 25 70 23C79 17 91 21 96 30 102 41 95 46 87 50Q84 51 88 53C98 57 100 68 94 77 88 85 77 87 70 81Q67 78 68 83C69 93 59 99 48 98 37 98 29 89 32 80Q33 77 30 79C21 86 9 82 4 74-2 64 2 55 12 51Q17 50 12 48C2 45-1 34 5 26 11 18 23 17 30 23Q33 25 32 23Z';
  const stack = 'M48 3C74 2 97 10 97 22 97 29 90 35 80 38 91 40 98 46 98 53 98 60 91 66 81 69 91 71 96 76 96 82 95 93 74 98 52 98 27 98 3 93 3 82 3 75 11 70 22 68 10 65 4 60 4 53 4 46 10 41 21 38 9 35 3 29 3 22 3 11 24 4 48 3Z';
  const wave = [3, 5, 9, 6, 11, 5, 8, 4, 6, 10, 4, 9, 5, 11, 7, 5, 9, 12, 4, 7, 10, 5, 3, 6]
    .map((h, i) => `M${754 + i * 15} ${337 - h}v${h * 2}`).join('');

  const designs = {
    ea: {
      number: '02',
      lead: 'We made AI a',
      title: 'UI Designer',
      credit: 'EA DESIGN SYSTEM',
      layers: layer => `
        ${layer([703, 91, 435, 252], `
          <path d="M715 311C805 308 856 265 933 263C1005 262 1059 286 1119 311" fill="none" stroke="#eee6ff" stroke-opacity=".8" stroke-width="2.5" stroke-dasharray="5 9"/>
          <text class="cv-art-label" x="716" y="165" fill="#f6bfd5">BÉZIER / 01</text>`)}
        ${layer([703, 164, 430, 156], `
          <path d="M715 311C798 311 869 212 935 212C1001 212 1057 273 1119 311H715Z" fill="#f6bfd5" fill-opacity=".12"/>
          <path d="M715 311C798 311 869 212 935 212C1001 212 1057 273 1119 311" fill="none" stroke="#f6bfd5" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M869 212h132" fill="none" stroke="#f6bfd5" stroke-width="2"/>
          <g fill="#5058d9" stroke="#f6bfd5" stroke-width="2.5">
            <circle cx="869" cy="212" r="6"/><circle cx="1001" cy="212" r="6"/>
            <rect x="709.5" y="305.5" width="11" height="11"/>
            <rect x="1113.5" y="305.5" width="11" height="11"/>
            <rect x="928" y="205" width="14" height="14" rx="1" fill="#f6bfd5"/>
          </g>`, 'cv-curve')}
        ${layer([996, 121, 142, 100], `
          <path d="M1001 212l27-40h30" fill="none" stroke="#f6bfd5" stroke-opacity=".92" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="${flower}" transform="translate(1047 128) rotate(9) scale(.82)" fill="#f387b4"/>`, 'cv-flower')}
        ${layer([934, 212, 49, 61], `
          <path d="M936 213l2 43 10-10 8 17 8-4-9-17 16-4Z" fill="#fff" stroke="#332043" stroke-width="2.7" stroke-linejoin="round"/>`, 'cv-pen')}`
    },
    video: {
      number: '01',
      lead: 'From storyboard to',
      title: 'Video',
      credit: 'PRODUCT SHOWCASE',
      layers: layer => `
        ${layer([719, 99, 422, 254], `
          <rect x="730" y="108" width="398" height="164" rx="7" fill="#332043"/>
          <rect x="737" y="115" width="384" height="150" rx="3" fill="#f387b4"/>
          <path d="M737 245Q870 163 1008 202Q1086 221 1121 246v16q0 3-3 3H740q-3 0-3-3Z" fill="#f6bfd5"/>
          <path d="M752 147v-16h16m322 117h16v-16" fill="none" stroke="#332043" stroke-width="2.5"/>
          <path d="${stack}" transform="translate(772 159) rotate(-13) scale(.71)" fill="#5058d9"/>
          <path d="${flower}" transform="translate(1004 160) rotate(12) scale(.68)" fill="#ffda57"/>
          <circle cx="928" cy="190" r="37" fill="#332043"/>
          <path d="M919 173l26 17-26 17Z" fill="#ffda57"/>
          <circle cx="1039" cy="137" r="5" fill="#883454"/>
          <text class="cv-art-label" x="1051" y="146" fill="#332043">REC</text>
          <rect x="730" y="294" width="398" height="27" rx="3" fill="#332043"/>
          <path d="M739 307h123m6 0h123" stroke="#f387b4" stroke-width="10"/>
          <path d="M997 307h122" stroke="#c7baff" stroke-width="10"/>
          <path d="${wave}" stroke="#332043" stroke-width="2.5" stroke-linecap="round" fill="none" opacity=".8"/>`)}
        ${layer([737, 115, 384, 205], `
          <rect x="737" y="115" width="384" height="150" rx="3" fill="#f6bfd5"/>
          <path d="M737 116h263L886 265H740q-3 0-3-3Z" fill="#5058d9"/>
          <path d="${flower}" transform="translate(916 118) rotate(12) scale(1.38)" fill="#ffda57"/>
          <path d="M752 147v-16h16m322 117h16v-16" fill="none" stroke="#332043" stroke-width="2.5"/>
          <rect x="1045" y="125" width="68" height="25" rx="3" fill="#f6bfd5"/>
          <circle cx="1053" cy="137" r="5" fill="#883454"/>
          <text class="cv-cut-label" x="1063" y="146" fill="#332043">REC</text>
          <rect x="868" y="301" width="123" height="12" rx="1" fill="#ffda57"/>`, 'cv-cut')}
        ${layer([1087, 280, 32, 72], `
          <path d="M1103 293v54" fill="none" stroke="#ffefb9" stroke-width="9"/>
          <path d="M1103 293v54" fill="none" stroke="#5058d9" stroke-width="5"/>
          <path d="M1090 282h26v11l-13 9-13-9Z" fill="#5058d9" stroke="#ffefb9" stroke-width="2"/>`, 'cv-playhead')}`
    }
  };

  function render(kind, height) {
    const { number, lead, title, credit, layers } = designs[kind];
    const bottom = height - 750;
    const box = ([x, y, w, h]) =>
      `left:${x / 12}%;top:${(y + bottom / 3) / height * 100}%;width:${w / 12}%;height:${h / height * 100}%`;
    const layer = (bounds, content, className = '') => `<div class="cv-layer ${className}" style="${box(bounds)}">
      <svg viewBox="${bounds.join(' ')}" focusable="false">${content}</svg></div>`;
    return `<div class="cv-art" aria-hidden="true" style="--cv-ratio:${1200 / height}">
      <div class="cv-canvas">
        <svg class="cv-base" viewBox="0 0 1200 ${height}" focusable="false">
          <text class="cv-meta" x="72" y="87">${number} / AGENT SKILLS</text>
          <g transform="translate(0 ${bottom})">
            <text class="cv-lead" x="72" y="413">${lead}</text>
            <text class="cv-display" x="68" y="594">${title}</text>
            <path class="cv-rule" d="M72 654H1128"/>
            <text class="cv-meta" x="72" y="704">${credit}</text>
          </g>
        </svg>
        <div class="cv-patch cv-layer" style="${box([690, 78, 465, 280])}"></div>
        ${layers(layer)}
      </div>
    </div>`;
  }

  const items = new Map([...document.querySelectorAll('figure[data-skill-cover]')]
    .filter(figure => Object.hasOwn(designs, figure.dataset.skillCover))
    .map(figure => [figure, { poster: figure.querySelector('.cv-poster'), reveal: figure.closest('.reveal') }]));
  if (!items.size || !window.IntersectionObserver) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const collection = document.querySelector('.skills-collection');
  const collectionReveal = collection?.closest('.skills-reveal');
  let collectionVisible = true;

  function mount(figure, item) {
    if (item.mounted) return;
    figure.insertAdjacentHTML('beforeend', render(figure.dataset.skillCover, Number(item.poster.getAttribute('height')) || 750));
    figure.classList.add('cv-ready');
    item.mounted = true;
  }

  function update() {
    for (const [figure, item] of items) {
      const { inside, reveal } = item;
      const play = inside && collectionVisible && !document.hidden && !reduced.matches &&
        (!reveal || reveal.classList.contains('is-visible'));
      if (play) mount(figure, item);
      if (item.mounted) figure.classList.toggle('cv-playing', play);
    }
  }

  function updateCollection(event) {
    // At animationstart the native fade can still be exactly zero for one frame.
    const visible = event?.type === 'animationstart' || Number(getComputedStyle(collection).opacity) > 0;
    if (visible === collectionVisible) return;
    collectionVisible = visible;
    update();
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) items.get(entry.target).inside = entry.intersectionRatio >= .01;
    update();
  }, { threshold: .01 });
  const revealObserver = new MutationObserver(update);
  for (const [figure, item] of items) {
    observer.observe(figure);
    if (item.reveal) revealObserver.observe(item.reveal, { attributeFilter: ['class'] });
    const fallback = () => {
      mount(figure, item);
      figure.classList.add('cv-poster-failed');
    };
    item.poster.addEventListener('error', fallback, { once: true });
    if (item.poster.complete && !item.poster.naturalWidth) fallback();
  }
  document.addEventListener('visibilitychange', update);
  reduced.addEventListener('change', () => {
    if (collection) updateCollection();
    update();
  });
  if (collection) {
    const collectionObserver = new MutationObserver(() => updateCollection());
    collectionObserver.observe(collection, { attributeFilter: ['style'] });
    if (collectionReveal) collectionObserver.observe(collectionReveal, { attributeFilter: ['data-scroll-reveal'] });
    for (const type of ['animationstart', 'animationend', 'animationcancel']) {
      collection.addEventListener(type, event => {
        if (event.target === collection && event.animationName === 'skills-fade-collection') updateCollection(event);
      });
    }
    collection.addEventListener('focusin', () => updateCollection());
    collection.addEventListener('focusout', () => queueMicrotask(() => updateCollection()));
    updateCollection();
  }
})();
