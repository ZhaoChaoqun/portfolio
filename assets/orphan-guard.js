// Orphan guard for body paragraphs: when the rendered last line would hold a single
// character, the final two characters (and trailing punctuation) stay together.
// Re-measured whenever the viewport width changes.
(() => {
  const PUNCT = /[\s，。、；：！？”’）」』》,.;:!?)\]]/;
  const CJK = /[\u3400-\u9fff]/;
  const paras = [...document.querySelectorAll('main p')].filter((p) =>
    !p.closest('svg, nav, button, .wx-lo-key') && CJK.test(p.textContent) && p.textContent.trim().length >= 16);
  if (!paras.length) return;
  const range = document.createRange();

  const chars = (p) => {
    const out = [];
    const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      for (let i = 0; i < node.length; i++) {
        range.setStart(node, i); range.setEnd(node, i + 1);
        const r = range.getBoundingClientRect();
        if (r.width) out.push({ node, i, ch: node.data[i], r });
      }
    }
    return out;
  };
  const lines = (list) => {
    const L = [];
    for (const c of list) {
      const l = L[L.length - 1];
      if (l && Math.abs(l.top - c.r.top) < c.r.height / 2) l.items.push(c);
      else L.push({ top: c.r.top, items: [c] });
    }
    return L;
  };
  const reset = (p) => {
    p.querySelectorAll('span.og').forEach((s) => s.replaceWith(...s.childNodes));
    p.normalize();
  };

  const orphan = (p) => {
    const L = lines(chars(p));
    if (L.length < 2) return;
    const last = L[L.length - 1].items;
    if (last.filter((c) => !PUNCT.test(c.ch)).length >= 2) return;
    // Pull the final two core characters (and trailing punctuation) together.
    const all = L.flatMap((l) => l.items);
    let need = 2, j = all.length - 1;
    for (; j >= 0 && need; j--) if (!PUNCT.test(all[j].ch)) need--;
    const first = all[j + 1];
    const lastC = all[all.length - 1];
    range.setStart(first.node, first.i);
    range.setEnd(lastC.node, lastC.i + 1);
    const span = document.createElement('span');
    span.className = 'og';
    span.style.whiteSpace = 'nowrap';
    span.append(range.extractContents());
    range.insertNode(span);
  };

  let queued = false;
  const run = () => {
    queued = false;
    paras.forEach(reset);
    paras.forEach(orphan);
  };
  const schedule = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
  (document.fonts?.ready || Promise.resolve()).then(schedule);
  let lastW = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== lastW) { lastW = innerWidth; schedule(); } }, { passive: true });
  schedule();
})();
