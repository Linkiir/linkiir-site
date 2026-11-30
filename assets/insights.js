/* Insights filters. Each card has data-type="blog", "news" or "guide". */
(() => {
  const bar = document.querySelector('.filter-bar');
  if (!bar) return;
  const cards = [...document.querySelectorAll('.post-grid .post-card')];
  const empty = document.querySelector('.empty-state');
  const buttons = [...bar.querySelectorAll('button')];
  buttons.forEach(b => {
    const f = b.dataset.filter;
    const n = f === 'all' ? cards.length : cards.filter(c => c.dataset.type === f).length;
    const span = b.querySelector('span'); if (span) span.textContent = n;
    b.addEventListener('click', () => show(f));
  });
  function show(f) {
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === f)));
    let shown = 0;
    cards.forEach(c => { const on = f === 'all' || c.dataset.type === f; c.hidden = !on; if (on) shown++; });
    empty.style.display = shown ? 'none' : 'block';
    if (history.replaceState) history.replaceState(null, '', f === 'all' ? location.pathname : '#' + f);
  }
  const start = location.hash.slice(1);
  show(buttons.some(b => b.dataset.filter === start) ? start : 'all');
})();
