/* Dropdown menus in the top banner. Hover opens them on desktop; click, tap and keyboard work everywhere. */
(() => {
  const groups = [...document.querySelectorAll('.nav-group')];
  if (!groups.length) return;
  const close = except => groups.forEach(g => { if (g !== except) { g.classList.remove('open'); g.querySelector('.nav-trigger').setAttribute('aria-expanded', 'false'); } });
  groups.forEach(g => {
    const t = g.querySelector('.nav-trigger');
    t.addEventListener('click', e => {
      e.stopPropagation();
      const open = !g.classList.contains('open');
      close(g); g.classList.toggle('open', open); t.setAttribute('aria-expanded', String(open));
    });
    g.addEventListener('mouseleave', () => { if (matchMedia('(min-width: 901px)').matches) close(); });
  });
  document.addEventListener('click', e => { if (!e.target.closest('.nav-group')) close(); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const g = groups.find(x => x.classList.contains('open'));
    close(); g?.querySelector('.nav-trigger').focus();
  });
})();
