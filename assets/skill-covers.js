(() => {
  const point = (x, y) => `${x.toFixed(2)} ${y.toFixed(2)}`;
  function bloom(petals, fill, centre) {
    const polar = (angle, radius, handle) => {
      const t = angle * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
      return [50 + radius * c, 50 + radius * s, -handle * s, handle * c];
    };
    const arc = ([x, y, dx, dy], [nx, ny, ndx, ndy]) =>
      `C${point(x + dx, y + dy)} ${point(nx - ndx, ny - ndy)} ${point(nx, ny)}`;
    const valleys = petals.map(([angle, , depth], i) => {
      const next = petals[(i + 1) % petals.length][0] + (i === petals.length - 1 ? 360 : 0);
      return polar((angle + next) / 2, depth, 10);
    });
    // Adjacent petal subpaths share both their valley tangent and their radial edge.
    const outline = petals.map(([angle, radius, , crownIn = .55 * (radius - 9), crownOut = crownIn], i) => {
      const left = valleys[(i + petals.length - 1) % petals.length], right = valleys[i];
      return `M${point(...left)}${arc(left, polar(angle, radius, crownIn))}${arc(polar(angle, radius, crownOut), right)}C${point(...right)} 50 50 50 50C50 50 ${point(...left)} ${point(...left)}Z`;
    }).join('');
    return `<path d="${outline}" fill="${fill}"/><circle cx="50" cy="50" r="7.5" fill="${centre}"/>`;
  }

  const petals = [[-94, 50, 31, 18.5, 17.8], [-15, 48, 33, 17, 17.5], [51, 43, 32], [125, 46, 31], [201, 45, 33]];
  const pinkFlower = bloom(petals, '#f387b4', '#ffd2e6');
  const yellowFlower = bloom(petals, '#ffda57', '#d48440');
  const cloud = 'M30 90C15 90 3 82 3 69C3 57 11 50 18 45C25 40 22 31 26 22C30 13 39 8 49 9C62 10 69 20 69 32C69 39 71 44 77 46C83 48 90 43 96 51C99 55 101 57 101 63C101 75 90 84 77 86C66 88 61 84 52 85C42 86 40 90 30 90Z';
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
          <text class="cv-art-label" x="716" y="165" fill="#ffe0ed">BÉZIER / 01</text>`)}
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
          <path d="M1001 212C1029 212 1024 172 1059 172" fill="none" stroke="#f6bfd5" stroke-opacity=".92" stroke-width="3" stroke-linecap="round"/>
          <g transform="translate(1084 171) rotate(9) scale(.9) translate(-50 -50)">${pinkFlower}</g>`, 'cv-flower')}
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
          <path d="${cloud}" transform="translate(775 149) rotate(-7) scale(.82)" fill="#5058d9"/>
          <g transform="translate(1034 201) rotate(12) scale(.83) translate(-50 -50)">${yellowFlower}</g>
          <circle cx="928" cy="190" r="37" fill="#332043"/>
          <path d="M919 173l26 17-26 17Z" fill="#ffda57"/>
          <circle cx="1039" cy="137" r="5" fill="#883454"/>
          <text class="cv-art-label" x="1051" y="146" fill="#332043">REC</text>
          <rect x="730" y="294" width="398" height="27" rx="3" fill="#332043"/>
          <path d="M739 307h123m6 0h123" stroke="#f387b4" stroke-width="10"/>
          <path d="M997 307h122" stroke="#c7baff" stroke-width="10"/>
          <path d="${wave}" stroke="#332043" stroke-width="2.5" stroke-linecap="round" fill="none" opacity=".8"/>`)}
        ${layer([737, 115, 384, 150], `
          <rect x="737" y="115" width="384" height="150" rx="3" fill="#f6bfd5"/>
          <path d="M737 116h263L886 265H740q-3 0-3-3Z" fill="#5058d9"/>
          <g transform="translate(969 191) rotate(12) scale(1.45) translate(-50 -50)">${yellowFlower}</g>
          <path d="M752 147v-16h16m322 117h16v-16" fill="none" stroke="#332043" stroke-width="2.5"/>
          <rect x="1045" y="125" width="68" height="25" rx="3" fill="#f6bfd5"/>
          <circle cx="1053" cy="137" r="5" fill="#883454"/>
          <text class="cv-cut-label" x="1063" y="146" fill="#332043">REC</text>`, 'cv-cut')}
        ${layer([866, 299, 127, 16], `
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
