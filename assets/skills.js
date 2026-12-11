(() => {
  const reveal = document.querySelector('.skills-reveal');
  const hero = document.querySelector('.skills-hero');
  const stage = document.querySelector('.skills-stage');
  const band = document.querySelector('.skills-band');
  const playground = document.querySelector('.skills-playground');
  const landing = reveal.querySelector('#skills-playground');
  const surface = playground.querySelector('.skills-play-surface');
  const collection = reveal.querySelector('.skills-collection');
  const pile = document.querySelector('.skills-pile');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const revealLayout = matchMedia('(min-height: 620px)');
  const finePointer = matchMedia('(min-width: 741px) and (hover: hover) and (pointer: fine)');
  const nativeScroll = CSS.supports('animation-timeline: scroll(root block)') &&
    CSS.supports('animation-range: calc(610px * .43) 610px');
  const clamp = value => Math.max(0, Math.min(1, value));
  const TAU = Math.PI * 2;
  let stop = () => {};

  function oscillator(stiffness, damping) {
    const decay = damping / 2;
    const frequency = Math.sqrt(stiffness - decay ** 2);
    return {
      decay, frequency,
      rest: t => Math.exp(-decay * t) *
        (Math.cos(frequency * t) + decay / frequency * Math.sin(frequency * t)),
      momentum: t => Math.exp(-decay * t) * Math.sin(frequency * t) / frequency
    };
  }

  const settle = .9;
  const join = .9;
  function decalSpring(damping) {
    const stiffness = 210;
    const { rest, momentum } = oscillator(stiffness, damping);
    return {
      rest,
      exit: rest(settle),
      exitVelocity: -stiffness * momentum(settle)
    };
  }

  function bob(initial, amplitude, period, phase, { exit, exitVelocity }) {
    const omega = TAU / period;
    const offset = initial * exit - amplitude * Math.sin(phase);
    const slope = initial * exitVelocity - amplitude * omega * Math.cos(phase);
    const wave = t => amplitude * Math.sin(omega * t + phase);
    return {
      wave,
      joined(t) {
        // Match the spring's position and velocity, then ease into a repeatable cycle.
        const remaining = 1 - t / join;
        const weight = remaining ** 2 * (3 - 2 * remaining);
        return wave(t) + (offset + (slope + 5 * offset) * t) * Math.exp(-5 * t) * weight;
      }
    };
  }

  function heroMotion(timing) {
    const light = decalSpring(14);
    const medium = decalSpring(16);
    const heavy = decalSpring(19);
    const settings = [
      // Distance, rotation, depth, float amplitude, period, phase, delay, spring.
      [250, -13, .45, 3, 8.4, .2, 0, medium],
      [210, 12, .5, 3, 7.7, 1.2, .06, heavy],
      [160, 14, 1, 4, 6.3, 2.4, .125, medium],
      [270, -10, .6, 3, 6.9, 3.3, .105, medium],
      [220, -12, .8, 4, 5.4, 4.5, .176, light],
      [145, -15, .9, 2, 5.9, 3.1, .243, light],
      [155, 10, 1, 3, 6.5, 3, .255, medium],
      [180, 11, .9, 3, 6.0, 5.2, .29, light]
    ];
    const decals = Array.from(band.querySelectorAll('[data-drop]'), (node, i) => {
      const [distance, turn, depth, height, period, phase, delay, spring] = settings[i];
      const angle = parseFloat(getComputedStyle(node).getPropertyValue('--angle'));
      const drift = bob(-distance, height, period, phase, spring);
      const spin = bob(turn, 2, period, phase + 1.3, spring);
      const transform = (y, rotation) => `translateY(${y.toFixed(3)}px) rotate(${(angle + rotation).toFixed(3)}deg)`;
      const intro = settle + join;
      const drop = node.animate(Array.from({ length: 109 }, (_, step) => {
        const t = intro * step / 108;
        const progress = t < settle ? spring.rest(t) : 0;
        return {
          transform: t < settle ? transform(-distance * progress, turn * progress) :
            transform(drift.joined(t - settle), spin.joined(t - settle)),
          opacity: clamp(t / .085)
        };
      }), { duration: intro * 1000, delay: delay * 1000, fill: 'backwards' });
      const float = node.animate(Array.from({ length: 33 }, (_, step) => {
        const t = join + period * step / 32;
        return { transform: transform(drift.wave(t), spin.wave(t)) };
      }), { duration: period * 1000, delay: (delay + intro) * 1000, iterations: Infinity });
      return { node, depth, drop, float };
    });
    const animations = decals.flatMap(({ drop, float }) => [drop, float]);
    let targetX = 0, targetY = 0, x = 0, y = 0;
    let frame = 0, last = 0, bounds, revealEnd = Infinity;
    let visible = false, active = false;
    let scrollOffset = 0, paintedScroll;

    function measure() {
      bounds = band.getBoundingClientRect();
      if (timing) revealEnd = pinDistance() * timing.end;
      scroll();
    }

    function schedule() {
      if (active && !frame) frame = requestAnimationFrame(parallax);
    }
    function parallax(now) {
      frame = 0;
      const mix = 1 - Math.exp(-Math.min(now - (last || now - 16), 50) / 105);
      const approach = (value, target) => Math.abs(value - target) < .04 ? target : value + (target - value) * mix;
      const nextX = approach(x, targetX), nextY = approach(y, targetY);
      if (nextX !== x || nextY !== y || paintedScroll !== scrollOffset) {
        x = nextX; y = nextY; paintedScroll = scrollOffset;
        for (const { node, depth } of decals) {
          node.style.translate = `${(x * depth).toFixed(2)}px ${((y + scrollOffset) * depth).toFixed(2)}px`;
        }
      }
      last = x === targetX && y === targetY ? 0 : now;
      if (last) schedule();
    }
    function move(event) {
      if (!active || !finePointer.matches || event.pointerType !== 'mouse') return;
      const dx = (clamp((event.clientX - bounds.left) / bounds.width) - .5) * 18;
      const dy = (clamp((event.clientY - bounds.top) / bounds.height) - .5) * 11;
      const limit = Math.min(1, 9 / (Math.hypot(dx, dy) || 1));
      targetX = dx * limit;
      targetY = dy * limit;
      schedule();
    }
    function reset() {
      targetX = targetY = 0;
      schedule();
    }
    function scroll() {
      const pageY = scrollY;
      scrollOffset = Math.max(-26, Math.min(0, pageY * -.16));
      const next = visible && pageY < revealEnd;
      if (next !== active) {
        active = next;
        band.toggleAttribute('data-art-active', active);
        for (const animation of animations) {
          if (active && animation.playState === 'paused') animation.play();
          if (!active && animation.playState === 'running') animation.pause();
        }
        if (!active) {
          cancelAnimationFrame(frame);
          frame = last = x = y = targetX = targetY = 0;
          paintedScroll = undefined;
        }
      }
      if (paintedScroll !== scrollOffset) schedule();
    }

    function primeDrop() {
      animations.forEach(animation => {
        animation.currentTime = 0;
        if (active) animation.play();
        else animation.pause();
      });
      measure();
      reset();
    }
    function replayDrop(event) {
      if (event.persisted) primeDrop();
    }

    primeDrop();
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      scroll();
    });
    observer.observe(band);
    band.addEventListener('pointerenter', measure);
    band.addEventListener('pointermove', move);
    band.addEventListener('pointerleave', reset);
    addEventListener('resize', measure);
    addEventListener('scroll', scroll, { passive: true });
    addEventListener('pageshow', replayDrop);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      band.removeEventListener('pointerenter', measure);
      band.removeEventListener('pointermove', move);
      band.removeEventListener('pointerleave', reset);
      removeEventListener('resize', measure);
      removeEventListener('scroll', scroll);
      removeEventListener('pageshow', replayDrop);
      delete band.dataset.artActive;
      animations.forEach(animation => animation.cancel());
      decals.forEach(({ node }) => node.style.removeProperty('translate'));
    };
  }

  function bezier(x1, y1, x2, y2) {
    const at = (t, a, b) => 3 * (1 - t) * t * ((1 - t) * a + t * b) + t ** 3;
    return progress => {
      if (progress === 0 || progress === 1) return progress;
      let lo = 0, hi = 1;
      for (let i = 0; i < 13; i++) {
        const t = (lo + hi) / 2;
        if (at(t, x1, x2) < progress) lo = t;
        else hi = t;
      }
      return at((lo + hi) / 2, y1, y2);
    };
  }

  function pinDistance() {
    return landing.getBoundingClientRect().top + scrollY;
  }

  collection.addEventListener('focusin', ({ target }) => {
    if (!reveal.hasAttribute('data-scroll-reveal')) return;
    const end = pinDistance();
    if (scrollY < end) scrollTo({ top: end, behavior: 'instant' });
    const { top, bottom } = target.getBoundingClientRect();
    if (top < 80 || bottom > innerHeight - 16) {
      target.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  });

  function trackPortalOrigin() {
    const folder = stage.querySelector('.skills-folder-rig');
    const layoutTop = node => {
      let top = 0;
      for (; node; node = node.offsetParent) top += node.offsetTop;
      return top;
    };
    function measure() {
      const folderY = layoutTop(folder) - layoutTop(hero) + folder.offsetHeight * .62;
      reveal.style.setProperty('--portal-origin-y', `${folderY}px`);
    }
    const observer = new ResizeObserver(measure);
    [stage, folder, surface].forEach(node => observer.observe(node));
    measure();
    return () => {
      observer.disconnect();
      reveal.style.removeProperty('--portal-origin-y');
    };
  }

  function revealTiming() {
    const css = getComputedStyle(reveal);
    const value = property => parseFloat(css.getPropertyValue(property));
    const ease = property => bezier(...css.getPropertyValue(property).split(',').map(Number));
    const hold = value('--skills-hold-screens') / value('--skills-pin-screens');
    return {
      hold,
      holdStart: value('--folder-finish'),
      start: value('--folder-finish') + hold,
      end: value('--portal-end') + hold,
      collectionStart: value('--collection-fade-start') + hold,
      collectionEnd: value('--collection-fade-end') + hold,
      folderStart: value('--folder-start'),
      folderEnd: value('--folder-finish'),
      heroStart: value('--hero-recede-start') + hold,
      roundEnd: value('--portal-round-end'),
      roundScale: value('--portal-round-scale'),
      radius: value('--portal-radius'),
      easeOpen: ease('--portal-ease-open'),
      easeFlat: ease('--portal-ease-flat'),
      scale: value('--portal-scale'),
      heroScale: value('--hero-recede-scale'),
      heroOpacity: value('--hero-recede-opacity')
    };
  }

  function fallbackReveal(timing) {
    const easeFolder = bezier(.28, .12, .32, 1);
    const easeHero = bezier(0, 0, .58, 1);
    const flap = stage.querySelector('.skills-flap');
    const shade = stage.querySelector('.skills-flap-shade');
    const files = Array.from(stage.querySelectorAll('.skills-file'), node => {
      const css = getComputedStyle(node);
      const value = property => parseFloat(css.getPropertyValue(property));
      return {
        node, start: value('--folder-start'), finish: value('--folder-finish'),
        y: value('--file-lift'), angle: value('--file-angle')
      };
    });
    function track(start, finish, paint) {
      let previous;
      return progress => {
        const fraction = clamp((progress - start) / (finish - start));
        if (fraction === previous) return;
        previous = fraction;
        paint(fraction);
      };
    }
    const tracks = [
      track(timing.folderStart, timing.folderEnd, fraction => {
        const hinge = easeFolder(fraction);
        flap.style.transform = `rotateX(${-44 * hinge}deg)`;
        shade.style.opacity = .43 * hinge;
      }),
      ...files.map(file => track(file.start, file.finish, fraction => {
        const p = easeFolder(fraction);
        file.node.style.transform = `translateY(${file.y * p}px) rotate(${file.angle * p}deg)`;
      })),
      track(timing.start, timing.end, portal => {
        const opening = portal <= timing.roundEnd;
        const flatten = opening ? 0 : timing.easeFlat((portal - timing.roundEnd) / (1 - timing.roundEnd));
        const expand = opening ? timing.roundScale * timing.easeOpen(portal / timing.roundEnd) :
          timing.roundScale + (1 - timing.roundScale) * flatten;
        const gap = (1 - timing.scale) * (1 - expand);
        surface.style.transform = `scale(${1 - gap})`;
        playground.style.clipPath = `inset(calc(${gap} * var(--portal-origin-y)) ${gap * 50}% ` +
          `calc(${gap} * (100% - var(--portal-origin-y))) round ${timing.radius * (1 - flatten)}px)`;
      }),
      progress => {
        const visibility = progress >= timing.holdStart ? 'visible' : 'hidden';
        if (playground.style.visibility !== visibility) playground.style.visibility = visibility;
      },
      track(timing.collectionStart, timing.collectionEnd, fraction => {
        collection.style.opacity = fraction;
        collection.style.pointerEvents = fraction > .5 ? 'auto' : 'none';
        collection.style.setProperty('--cards-hit', fraction > .5 ? 'auto' : 'none');
      }),
      track(timing.heroStart, timing.end, fraction => {
        const recede = easeHero(fraction);
        hero.style.transform = `scale(${1 + (timing.heroScale - 1) * recede})`;
        hero.style.opacity = 1 + (timing.heroOpacity - 1) * recede;
        hero.style.visibility = fraction < 1 ? 'visible' : 'hidden';
      })
    ];
    let frame = 0, distance;
    function draw() {
      frame = 0;
      const progress = scrollY / distance;
      for (const update of tracks) update(progress);
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(draw); }
    function measure() {
      distance = pinDistance() / (1 + timing.hold);
      schedule();
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) addEventListener('scroll', schedule, { passive: true });
      else removeEventListener('scroll', schedule);
      schedule();
    });
    observer.observe(reveal);
    addEventListener('resize', measure);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      removeEventListener('resize', measure);
      removeEventListener('scroll', schedule);
      [hero, surface, playground, collection, flap, shade, ...files.map(file => file.node)].forEach(node => node.removeAttribute('style'));
    };
  }

  function playgroundMotion(timing) {
    const shapes = [...playground.querySelectorAll('[data-pop]')];
    const drags = shapes.map(shape => springDrag(shape, () => true));
    let animations = [];
    let observer;
    let popAt;
    function pop() {
      observer?.disconnect();
      removeEventListener('resize', observe);
      removeEventListener('scroll', checkProgress);
      const visibleShapes = shapes.filter(shape => shape.getClientRects().length).map(shape => ({
        shape,
        angle: getComputedStyle(shape).getPropertyValue('--angle').trim() || '0deg'
      }));
      animations = visibleShapes.map(({ shape, angle }, index) =>
        shape.animate([
          { transform: `translateY(24px) rotate(calc(${angle} - 10deg)) scale(.76)`, opacity: .38, easing: 'cubic-bezier(.18,.77,.27,1)' },
          { offset: .63, transform: `translateY(-5px) rotate(calc(${angle} + 4deg)) scale(1.055)`, opacity: 1, easing: 'ease-in-out' },
          { offset: .83, transform: `translateY(2px) rotate(calc(${angle} - 1deg)) scale(.985)`, opacity: 1 },
          { transform: `translateY(0) rotate(${angle}) scale(1)`, opacity: 1 }
        ], { duration: 590, delay: index * 62, fill: 'backwards' }));
      animations.at(-1).onfinish = () => { playground.dataset.artReady = ''; };
    }
    function checkProgress() {
      if (scrollY >= popAt) pop();
    }
    function observe() {
      if (timing) {
        // Let the stickers enter while the compact page is holding still.
        popAt = pinDistance() * timing.holdStart / (1 + timing.hold);
        checkProgress();
        return;
      }
      observer?.disconnect();
      const threshold = .18;
      observer = new IntersectionObserver(([entry]) => {
        if (entry.intersectionRatio >= threshold) pop();
      }, { threshold });
      observer.observe(surface);
    }
    addEventListener('resize', observe);
    if (timing) addEventListener('scroll', checkProgress, { passive: true });
    observe();
    return () => {
      observer?.disconnect();
      removeEventListener('resize', observe);
      removeEventListener('scroll', checkProgress);
      animations.forEach(animation => animation.cancel());
      drags.forEach(disconnect => disconnect());
      delete playground.dataset.artReady;
    };
  }

  function footerPills() {
    if (!pile || !window.Matter) return;
    const { Engine, Bodies, Body, Composite, Constraint, Sleeping } = window.Matter;
    const pills = [...pile.children];
    const step = 1000 / 60;
    const topClip = 320; // matches .skills-pile[data-physics] clip-path inset(-320px …)
    const dropThreshold = .65;
    const edge = 9;
    const floor = 7;
    const clampBetween = (value, min, max) => Math.max(min, Math.min(max, value));
    const drops = [
      [.12, 0, -.08], [.36, 0, .1], [.08, 2, -.12], [.44, 1, -.24], [.79, 1, .32],
      [.81, 2, -.34], [.61, 0, .15], [.50, 2, -.21], [.27, 1, .22], [.17, 2, -.26],
      [.91, 0, .06], [.59, 2, .17], [.96, 1, 0], [.28, 0, 0], [.05, 1, 0]
    ];
    const narrowDrops = {
      0: [.15, 1, -.14],
      1: [.81, 0, .09],
      3: [.46, 1, .23],
      4: [.28, 0, -.08],
      7: [.28, 2, .17],
      8: [.72, 1, -.22],
      9: [.63, 2, -.20],
      12: [.93, 1, 0],
      14: [.89, 2, 0]
    };
    let engine, ceiling, bodies = [], width, height, drag, settledOnce = false;
    let inView = false, visibleEnough = false, entered = false;
    let frame = 0, lastTime = 0, lag = 0, quietSince = null;

    function paint(alpha = 1) {
      // Blend the last two physics states so every display frame moves, whatever the refresh rate.
      for (const piece of bodies) {
        const { element, body, w, h } = piece;
        const p = piece.prev || { x: body.position.x, y: body.position.y, a: body.angle };
        const x = p.x + (body.position.x - p.x) * alpha - w / 2;
        const y = p.y + (body.position.y - p.y) * alpha - h / 2;
        const a = p.a + (body.angle - p.a) * alpha;
        element.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${a.toFixed(4)}rad)`;
        // Fade pills in over the band just under the top clip line so nothing slices through a hard edge.
        const fade = clampBetween((body.bounds.min.y + topClip) / 48, 0, 1);
        if (fade !== piece.fade) { element.style.opacity = fade === 1 ? '' : fade.toFixed(3); piece.fade = fade; }
      }
    }

    function makeBody(x, y, w, h, options) {
      if (w <= h) return Bodies.circle(x, y, h / 2, options, 24);
      // Fit the collision hull to the capsule rather than its invisible corners.
      const vertices = [];
      const r = h / 2, half = (w - h) / 2;
      for (let side = 0; side < 2; side++) {
        for (let i = 0; i <= 12; i++) {
          const theta = (side - .5 + i / 12) * Math.PI;
          vertices.push({ x: (side ? -half : half) + r * Math.cos(theta), y: r * Math.sin(theta) });
        }
      }
      return Bodies.fromVertices(x, y, vertices, options);
    }

    function pause() {
      cancelAnimationFrame(frame);
      frame = lastTime = lag = 0;
      quietSince = null;
      delete pile.dataset.moving;
    }

    function wake() {
      if (!engine || frame || !inView || document.hidden || reduced.matches) return;
      pile.dataset.moving = '';
      frame = requestAnimationFrame(tick);
    }

    function tick(now) {
      frame = 0;
      lag += lastTime ? Math.min(now - lastTime, step * 3) : step;
      lastTime = now;
      while (lag >= step) {
        for (const piece of bodies) piece.prev = { x: piece.body.position.x, y: piece.body.position.y, a: piece.body.angle };
        if (drag?.target) {
          // Ease the anchor toward the pointer with capped acceleration, so sharp reversals curve instead of snapping.
          const anchor = drag.joint.pointA, av = drag.av || (drag.av = { x: 0, y: 0 });
          const limit = 1.2;
          for (const k of ['x', 'y']) {
            const want = (drag.target[k] - anchor[k]) * .45;
            av[k] += clampBetween(want - av[k], -limit, limit);
            anchor[k] += av[k];
          }
        }
        Engine.update(engine, step);
        keepInside();
        lag -= step;
      }
      paint(lag / step);
      if (drag || !bodies.every(({ body }) => body.speed < .15 && body.angularSpeed < .01)) {
        quietSince = null;
      } else {
        quietSince ??= now;
        if (now - quietSince >= 400) {
          bodies.forEach(({ body }) => Sleeping.set(body, true));
          settledOnce = true;
        }
      }
      if (!drag && bodies.every(({ body }) => body.isSleeping)) {
        pause();
        return;
      }
      wake();
    }

    function keepInside() {
      // A quick throw can briefly push a rounded pill through a wall.
      let fullyInside = true;
      for (const { body, w, h } of bodies) {
        const half = Math.max(0, (w - h) / 2);
        const rx = h / 2 + half * Math.abs(Math.cos(body.angle));
        const ry = h / 2 + half * Math.abs(Math.sin(body.angle));
        const x = clampBetween(body.position.x, rx + 2, width - rx - 2);
        const lid = ceiling ? ry + 2 : (settledOnce ? ry - 220 : -Infinity);
        // Soft zone: brake upward motion progressively in the last 120px before the lid.
        if (!ceiling && settledOnce && body.velocity.y < 0 && body !== drag?.piece.body) {
          const depth = clampBetween((lid + 120 - body.position.y) / 120, 0, 1);
          if (depth > 0) Body.setVelocity(body, { x: body.velocity.x, y: body.velocity.y * (1 - .45 * depth) });
        }
        const y = clampBetween(body.position.y, lid, height - ry - 2);
        if (y === lid && body.position.y < lid && body.velocity.y < 0) Body.setVelocity(body, { x: body.velocity.x, y: 0 });
        fullyInside &&= y - ry >= 5;
        if (x !== body.position.x || y !== body.position.y) Body.setPosition(body, { x, y });
      }
      // Close the top only once the incoming pills have all cleared it.
      if (fullyInside && !ceiling && !drag) {
        settledOnce = true;
        ceiling = Bodies.rectangle(width / 2, -75, width + 320, 160, { isStatic: true });
        Composite.add(engine.world, ceiling);
      }
    }

    function rebuild() {
      const w = pile.clientWidth, h = pile.clientHeight;
      if (!entered || !inView || document.hidden || reduced.matches || !w || !h ||
          (engine && w === width && h === height)) return;
      finishDrag();
      pause();
      const oldWidth = width, oldHeight = height;
      const previous = new Map(bodies.map(({ element, body }) => [element, body]));
      width = w;
      height = h;
      ceiling = null;
      engine = Engine.create({ enableSleeping: true, positionIterations: 8, velocityIterations: 6 });
      engine.gravity.y = 1.28;
      const wall = { isStatic: true, friction: .75 };
      Composite.add(engine.world, [
        Bodies.rectangle(edge - 80, h / 2 - 180, 160, h + 520, wall),
        Bodies.rectangle(w + 80 - edge, h / 2 - 180, 160, h + 520, wall),
        Bodies.rectangle(w / 2, h + 80 - floor, w + 320, 160, wall)
      ]);
      const spawned = [];
      bodies = pills.flatMap((element, index) => {
        const style = getComputedStyle(element);
        if (style.display === 'none') return [];
        const pw = parseFloat(style.width), ph = parseFloat(style.height);
        const narrow = w <= 740;
        const [fraction, layer, angle] = (narrow && narrowDrops[index]) || drops[index];
        const prior = previous.get(element);
        const x = clampBetween(prior ? prior.position.x / oldWidth * w : fraction * w,
          pw / 2 + edge, w - pw / 2 - edge);
        let y = prior ? h + (prior.position.y - oldHeight) : -ph / 2 - 14 - layer * (narrow ? 56 : 70);
        if (!prior) {
          // Stack fresh spawns so no two start overlapping; overlap makes the solver pop them upward.
          // Use the rotated extents, and repeat until this pill clears every earlier one.
          const ex = pw / 2 * Math.abs(Math.cos(angle)) + ph / 2 * Math.abs(Math.sin(angle));
          const ey = pw / 2 * Math.abs(Math.sin(angle)) + ph / 2 * Math.abs(Math.cos(angle));
          for (let moved = true, guard = 0; moved && guard < 20; guard++) {
            moved = false;
            for (const other of spawned) {
              if (Math.abs(other.x - x) < other.ex + ex + 6 && Math.abs(other.y - y) < other.ey + ey + 6) {
                y = other.y - other.ey - ey - 10;
                moved = true;
              }
            }
          }
          spawned.push({ x, y, ex, ey });
        }
        const body = makeBody(x, y, pw, ph, {
          restitution: .14, friction: .56, frictionStatic: .8, frictionAir: .035, sleepThreshold: 20
        });
        Body.setAngle(body, prior?.angle ?? angle);
        Composite.add(engine.world, body);
        return [{ element, body, w: pw, h: ph, prev: { x: body.position.x, y: body.position.y, a: body.angle } }];
      });
      keepInside();
      paint();
      wake();
    }

    function point(event) {
      const box = pile.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    }

    function beginDrag(event) {
      if (drag || event.button !== 0 || reduced.matches) return;
      const piece = bodies.find(({ element }) => element === event.target.closest('.skills-pill'));
      if (!piece) return;
      const { body, element } = piece;
      const at = point(event);
      const joint = Constraint.create({
        pointA: at, bodyB: body, pointB: { x: at.x - body.position.x, y: at.y - body.position.y },
        length: .01, stiffness: .32, damping: .2
      });
      drag = { piece, joint, id: event.pointerId, at, stamp: event.timeStamp, vx: 0, vy: 0 };
      // Let a grabbed pill rise above the pile; the lid returns once everything has fallen back in.
      if (ceiling) { Composite.remove(engine.world, ceiling); ceiling = null; }
      quietSince = null;
      pile.setPointerCapture(event.pointerId);
      element.dataset.grabbed = '';
      settledOnce = true;
      Sleeping.set(body, false);
      Composite.add(engine.world, joint);
      event.preventDefault();
      wake();
    }

    function moveDrag(event) {
      if (drag?.id !== event.pointerId) return;
      const next = point(event);
      next.x = clampBetween(next.x, 2, width - 2);
      next.y = clampBetween(next.y, -80, height - 2);
      const elapsed = Math.max(8, event.timeStamp - drag.stamp) / step;
      drag.vx = .35 * drag.vx + .65 * (next.x - drag.at.x) / elapsed;
      drag.vy = .35 * drag.vy + .65 * (next.y - drag.at.y) / elapsed;
      // The joint anchor eases toward this target every physics step (see tick), smoothing uneven pointer events.
      drag.at = drag.target = next;
      drag.stamp = event.timeStamp;
    }

    function finishDrag(event) {
      if (!drag || (event && drag.id !== event.pointerId)) return;
      const { piece, joint, id, stamp, vx, vy } = drag;
      drag = null;
      if (pile.hasPointerCapture(id)) pile.releasePointerCapture(id);
      delete piece.element.dataset.grabbed;
      Composite.remove(engine.world, joint);
      piece.body.constraintImpulse.x = piece.body.constraintImpulse.y = piece.body.constraintImpulse.angle = 0;
      let ux = piece.body.velocity.x, uy = piece.body.velocity.y;
      if (event?.type === 'pointerup' && event.timeStamp - stamp < 85) {
        const speed = Math.hypot(vx, vy);
        const scale = speed > 22 ? 22 / speed : 1;
        ux = vx * scale; uy = vy * scale;
      }
      // Cap the upward launch so the pill eases to a stop below the -220px lid instead of hitting it.
      const g = engine.gravity.y * engine.gravity.scale * step * step;
      const room = Math.max(0, piece.body.position.y - piece.h / 2 + 200);
      const vmax = Math.sqrt(2 * g * room);
      if (uy < -vmax) uy = -vmax;
      Body.setVelocity(piece.body, { x: ux, y: uy });
      wake();
    }

    function visibility() {
      if (!inView || document.hidden || reduced.matches) {
        finishDrag();
        pause();
      } else {
        rebuild();
        wake();
      }
    }

    function motionChanged() {
      if (reduced.matches) {
        visibility();
        delete pile.dataset.physics;
        bodies.forEach(({ element }) => element.style.removeProperty('transform'));
        engine = null;
        bodies = [];
      } else {
        entered ||= visibleEnough;
        pile.dataset.physics = '';
        visibility();
      }
    }

    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      visibleEnough = entry.intersectionRatio >= dropThreshold;
      if (!reduced.matches) entered ||= visibleEnough;
      visibility();
    }, { threshold: [0, dropThreshold] }).observe(pile);
    new ResizeObserver(rebuild).observe(pile);
    reduced.addEventListener('change', motionChanged);
    document.addEventListener('visibilitychange', visibility);
    pile.addEventListener('pointerdown', beginDrag);
    pile.addEventListener('pointermove', moveDrag);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => pile.addEventListener(type, finishDrag));
    motionChanged();
  }

  function springDrag(art, canDrag) {
    const drawing = art.querySelector('svg');
    const recoilMotion = oscillator(230, 24);
    let pointer, originX, originY, time, x = 0, y = 0, vx = 0, vy = 0, frame = 0;
    const limit = (n, max) => Math.max(-max, Math.min(max, n));
    const softLimit = (n, max) => Math.sign(n) *
      (Math.min(Math.abs(n), max) + Math.min(12, Math.max(0, Math.abs(n) - max) * .2));
    function paint() { drawing.style.transform = `translate(${x}px, ${y}px) rotate(${x * .14}deg)`; }
    function begin(event) {
      if (!canDrag(event) || event.button !== 0 || pointer !== undefined) return;
      cancelAnimationFrame(frame);
      originX = event.clientX - x;
      originY = event.clientY - y;
      time = event.timeStamp;
      vx = vy = 0;
      pointer = event.pointerId;
      art.dataset.dragging = '';
      art.setPointerCapture(pointer);
      event.preventDefault();
    }
    function move(event) {
      if (event.pointerId !== pointer) return;
      const nextX = softLimit(event.clientX - originX, 68);
      const nextY = softLimit(event.clientY - originY, 44);
      const dt = Math.max(8, event.timeStamp - time) / 1000;
      vx = limit((vx + (nextX - x) / dt) * .5, 440);
      vy = limit((vy + (nextY - y) / dt) * .5, 440);
      x = nextX; y = nextY; time = event.timeStamp;
      paint();
    }
    function release(event) {
      if (event.pointerId !== pointer) return;
      pointer = undefined;
      delete art.dataset.dragging;
      const initialX = x, initialY = y;
      const coast = event.type === 'pointerup' && event.timeStamp - time < 80;
      const initialVX = coast ? vx : 0, initialVY = coast ? vy : 0;
      const start = performance.now();
      function recoil(now) {
        const t = Math.max(0, (now - start) / 1000);
        if (t >= .8) {
          x = y = frame = 0;
          drawing.removeAttribute('style');
          return;
        }
        const p = recoilMotion.rest(t);
        const impulse = recoilMotion.momentum(t);
        x = initialX * p + initialVX * impulse;
        y = initialY * p + initialVY * impulse;
        paint();
        frame = requestAnimationFrame(recoil);
      }
      frame = requestAnimationFrame(recoil);
    }
    const listeners = { pointerdown: begin, pointermove: move, pointerup: release, pointercancel: release, lostpointercapture: release };
    Object.entries(listeners).forEach(([name, handler]) => art.addEventListener(name, handler));
    return () => {
      Object.entries(listeners).forEach(([name, handler]) => art.removeEventListener(name, handler));
      if (pointer !== undefined && art.hasPointerCapture(pointer)) art.releasePointerCapture(pointer);
      cancelAnimationFrame(frame);
      delete art.dataset.dragging;
      drawing.removeAttribute('style');
    };
  }

  function setup() {
    stop();
    stop = () => {};
    if (reduced.matches) return;
    if (revealLayout.matches) reveal.dataset.scrollReveal = nativeScroll ? 'native' : 'fallback';
    const timing = revealLayout.matches ? revealTiming() : null;
    const cleanup = [heroMotion(timing), playgroundMotion(timing)];
    if (timing) {
      cleanup.push(trackPortalOrigin());
      if (!nativeScroll) cleanup.push(fallbackReveal(timing));
    }
    stop = () => {
      delete reveal.dataset.scrollReveal;
      cleanup.forEach(disconnect => disconnect());
    };
  }

  reduced.addEventListener('change', setup);
  revealLayout.addEventListener('change', setup);
  matchMedia('(max-width: 740px)').addEventListener('change', setup);
  setup();
  footerPills();
})();
