/* Try-it mapper on the Get started page. Click or drag a source field onto a destination field. */
(() => {
  const root = document.querySelector('[data-map-demo]');
  if (!root) return;
  const body = root.querySelector('.map-demo-body');
  const svg = body.querySelector('svg');
  const out = root.querySelector('.map-out');
  const srcs = [...root.querySelectorAll('.map-src .map-field')];
  const dsts = [...root.querySelectorAll('.map-dst .map-field')];
  const links = new Map(); // dst key -> src key
  let armed = null, dragging = null, dropped = false;
  const byKey = (list, k) => list.find(el => el.dataset.key === k);
  const fmt = {
    date: v => v.replace(/-/g, ''),
    sex: v => ({ female: 'F', male: 'M', other: 'O', unknown: 'U' }[v] || 'U')
  };

  function draw() {
    const b = body.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`);
    svg.innerHTML = '';
    srcs.forEach(s => s.classList.remove('linked'));
    dsts.forEach(d => d.classList.remove('linked'));
    links.forEach((sk, dk) => {
      const s = byKey(srcs, sk), d = byKey(dsts, dk);
      s.classList.add('linked'); d.classList.add('linked');
      const sr = s.getBoundingClientRect(), dr = d.getBoundingClientRect();
      const x1 = sr.right - b.left, y1 = sr.top + sr.height / 2 - b.top;
      const x2 = dr.left - b.left, y2 = dr.top + dr.height / 2 - b.top;
      const mx = (x1 + x2) / 2;
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`);
      p.setAttribute('fill', 'none'); p.setAttribute('stroke', '#1e5446'); p.setAttribute('stroke-width', '1.6');
      svg.appendChild(p);
    });
    root.querySelector('[data-count]').textContent = `${links.size} of ${dsts.length} fields mapped`;
  }
  function arm(el) { srcs.forEach(s => s.classList.toggle('armed', s === el)); armed = el; }
  function link(src, dst) {
    for (const [dk, sk] of links) if (sk === src.dataset.key) links.delete(dk);
    links.set(dst.dataset.key, src.dataset.key); arm(null); draw();
  }

  srcs.forEach(s => {
    s.addEventListener('click', () => { if (dropped) { dropped = false; return; } arm(armed === s ? null : s); });
    s.addEventListener('pointerdown', e => { dragging = s; });
  });
  dsts.forEach(d => d.addEventListener('click', () => {
    if (armed) link(armed, d);
    else if (links.has(d.dataset.key)) { links.delete(d.dataset.key); draw(); }
  }));
  document.addEventListener('pointerup', e => {
    if (!dragging) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const d = el && el.closest('.map-dst .map-field');
    if (d) { link(dragging, d); dropped = e.pointerType !== 'mouse'; setTimeout(() => { dropped = false; }, 400); }
    dragging = null;
  });

  root.querySelector('[data-automap]').addEventListener('click', () => {
    dsts.forEach(d => links.set(d.dataset.key, d.dataset.match)); arm(null); draw();
  });
  root.querySelector('[data-reset]').addEventListener('click', () => {
    links.clear(); arm(null); draw(); out.textContent = 'Link a few fields, then press Run test.';
  });
  root.querySelector('[data-run]').addEventListener('click', () => {
    const v = k => {
      const sk = links.get(k); if (!sk) return '';
      const s = byKey(srcs, sk); const f = byKey(dsts, k).dataset.fmt;
      return f ? fmt[f](s.dataset.value) : s.dataset.value;
    };
    const id = v('pid3');
    out.textContent =
      'MSH|^~\\&|LINKIIR|GENHOSP|ADT_RECEIVER|GENHOSP|20261006091500||ADT^A04^ADT_A01|1001|P|2.5.1\n' +
      `PID|1||${id ? id + '^^^GENHOSP^MR' : ''}||${v('pid51')}^${v('pid52')}||${v('pid7')}|${v('pid8')}` +
      (links.size < dsts.length ? `\n\n// ${dsts.length - links.size} field(s) still empty. Try Auto-map.` : '\n\n// Test passed. Ready to commit.');
  });
  window.addEventListener('resize', draw);
  draw();
})();
