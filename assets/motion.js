/* Site-wide scroll entrances (tokens live in motion.css).
 *   text  — a run of copy (eyebrow, heading, paragraphs, link) as one block: fade + 8px rise, 650ms.
 *   card  — items of a card / metric row and self-contained diagrams: fade + 12px rise, 600ms;
 *           peers of one row start 70ms apart (≤ 280ms), each over the full 600ms. Rows of images arrive together;
 *           cards with self-animating skill covers only fade (600ms), together.
 *   media — large images and video: frame fades in while the image settles inside it
 *           (covers 1.04 → 1 over 900ms, in-article screenshots 1.02 → 1 over 800ms); image covers that
 *           already drift on a scroll timeline (parallax) only fade in, 700ms; video covers only drift.
 *   Triggers: covers as they enter, everything else when its top crosses 96% of the viewport height
 *   (phones: everything 24px before it enters).
 * One entrance per element, never nested. Anything already on screen when the page loads is left alone,
 * and signature scenes (Skills playground, Wanxiang carousel, LUMOS Venn / loop, skill covers, hero art,
 * hand-drawn marks, the About route) keep their own choreography. Only opacity / translate / scale animate. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  // Legacy hook: .reveal gets .is-visible once its content shows (the Home skill covers wait for it).
  const markAll = () => document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
  const main = document.querySelector('main');
  if (reduce.matches || !main || !('IntersectionObserver' in window) || !('animate' in Element.prototype)) return markAll();
  const casePage = document.body.classList.contains('case-page');

  const css = getComputedStyle(root);
  const token = (name, fallback) => parseFloat(css.getPropertyValue(name)) || fallback;
  const EASE = css.getPropertyValue('--m-ease').trim() || 'cubic-bezier(.22, 1, .36, 1)';
  const DUR = {
    text: token('--m-dur-text', 650), card: token('--m-dur-card', 600), art: token('--m-dur-art', 600),
    media: token('--m-dur-media', 800), cover: token('--m-dur-cover', 900), drift: token('--m-dur-drift', 700),
  };
  const RISE = { text: token('--m-y-text', 8), card: token('--m-y-card', 12) };
  const TRIGGER = token('--m-trigger', .96);
  const LEAD = token('--m-trigger-lead', .25);
  const SCALE = { media: token('--m-scale-media', 1.02), cover: token('--m-scale-cover', 1.04) };
  const HIDDEN = .001; // matches .m-wait in motion.css
  const STAGGER = token('--m-stagger', 70);
  const STAGGER_MAX = token('--m-stagger-max', 4);
  const QUICK_FADE = token('--m-dur-fade-quick', 320);
  const COVER = '.story-media, .lx-hero-cover, .rc-hero-cover, .cover--img';

  // Own choreography or own layout logic: no entrance on these or anything inside them.
  const SKIP = [
    '.skills-reveal', '.hx', '.nb-hero', '.wk-hero', '.lx-venn', '.lx-loop', '.wx-carousel', '.wx-lo', '.wx-pps', '.goal-table.gt',
    '.journey-route', '.lx-chapter-jumps', '.nb-closing', '.wk-closing', '.about-card', '[data-motion="off"]',
    'script', 'style', 'template', 'noscript',
    // About on phones: once Approach stacks, only its title and first item enter; the rest are simply there.
    ...(innerWidth <= 760 ? ['.about-main .approach-grid > li:nth-child(n+2)'] : []),
  ].join(',');
  const TEXT = 'h1, h2, h3, h4, h5, h6, p, blockquote, figcaption, cite, dl, table, pre, address, details';
  const MEDIA = casePage
    ? 'figure img, :is(.wx-shot, .lx-shot, .lx-fig, .gr-img, .evidence, .lx-cs-frame, .wk-hero-visual) img'
    : ':is(.story-media) > :is(img, video)';
  const MEDIA_SKIP = '.lx-sig, .wx-lo, .about-card, .nb-laptop';

  const vh = innerHeight;
  const hashSection = () => {
    let id = location.hash.slice(1);
    try { id = decodeURIComponent(id); } catch { /* keep the raw fragment */ }
    const el = id && document.getElementById(id);
    return el ? el.closest('section') || el : null;
  };
  const hashTarget = hashSection();

  /* ---------- media: find a clipping frame (or add one) so the settle scale never spills ---------- */
  // Layout boxes (not transformed rects), so a parallax overscan does not hide the frame.
  const sameBox = (a, b) => Math.abs(a.offsetWidth - b.offsetWidth) < 2 && Math.abs(a.offsetHeight - b.offsetHeight) < 2;
  function clipFrame(media) {
    let el = media.parentElement;
    while (el && el !== main) {
      if (!sameBox(el, media)) break;
      if (el.classList.contains('mm-shell') || getComputedStyle(el).overflow !== 'visible') return el;
      if (el.tagName !== 'PICTURE') break;
      el = el.parentElement;
    }
    if (!casePage) return null;
    const node = media.closest('picture') || media;
    const shell = document.createElement('span');
    shell.className = 'mm-shell';
    node.before(shell);
    shell.append(node);
    return shell;
  }

  const mediaFrames = new Map(); // media element → clipping frame
  main.querySelectorAll(MEDIA).forEach((media) => {
    if (media.closest(MEDIA_SKIP) || media.closest(SKIP)) return;
    // Floating shots carry a soft shadow outside their box: they rise as cards instead of being clipped.
    if (media.closest('.wx-float-shot')) return;
    // Decorative duplicates stay out; Home's muted cover videos are aria-hidden themselves and still count.
    if ((casePage ? media : media.parentElement).closest('[aria-hidden="true"]')) return;
    const w = Number(media.getAttribute('width')) || media.getBoundingClientRect().width;
    const h = Number(media.getAttribute('height')) || media.getBoundingClientRect().height;
    if (w < 300 || h < 150) return;
    const frame = clipFrame(media);
    if (frame) mediaFrames.set(media, frame);
  });
  const framesIn = (el) => [...mediaFrames.keys()].filter((m) => el.contains(m));

  /* ---------- classify every block in main into exactly one unit ---------- */
  const units = [];
  const shown = (el) => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed' || cs.position === 'sticky') return null;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 ? r : null;
  };
  const blockish = (el) => !/^(inline|contents|none)$/.test(getComputedStyle(el).display) || el.tagName === 'IMG' || el.tagName === 'VIDEO';
  const icon = (el) => /^(svg|IMG|I)$/.test(el.tagName) && el.getBoundingClientRect().width <= 48 && el.getBoundingClientRect().height <= 48;
  const isLeaf = (el) => ![...el.children].some((c) => blockish(c) && c.tagName !== 'BR' && !icon(c));
  const hasHeading = (el) => el.querySelector('h1, h2, h3') !== null;

  // A row of two or more comparable blocks side by side (card grids, metric groups, figure pairs).
  function rowItems(el) {
    if (/^(P|H\d|DL|TABLE|PRE|BLOCKQUOTE)$/.test(el.tagName)) return null;
    const kids = [...el.children].filter((c) => !c.matches(SKIP) && shown(c));
    if (kids.length < 2) return null;
    const rects = kids.map((c) => c.getBoundingClientRect());
    const sameLine = rects.filter((r) => Math.abs(r.top - rects[0].top) < 24 || Math.abs(r.bottom - rects[0].bottom) < 24);
    if (sameLine.length < 2 || new Set(sameLine.map((r) => Math.round(r.left))).size < 2) return null;
    // Similar widths only: a wide image beside a narrow text column is a split layout, not a row of cards.
    const widths = rects.map((r) => r.width).filter((w) => w >= 72);
    if (Math.max(...widths) / Math.min(...widths) > 1.8) return null;
    if (rects.some((r) => r.width < 72 && r.height < 72) && rects.filter((r) => r.width >= 160).length < 2) return null;
    return kids;
  }

  function add(el, kind, extra = {}) {
    // Covers settle from 1.04; in-article screenshots only from 1.02 so their fine UI text never visibly resizes.
    if (kind === 'media' && el.closest(COVER)) kind = 'cover';
    // Cards whose artwork animates on its own (skill covers) only fade, together: the art carries the motion.
    if (kind === 'card' && el.querySelector('[data-skill-cover]')) kind = 'art';
    units.push({ el, kind, ...extra });
  }

  function unitFor(el, kind, row) {
    const media = framesIn(el);
    if (media.length) add(el, 'media', { media, row });
    else add(el, kind, { row });
  }

  const VISUAL = /^(IMG|PICTURE|VIDEO|CANVAS|svg)$/;
  const hasVisual = (el) => [el, ...el.querySelectorAll('img, video, canvas, svg')].some((v) => {
    if (!VISUAL.test(v.tagName)) return false;
    const b = v.getBoundingClientRect();
    return b.width > 120 && b.height > 80;
  });

  function walk(el) {
    if (el.matches(SKIP)) return;
    const r = shown(el);
    if (!r) return;

    const media = framesIn(el);
    // A frame (or a figure holding exactly one large image) is one media unit.
    if (media.length === 1 && (mediaFrames.get(media[0]) === el || el === media[0] ||
        (el.tagName === 'FIGURE' && !hasHeading(el)))) {
      add(el, 'media', { media });
      return;
    }

    const items = rowItems(el);
    if (items) {
      const row = el;
      for (const item of items) {
        // Galleries and tall columns inside a row are walked one level deeper.
        if (framesIn(item).length > 1 || (hasHeading(item) && item.getBoundingClientRect().height > vh * .9)) walk(item);
        else unitFor(item, 'card', row);
      }
      return;
    }

    if (!media.length) {
      if (VISUAL.test(el.tagName)) { add(el, 'card'); return; }
      const visual = hasVisual(el) || el.tagName === 'FIGURE';
      // Copy, and small blocks of copy without their own headings, move as one paragraph.
      // A short run of copy (eyebrow, heading, paragraphs, link) arrives as one block.
      const copy = r.height <= vh * .6 && [...el.children].every((c) => c.matches(TEXT) || isLeaf(c));
      if (!visual && (el.matches(TEXT) || isLeaf(el) || copy || (r.height <= vh * .6 && !hasHeading(el)))) { add(el, 'text'); return; }
      // Figures, diagrams and small visual composites move as one piece.
      if (visual && (isLeaf(el) || (r.height <= vh * .6 && !hasHeading(el)))) { add(el, 'card'); return; }
    }
    [...el.children].forEach(walk);
  }

  const roots = [main, document.querySelector('body > footer.site-footer')].filter(Boolean);
  roots.forEach((r) => [...r.children].forEach(walk));

  /* ---------- hide what is still below the fold; reveal on entry ---------- */
  // Home stories: the copy arrives with its cover (on phones it sits below the cover and would otherwise lag).
  document.querySelectorAll('.home :is(.story, .work-index)').forEach((story) => {
    const group = units.filter((u) => story.contains(u.el));
    group.forEach((u) => { u.group = group; });
  });

  const pending = new Set();
  const reveals = [...document.querySelectorAll('.reveal')];
  for (const u of units) {
    const r = u.el.getBoundingClientRect();
    const onScreen = (x) => x.el.getBoundingClientRect().top < vh;
    if (r.top < vh || u.group?.some(onScreen) || (hashTarget && (hashTarget.contains(u.el) || u.el.contains(hashTarget)))) continue;
    u.opacity = getComputedStyle(u.el).opacity;
    if (u.opacity === '0') continue;
    if (u.media) u.drift = u.media.filter((m) => [m, m.parentElement].some((x) => x && getComputedStyle(x).animationName.includes('m-parallax')));
    // Drifting video covers stay put: their parallax is motion enough, and fading a frame whose video is
    // about to start decoding costs a long frame. They are still observed, so their copy enters with them.
    u.still = u.kind === 'cover' && u.drift.length === u.media.length && u.media.every((m) => m.tagName === 'VIDEO');
    if (!u.still) u.el.classList.add('m-wait');
    // Stacked LUMOS research blocks on phones start a quarter screen early and their opacity lands fast,
    // so no block is pale when it scrolls in; the rise keeps its full length.
    u.quick = innerWidth <= 760 && u.el.matches('.lx-research > *');
    pending.add(u);
  }
  const isPending = (el) => [...pending].some((u) => u.el === el || u.el.contains(el) || el.contains(u.el));
  const syncReveal = () => reveals.forEach((el) => { if (!el.classList.contains('is-visible') && !isPending(el)) el.classList.add('is-visible'); });
  syncReveal();
  root.classList.add('m-on');
  if (!pending.size) return;

  const translateOf = (el) => {
    const t = getComputedStyle(el).translate;
    if (!t || t === 'none') return [0, 0];
    if (t.includes('%')) return null;
    const [x = 0, y = 0] = t.split(' ').map(parseFloat);
    return [x, y];
  };
  const scaleOf = (el) => {
    const s = getComputedStyle(el).scale;
    return !s || s === 'none' ? 1 : parseFloat(s) || 1;
  };

  // Read every style the entrance needs once, up front, so nothing forces style or layout mid-scroll.
  for (const u of pending) {
    if (u.media) {
      u.scales = u.media.map(scaleOf);
    } else {
      u.t = translateOf(u.el);
    }
  }

  function play(u, delay, duration = DUR[u.kind]) {
    const { el } = u;
    pending.delete(u);
    io.unobserve(el);
    el.classList.remove('m-wait');
    if (u.still) return;
    const timing = { duration, easing: EASE, delay, fill: 'backwards' };
    if (u.kind === 'media' || u.kind === 'cover') {
      // Media already drifting on a scroll timeline only fades in: one motion per image.
      el.animate([{ opacity: HIDDEN }, { opacity: u.opacity }], u.drift.length ? { ...timing, duration: DUR.drift } : timing);
      for (const [i, m] of u.media.entries()) {
        if (u.drift.includes(m)) continue;
        const s = u.scales[i];
        m.animate([{ scale: `${s * SCALE[u.kind]}` }, { scale: `${s}` }], timing);
      }
    } else if (u.kind === 'art') {
      el.animate([{ opacity: HIDDEN }, { opacity: u.opacity }], timing);
    } else {
      const { t } = u;
      const from = { opacity: HIDDEN };
      const to = { opacity: u.opacity };
      if (t) {
        from.translate = `${t[0]}px ${t[1] + RISE[u.kind]}px`;
        to.translate = `${t[0]}px ${t[1]}px`;
      }
      if (u.quick) {
        el.animate([{ opacity: from.opacity }, { opacity: to.opacity }], { ...timing, duration: Math.min(QUICK_FADE, duration) });
        if (t) el.animate([{ translate: from.translate }, { translate: to.translate }], timing);
      } else {
        el.animate([from, to], timing);
      }
    }
  }
  const showNow = (u) => {
    pending.delete(u);
    io.unobserve(u.el);
    u.el.classList.remove('m-wait');
  };

  // Peers of one card / metric row arriving together follow each other 70ms apart in reading order
  // (at most 280ms); everything else starts at once.
  function batch(list) {
    const rows = new Map();
    for (const u of list) {
      if (!u.row) { play(u, 0); continue; }
      if (!rows.has(u.row)) rows.set(u.row, []);
      rows.get(u.row).push(u);
    }
    for (const peers of rows.values()) {
      // Comparison images (any media in the row) arrive together; only card rows count off.
      if (peers.some((u) => u.kind !== 'card')) { peers.forEach((u) => play(u, 0)); continue; }
      const pos = (u) => u.rect || u.el.getBoundingClientRect();
      peers.sort((a, b) => Math.round(pos(a).top / 32) - Math.round(pos(b).top / 32) || pos(a).left - pos(b).left);
      peers.forEach((u, i) => play(u, Math.min(i, STAGGER_MAX) * STAGGER));
    }
    syncReveal();
  }

  const byEl = new Map([...pending].map((u) => [u.el, u]));
  const onEntries = (entries) => {
    const entering = [];
    for (const { target, isIntersecting, boundingClientRect } of entries) {
      const u = byEl.get(target);
      if (!u || !pending.has(u)) continue;
      u.rect = boundingClientRect;
      if (isIntersecting) entering.push(u);
      else if (boundingClientRect.bottom < 0) showNow(u); // jumped past it
    }
    for (const u of [...entering]) u.group?.forEach((g) => { if (pending.has(g) && !entering.includes(g)) entering.push(g); });
    if (entering.length) batch(entering);
  };
  // Trigger line at 96% of the viewport height (percentage root margins would resolve against width);
  // covers start the moment they enter. Phones start everything just below the edge (+24px).
  // Home video covers never fade, so they lead a quarter screen early: their copy is settled by the time
  // the video comes into view.
  let ioCopy, ioCover, ioLead;
  const io = { unobserve: (el) => { ioCopy?.unobserve(el); ioCover?.unobserve(el); ioLead?.unobserve(el); } };
  const observe = () => {
    ioCopy?.disconnect();
    ioCover?.disconnect();
    ioLead?.disconnect();
    const phone = innerWidth <= 760 ? token('--m-trigger-phone', 24) : null;
    const bottom = phone ?? -Math.round(innerHeight * (1 - TRIGGER));
    ioCopy = new IntersectionObserver(onEntries, { rootMargin: `0px 0px ${bottom}px 0px` });
    ioCover = new IntersectionObserver(onEntries, { rootMargin: `0px 0px ${phone ?? 0}px 0px` });
    ioLead = new IntersectionObserver(onEntries, { rootMargin: `0px 0px ${Math.round(innerHeight * LEAD)}px 0px` });
    pending.forEach((u) => (u.still || u.quick ? ioLead : u.kind === 'cover' ? ioCover : ioCopy).observe(u.el));
  };
  observe();
  let lastH = innerHeight;
  let lastW = innerWidth;
  addEventListener('resize', () => { if (pending.size && (Math.abs(innerHeight - lastH) > 40 || (innerWidth <= 760) !== (lastW <= 760))) { lastH = innerHeight; lastW = innerWidth; observe(); } }, { passive: true });

  // The last lines of a page may never cross the trigger line: reveal them once scrolling stops at the bottom.
  let settle = 0;
  const atEnd = () => {
    if (!pending.size || scrollY + innerHeight < root.scrollHeight - 4) return;
    batch([...pending].filter((u) => { u.rect = null; return u.el.getBoundingClientRect().top < innerHeight; }));
  };
  if ('onscrollend' in window) addEventListener('scrollend', atEnd);
  else addEventListener('scroll', () => { clearTimeout(settle); settle = setTimeout(atEnd, 150); }, { passive: true });

  const finish = () => {
    [...pending].forEach(showNow);
    syncReveal();
  };
  main.addEventListener('focusin', ({ target }) => {
    const u = [...pending].find((p) => p.el.contains(target));
    if (u) { showNow(u); syncReveal(); }
  });
  // After an in-page jump, whatever was skipped above the viewport simply stays visible.
  addEventListener('hashchange', () => requestAnimationFrame(() => {
    const target = hashSection();
    [...pending].filter((u) => u.el.getBoundingClientRect().bottom <= 0 || target?.contains(u.el)).forEach(showNow);
    syncReveal();
  }));
  addEventListener('beforeprint', finish);
  reduce.addEventListener('change', ({ matches }) => {
    if (!matches) return;
    finish();
    document.getAnimations().forEach((a) => { if (a.effect?.target && !(a instanceof CSSAnimation) && !(a instanceof CSSTransition)) a.finish(); });
  });
})();
