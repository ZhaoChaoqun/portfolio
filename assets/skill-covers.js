(() => {
  const flower = 'M32 23C29 11 37 2 49 2 61 1 70 10 68 22Q67 25 70 23C79 17 91 21 96 30 102 41 95 46 87 50Q84 51 88 53C98 57 100 68 94 77 88 85 77 87 70 81Q67 78 68 83C69 93 59 99 48 98 37 98 29 89 32 80Q33 77 30 79C21 86 9 82 4 74-2 64 2 55 12 51Q17 50 12 48C2 45-1 34 5 26 11 18 23 17 30 23Q33 25 32 23Z';
  const star = 'M37 7C37 2 42 2 43 6L53 29Q55 33 59 31L81 17C84 15 88 17 85 22L69 43Q67 46 71 48L94 60C98 62 96 67 92 66L65 63Q61 62 62 67L63 93C63 98 58 99 57 94L46 71Q44 67 40 69L19 82C15 85 12 82 15 78L30 57Q33 54 29 52L6 40C2 38 3 33 7 34L33 37Q38 38 38 34Z';
  const stack = 'M48 3C74 2 97 10 97 22 97 29 90 35 80 38 91 40 98 46 98 53 98 60 91 66 81 69 91 71 96 76 96 82 95 93 74 98 52 98 27 98 3 93 3 82 3 75 11 70 22 68 10 65 4 60 4 53 4 46 10 41 21 38 9 35 3 29 3 22 3 11 24 4 48 3Z';
  const arrow = 'M0 0L1 54L14 42L24 62L34 57L24 38L42 36Z';

  const masthead = (number, label) => `
    <g class="cv-meta">
      <text x="72" y="63">${number} / AGENT SKILLS</text>
      <text x="1128" y="63" text-anchor="end">${label}</text>
    </g>
    <path class="cv-rule" d="M72 83H1128"/>`;

  const signature = (height, label) => `
    <path class="cv-rule" d="M72 ${height - 92}H1128"/>
    <text class="cv-credit" x="72" y="${height - 44}">${label}</text>
    <text class="cv-credit-italic" x="1128" y="${height - 44}" text-anchor="end">Skill</text>`;

  const cuts = [
    { start: 83, end: 327, color: '#f6bfd5', signal: [3, 4, 7, 11, 13, 10, 8, 6, 3, 2] },
    { start: 335, end: 633, color: '#f387b4', signal: [2, 6, 12, 7, 4, 9, 14, 9, 5, 11, 14, 7, 3] },
    { start: 641, end: 822, color: '#c7baff', signal: [3, 9, 13, 7, 4, 3, 8, 12, 8, 3] },
    { start: 830, end: 1117, color: '#ffa349', signal: [3, 7, 11, 12, 8, 5, 10, 14, 9, 5, 3, 2] }
  ];
  const filmPeriod = cuts.at(-1).end - cuts[0].start + 8;
  const videoDuration = 6400;
  const playhead = 405;
  const waveform = cuts.map(({ start, end, signal }) => {
    const count = Math.floor((end - start - 12) / 12);
    return Array.from({ length: count }, (_, i) => {
      const x = start + 7 + i * 12;
      const h = signal[Math.floor(i * signal.length / count)] * (i % 2 ? .77 : 1);
      return `M${x} ${(550 - h).toFixed(1)}v${(h * 2).toFixed(1)}`;
    }).join('');
  });
  const film = `
    <path d="M79 469H1121M79 508H1121" fill="none" stroke="#ffda57" stroke-width="4.5"
      pathLength="1040" stroke-dasharray="12 8" stroke-dashoffset="-4"/>
    ${cuts.map(({ start, end, color }, i) => {
      const frames = Math.round((end - start) / 72);
      const marks = Array.from({ length: frames - 1 }, (_, j) => `M${start + (end - start) * (j + 1) / frames} 480v17`).join('');
      return `<rect x="${start}" y="478" width="${end - start}" height="21" rx="2" fill="${color}"/>
        <path d="${marks}" fill="none" stroke="#332043" stroke-opacity=".33" stroke-width="2.5"/>
        <rect x="${start}" y="529" width="${end - start}" height="42" rx="4" fill="${color}" fill-opacity=".4"/>
        <path d="${waveform[i]}" fill="none" stroke="#332043" stroke-opacity=".65" stroke-width="2.7" stroke-linecap="round"/>`;
    }).join('')}`;

  const previews = [
    `<rect x="814" y="228" width="157" height="15" rx="4" fill="#332043"/>
     <path d="M814 255h106m-106 11h88" stroke="#746080" stroke-width="4" stroke-linecap="round"/>
     <rect x="814" y="285" width="76" height="20" rx="4" fill="#332043"/>
     <rect x="961" y="253" width="91" height="65" rx="6" fill="#f387b4"/>
     <path d="M974 300l17-19 13 8 19-23 16 34Z" fill="#332043" opacity=".8"/>`,
    `<rect x="814" y="228" width="87" height="11" rx="4" fill="#332043"/>
     <rect x="814" y="252" width="114" height="68" rx="6" fill="#f6bfd5"/>
     <rect x="936" y="252" width="116" height="68" rx="6" fill="#f6bfd5"/>
     <path d="M828 305l18-13 13 3 18-20 13 5 23-16" fill="none" stroke="#883454" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
     <path d="M950 303v-14m15 14v-24m15 24v-18m15 18v-35m15 35v-28m15 28v-38" fill="none" stroke="#883454" stroke-width="7" stroke-linecap="round"/>`,
    `<rect x="814" y="228" width="104" height="11" rx="4" fill="#332043"/>
     <rect x="814" y="252" width="238" height="68" rx="6" fill="#c7baff"/>
     <path d="M829 273h89m-89 24h114m25-24h69m-69 24h50" stroke="#654594" stroke-width="5" stroke-linecap="round"/>
     <path d="M920 262v48m35-48v48m-127-25h209" stroke="#654594" stroke-opacity=".35"/>`,
    `<rect x="854" y="247" width="157" height="62" rx="6" fill="#f6bfd5"/>
     <circle cx="878" cy="278" r="15" fill="#883454"/>
     <path d="M872 278l4 4 8-9" fill="none" stroke="#ffe6ee" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
     <path d="M903 270h90m-90 15h63" stroke="#883454" stroke-width="5" stroke-linecap="round"/>`
  ];

  const art = {
    ea: () => `<svg class="cv-art" viewBox="0 0 1200 750" aria-hidden="true" focusable="false">
      ${masthead('02', 'INTERFACE DESIGN')}
      <text class="cv-lead cv-enter" x="70" y="172">We made AI a</text>
      <g class="cv-enter cv-enter--second">
        <rect x="77" y="202" width="275" height="186" fill="none" stroke="currentColor" stroke-width="2" stroke-opacity=".7"/>
        <g fill="#5058d9" stroke="currentColor" stroke-width="2.4">
          <path d="M71 196h12v12H71zM346 196h12v12h-12zM71 382h12v12H71zM346 382h12v12h-12z"/>
        </g>
        <text class="cv-display" x="214" y="367" text-anchor="middle" font-size="227">UI</text>
      </g>
      <g transform="translate(1040 106) rotate(8) scale(.82)"><path d="${flower}" fill="#f387b4"/></g>
      <g transform="translate(583 136) rotate(18) scale(.62)"><path d="${star}" fill="#ffda57"/></g>
      <g transform="translate(1081 240) rotate(15) scale(.46)"><path d="${stack}" fill="#ffa349"/></g>
      <path d="M610 370C686 387 768 336 851 319C929 303 998 319 1092 370
        C1012 350 930 360 851 364C768 368 686 399 610 370Z" fill="#f6bfd5" fill-opacity=".12"/>
      <path d="M610 370C686 387 768 336 851 319C929 303 998 319 1092 370"
        fill="none" stroke="#eee6ff" stroke-opacity=".47" stroke-width="2.5"/>
      <path d="M803 290H603" fill="none" stroke="#f6bfd5" stroke-width="3" stroke-opacity=".85"
        stroke-linecap="round" stroke-dasharray="2 10"/>
      <circle cx="803" cy="290" r="6" fill="#5058d9" stroke="#f6bfd5" stroke-width="2"/>
      <rect x="389" y="240" width="202" height="76" rx="32" fill="#f6bfd5"/>
      <rect class="cv-button-start" x="389" y="240" width="202" height="76" rx="8" fill="#f6bfd5" opacity="0"/>
      <rect class="cv-button-outline" x="383" y="234" width="214" height="88" rx="38" fill="none" stroke="#ceed78" stroke-width="2.6" opacity="0"/>
      <text class="cv-meta" x="410" y="291" fill="#332043">Button</text>
      <g fill="none" stroke="#332043" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
        <path class="cv-button-arrow" d="M559 278h15m-7-7 7 7-7 7"/>
        <path class="cv-button-tick" d="M555 278l7 7 12-14"/>
      </g>
      <g class="cv-token">
        <path d="M0-14V0" fill="none" stroke="#ffe6ee" stroke-width="2.5"/>
        <circle r="8" fill="#ceed78" stroke="#5058d9" stroke-width="3"/>
        <rect x="-12" y="-72" width="276" height="58" rx="12" fill="#332043" stroke="#f6bfd5" stroke-width="2"/>
        <text class="cv-token-label" x="0" y="-31" fill="#ffe6ee">radius.md</text>
        <path d="M195-60v34" stroke="#f6bfd5" stroke-opacity=".55" stroke-width="2"/>
        <text class="cv-token-label cv-value-start" x="248" y="-31" text-anchor="end" fill="#ceed78">8</text>
        <text class="cv-token-label cv-value-end" x="248" y="-31" text-anchor="end" fill="#ceed78">32</text>
      </g>
      <g class="cv-cursor">
        <path d="${arrow}" transform="translate(2 4)" fill="#242358" opacity=".32"/>
        <path d="${arrow}" fill="#fff" stroke="#25213e" stroke-width="2.6" stroke-linejoin="round"/>
      </g>
      <text class="cv-meta" x="1094" y="415" text-anchor="end" fill="#ffd5e5">TOKEN → COMPONENT</text>
      <text class="cv-display cv-enter cv-enter--third" x="61" y="592" font-size="246">Designer</text>
      ${signature(750, 'EA Design System')}
    </svg>`,
    video: (home, id) => `<svg class="cv-art" viewBox="0 0 1200 ${home ? 750 : 675}" aria-hidden="true" focusable="false">
      ${masthead('01', 'PRODUCT SHOWCASE')}
      <g transform="translate(0 ${home ? 35 : 0})">
      <text class="cv-lead cv-enter" x="70" y="173">From storyboard to</text>
      <text class="cv-display cv-enter cv-enter--second" x="64" y="395" font-size="243">Video</text>
      <g class="cv-enter cv-enter--third">
        <rect x="710" y="120" width="418" height="280" rx="12" fill="#332043"/>
        <rect x="721" y="131" width="396" height="258" rx="5" fill="#f387b4"/>
        <path d="M737 173v-26h26M1096 361v12h-12M737 347v26h26" fill="none" stroke="#332043" stroke-width="2" opacity=".65"/>
        <rect x="760" y="184" width="319" height="153" rx="8" fill="#332043" opacity=".12" transform="translate(5 6)"/>
        <rect x="760" y="184" width="319" height="153" rx="8" fill="#ffe6ee" stroke="#332043" stroke-width="2.4"/>
        <path d="M760 207h319m-280 0v130" stroke="#332043" stroke-width="1.6" opacity=".45"/>
        <path d="M773 196h1m9 0h1m9 0h1" stroke="#332043" stroke-width="4" stroke-linecap="round"/>
        <path d="M772 225h15m-15 14h12m-12 14h15" stroke="#746080" stroke-width="3" stroke-linecap="round"/>
        ${previews.map((scene, i) => `<g class="cv-scene" opacity="${i === 1 ? 1 : 0}">${scene}</g>`).join('')}
        <circle cx="1069" cy="346" r="35" fill="#332043" stroke="#ffe6ee" stroke-width="2"/>
        <path d="M1062 332v28l23-14Z" fill="#ffda57" stroke="#ffda57" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="1008" cy="156" r="7" fill="#97344f"/>
        <text class="cv-meta" x="1096" y="168" text-anchor="end">REC</text>
      </g>
      <g>
        <text class="cv-meta" x="72" y="447">TIMELINE</text>
        <g fill="#332043">
          <rect x="72" y="461" width="1056" height="55" rx="4"/>
          <rect x="72" y="529" width="1056" height="42" rx="4" fill-opacity=".1"/>
        </g>
        <defs>
          <clipPath id="${id}-window"><rect x="79" y="464" width="${filmPeriod}" height="107"/></clipPath>
          <g id="${id}-period">${film}</g>
        </defs>
        <g clip-path="url(#${id}-window)">
          <g class="cv-film">
            <use href="#${id}-period"/>
            <use href="#${id}-period" x="${filmPeriod}"/>
          </g>
        </g>
        <g transform="translate(${playhead})" fill="#5058d9" stroke="#5058d9">
          <path d="M-10 451H10V460L0 471-10 460Z" stroke="none"/>
          <path d="M0 465V571" stroke="#fff7d6" stroke-width="6"/>
          <path d="M0 465V571" stroke-width="2.8"/>
        </g>
      </g>
      </g>
      ${signature(home ? 750 : 675, 'Product Showcase Video')}
    </svg>`
  };

  const figures = Array.from(document.querySelectorAll('[data-skill-cover]'), (figure) => ({
    figure, kind: figure.dataset.skillCover, reveal: figure.closest('.reveal'), inView: false
  })).filter(({ kind }) => Object.hasOwn(art, kind));
  if (!figures.length || !window.KeyframeEffect) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const round = value => value.toFixed(2);
  const slide = (x, y = 0) => `translate(${round(x)}px, ${round(y)}px)`;
  let revealCheck = false;

  function animator(item, duration, rest) {
    item.rest = rest;
    item.animations = [];
    return (nodes, keys) => nodes.forEach(node => {
      const frames = keys.map(([time, style, easing]) => ({ ...style, offset: time / duration, easing }));
      if (frames.at(-1).offset < 1) frames.push({ ...frames.at(-1), offset: 1 });
      const animation = new Animation(new KeyframeEffect(node, frames, { duration, iterations: Infinity, fill: 'both' }));
      animation.currentTime = reduced.matches ? rest : 0;
      item.animations.push(animation);
    });
  }

  function animateEA(item) {
    const find = name => item.figure.querySelector(`.cv-${name}`);
    const animate = animator(item, 6600, 4600);
    const soft = 'cubic-bezier(.2,.68,.27,1)';
    const drag = 'cubic-bezier(.45,0,.32,1)';
    const track = (name, keys) => animate([find(name)], keys.map(([time, opacity, transform, easing]) =>
      [time, { opacity, transform }, easing]));
    track('token', [
      [0, 1, slide(803, 290)], [1250, 1, slide(803, 290), drag],
      [3100, 1, slide(615, 290)], [5250, 1, slide(615, 290)],
      [5710, 0, slide(615, 290)], [5711, 0, slide(803, 290)], [6220, 1, slide(803, 290)]
    ]);
    track('cursor', [
      [0, 1, slide(943, 326), soft], [960, 1, slide(809, 297)],
      [1250, 1, `${slide(805, 293)} scale(.88)`, drag],
      [3100, 1, `${slide(617, 293)} scale(.88)`],
      [3400, 1, slide(621, 298), soft], [4200, 0, slide(675, 347)],
      [5750, 0, slide(943, 326)], [6600, 1, slide(943, 326)]
    ]);
    const toggle = (name, initial, applied, reset, transition) => animate([find(name)], [
      [0, { opacity: initial }], [applied, { opacity: initial }],
      [applied + transition, { opacity: 1 - initial }],
      [reset, { opacity: 1 - initial }], [reset + transition, { opacity: initial }]
    ]);
    // The value, the rounded button and the tick all land the moment the chip arrives (3100ms).
    toggle('value-start', 1, 3100, 5710, 1);
    toggle('value-end', 0, 3100, 5710, 1);
    toggle('button-start', 1, 3100, 5690, 160);
    toggle('button-arrow', 1, 3260, 5690, 115);
    toggle('button-tick', 0, 3260, 5690, 115);
    track('button-outline', [
      [0, 0, 'scale(.98)'], [3100, 0, 'scale(.98)', soft],
      [3400, .85, 'scale(1.035)', soft], [4010, .36, 'scale(1)'],
      [4820, .36, 'scale(1)'], [5530, 0, 'scale(1.02)']
    ]);
  }

  function animateVideo(item) {
    const find = name => [...item.figure.querySelectorAll(`.cv-${name}`)];
    const animate = animator(item, videoDuration, 1050);
    animate(find('film'), [
      [0, { transform: slide(0) }],
      [videoDuration, { transform: slide(-filmPeriod) }]
    ]);
    // Change only the preview when the center of a clip gap crosses the playhead.
    const atStart = cuts.findIndex(({ start, end }) => start <= playhead && end > playhead);
    const cues = cuts.map(({ start }, i) => [
      (start - 4 - playhead + filmPeriod) % filmPeriod * videoDuration / filmPeriod, i
    ]).sort(([a], [b]) => a - b);
    find('scene').forEach((node, i) => animate([node], [
      [0, atStart], ...cues, [videoDuration, atStart]
    ].map(([time, scene]) => [time, { opacity: Number(i === scene) }, 'steps(1, end)'])));
  }

  function update() {
    for (const item of figures) {
      const eligible = item.inView && !document.hidden && !reduced.matches;
      // The Skills page can keep its collection hidden during the scroll reveal.
      const play = !item.userPaused && eligible && (!item.reveal || item.reveal.classList.contains('is-visible')) &&
        getComputedStyle(item.figure).visibility === 'visible';
      item.figure.classList.toggle('cv-playing', play);
      if (play) item.figure.classList.add('cv-seen');
      for (const animation of item.animations) {
        if (reduced.matches) {
          if (item.play) animation.pause();
          animation.currentTime = item.rest;
        } else {
          if (item.reduced) animation.currentTime = 0;
          if (item.play !== play) {
            if (play) animation.play();
            else animation.pause();
          }
        }
      }
      item.play = play;
      item.reduced = reduced.matches;
      item.updateControl?.(play);
    }
  }

  function mount(item, index) {
    item.figure.insertAdjacentHTML('beforeend', art[item.kind](Boolean(item.figure.closest('.sk-card')), `skill-cover-film-${index}`));
    (item.kind === 'ea' ? animateEA : animateVideo)(item);
    item.updateControl = window.createPortfolioMotionControl?.(item.figure, {
      label: item.kind === 'ea' ? 'EA 设计规范封面' : '产品宣传视频技能包封面',
      toggle: () => {
        item.userPaused = Boolean(item.play);
        update();
      }
    });
    item.updateControl?.(false);
    item.figure.classList.add('cv-ready');
  }

  // Keep the poster visible until both faces are available, avoiding a type jump.
  Promise.all([
    document.fonts.load('800 20px "Cover Bricolage"'),
    document.fonts.load('italic 300 20px Fraunces')
  ]).then(() => {
    figures.forEach(mount);
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          const item = figures.find(({ figure }) => figure === entry.target);
          item.inView = entry.intersectionRatio >= .01;
        }
        update();
      }, { threshold: .01 });
      figures.forEach(({ figure }) => observer.observe(figure));
    } else {
      const measure = () => {
        for (const item of figures) {
          const bounds = item.figure.getBoundingClientRect();
          item.inView = bounds.bottom > 0 && bounds.top < innerHeight;
        }
        update();
      };
      window.addEventListener('scroll', measure, { passive: true });
      window.addEventListener('resize', measure);
      measure();
    }
    document.addEventListener('visibilitychange', update);
    reduced.addEventListener('change', update);
    const revealObserver = new MutationObserver(update);
    for (const { reveal } of figures) {
      if (reveal) revealObserver.observe(reveal, { attributeFilter: ['class'] });
    }
    if (document.querySelector('.skills-reveal')) {
      window.addEventListener('scroll', () => {
        if (revealCheck || document.hidden || reduced.matches || !figures.some(item => item.inView)) return;
        revealCheck = true;
        // The scroll-driven reveal can hide an intersecting card after the scroll event.
        requestAnimationFrame(() => requestAnimationFrame(() => {
          revealCheck = false;
          update();
        }));
      }, { passive: true });
    }
  }).catch(() => {
    // The responsive JPG remains in place when a font fails to load.
  });
})();
