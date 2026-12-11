// Whole-card click target: a click anywhere on a card follows its single real link,
// while text stays selectable (a drag selection never navigates).
(() => {
  const cards = document.querySelectorAll('[data-card-link]');
  cards.forEach((card) => {
    const link = card.querySelector('a.link-arrow[href]');
    if (!link) return;
    card.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.target.closest('a, button, input, video[controls]')) return;
      if (String(getSelection()).trim()) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey) { open(link.href, '_blank', 'noopener'); return; }
      link.click();
    });
  });
})();
