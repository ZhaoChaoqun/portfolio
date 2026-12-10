// Skill file viewer: [data-sk-files] holds buttons with data-file (path relative to data-base).
(() => {
  const typeOf = (name) => {
    if (name.endsWith('.md')) return 'MARKDOWN';
    if (name.endsWith('.json')) return 'JSON';
    if (name.endsWith('.yaml') || name.endsWith('.yml')) return 'YAML';
    if (name.endsWith('.csv')) return 'CSV';
    return 'TEXT';
  };
  document.querySelectorAll('[data-sk-files]').forEach((root) => {
    const base = root.dataset.base || '';
    const buttons = [...root.querySelectorAll('button[data-file]')];
    const title = root.querySelector('[data-sk-title]');
    const type = root.querySelector('[data-sk-type]');
    const code = root.querySelector('[data-sk-source]');
    const pickerRow = root.querySelector('[data-sk-picker]');
    const open = pickerRow?.querySelector('[data-sk-open]');
    const cache = new Map();
    let req = 0;
    const load = async (btn) => {
      const file = btn.dataset.file;
      const url = base + file.split('/').map(encodeURIComponent).join('/');
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      title.textContent = file;
      type.textContent = typeOf(file);
      if (open) {
        open.href = url;
        open.setAttribute('aria-label', `${open.textContent}：${file}`);
      }
      const id = ++req;
      if (cache.has(file)) { code.textContent = cache.get(file); return; }
      code.textContent = `Loading ${file} …`;
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(res.status);
        const text = await res.text();
        cache.set(file, text);
        if (id === req) code.textContent = text;
      } catch (e) {
        if (id === req) code.textContent = `${file} 暂时无法加载。`;
      }
    };
    buttons.forEach((b) => b.addEventListener('click', () => load(b)));
    // compact picker for narrow screens
    const pick = document.createElement('select');
    pick.className = 'sk-pick';
    pick.setAttribute('aria-label', '选择文件');
    root.querySelectorAll('.sk-files-group').forEach((g) => {
      const og = document.createElement('optgroup');
      og.label = (g.querySelector('p') || {}).textContent || '';
      g.querySelectorAll('button[data-file]').forEach((b) => { const op = document.createElement('option'); op.value = b.dataset.file; op.textContent = b.textContent; if (b.getAttribute('aria-pressed') === 'true') op.selected = true; og.appendChild(op); });
      pick.appendChild(og);
    });
    pick.addEventListener('change', () => { const b = buttons.find((x) => x.dataset.file === pick.value); if (b) load(b); });
    buttons.forEach((b) => b.addEventListener('click', () => { pick.value = b.dataset.file; }));
    (pickerRow || root).prepend(pick);
    const first = buttons.find((b) => b.getAttribute('aria-pressed') === 'true') || buttons[0];
    if (!first) return;
    if (code.hasAttribute('data-prefilled')) { cache.set(first.dataset.file, code.textContent); return; }
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); load(first); } }, { rootMargin: '400px 0px' });
      io.observe(root);
    } else load(first);
  });
})();
