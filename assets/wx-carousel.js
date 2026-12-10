(() => {
  const carousel = document.querySelector('.wx-carousel');
  if (!carousel) return;

  const viewport = carousel.querySelector('.wx-carousel-viewport');
  const track = carousel.querySelector('.wx-carousel-track');
  const counter = carousel.querySelector('.wx-carousel-counter');
  const slides = [...track.children];
  const count = slides.length;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (count < 3) return;

  let index = 0;
  let slot = 2;
  let busy = false;
  let queued = 0;
  let timer;
  let drag;

  function clone(slide) {
    const copy = slide.cloneNode(true);
    copy.inert = true;
    copy.setAttribute('aria-hidden', 'true');
    return copy;
  }

  // Two copies at each edge keep both peeks populated as the track wraps.
  track.prepend(...slides.slice(-2).map(clone));
  track.append(...slides.slice(0, 2).map(clone));

  function position() {
    track.style.setProperty('--wx-carousel-slot', slot);
  }

  function update() {
    slides.forEach((slide, i) => {
      slide.inert = i !== index;
      slide.setAttribute('aria-hidden', String(i !== index));
    });
    const value = `${String(index + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;
    if (counter.textContent !== value) counter.textContent = value;
  }

  function advanceQueue() {
    busy = false;
    const next = queued;
    queued = 0;
    if (next) move(next);
  }

  function finish() {
    if (!carousel.hasAttribute('data-moving')) return;
    clearTimeout(timer);
    carousel.removeAttribute('data-moving');
    if (slot !== index + 2) {
      slot = index + 2;
      position();
      if (!reduced.matches) {
        requestAnimationFrame(() => requestAnimationFrame(advanceQueue));
        return;
      }
    }
    advanceQueue();
  }

  function move(direction) {
    if (drag) return;
    if (busy) {
      if (direction) queued = direction;
      return;
    }
    if (direction) {
      index = (index + direction + count) % count;
      slot += direction;
      update();
    }
    if (!reduced.matches) {
      busy = true;
      carousel.setAttribute('data-moving', '');
      timer = setTimeout(finish, 700);
    } else {
      slot = index + 2;
    }
    position();
    track.style.removeProperty('--wx-carousel-drag');
  }

  position();
  update();
  carousel.tabIndex = 0;
  carousel.setAttribute('data-ready', '');

  carousel.querySelector('.wx-carousel-prev').addEventListener('click', () => move(-1));
  carousel.querySelector('.wx-carousel-next').addEventListener('click', () => move(1));
  carousel.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  });
  track.addEventListener('transitionend', event => {
    if (event.target === track && event.propertyName === 'transform') finish();
  });
  reduced.addEventListener('change', finish);

  viewport.addEventListener('pointerdown', event => {
    if (busy || drag || !event.isPrimary || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, horizontal: false };
  });
  viewport.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.horizontal) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      if (Math.abs(dx) <= Math.abs(dy)) {
        drag = null;
        return;
      }
      drag.horizontal = true;
      viewport.setPointerCapture(event.pointerId);
      carousel.setAttribute('data-dragging', '');
    }
    drag.dx = dx;
    track.style.setProperty('--wx-carousel-drag', `${dx}px`);
  });

  function endDrag(event) {
    if (drag?.id !== event.pointerId) return;
    // Taking over touch's implicit capture releases the original child target.
    if (event.type === 'lostpointercapture' && event.target !== viewport) return;
    const { dx, horizontal } = drag;
    drag = null;
    if (!horizontal) return;
    carousel.removeAttribute('data-dragging');
    const direction = event.type === 'pointerup' && Math.abs(dx) > 40 ? -Math.sign(dx) : 0;
    move(direction);
  }

  viewport.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse' && drag?.id === event.pointerId && !drag.horizontal) drag = null;
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    viewport.addEventListener(type, endDrag);
  }
})();
