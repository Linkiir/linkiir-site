/* Standards page filter. Cards carry data-group="clinical", "imaging", "financial" or "data". */
(() => {
  const bar = document.querySelector('.std-filter'); if (!bar) return;
  const cards = [...document.querySelectorAll('.std-grid .std-card')];
  const btns = [...bar.querySelectorAll('button')];
  btns.forEach(b => b.addEventListener('click', () => {
    const f = b.dataset.filter;
    btns.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    cards.forEach(c => { c.hidden = !(f === 'all' || c.dataset.group.split(' ').includes(f)); });
  }));
})();
