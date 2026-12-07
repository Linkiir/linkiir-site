const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'assets/analytics.js'), 'utf8');

// inside: the selectors this link sits within. heading: text of a heading inside the link.
function click(href, { text = 'Go', inside = [], heading, gtag = true } = {}) {
  const events = [];
  const location = new URL('https://linkiir.com/product/');
  let listener;
  const link = {
    href: new URL(href, location).href,
    textContent: text,
    closest: selector => selector.split(', ').some(s => inside.includes(s)) ? {} : null,
    querySelector: () => heading ? { textContent: heading } : null
  };
  vm.runInNewContext(source, {
    URL, location,
    document: { addEventListener: (name, fn) => { assert.equal(name, 'click'); listener = fn; } },
    window: gtag ? { gtag: (...args) => events.push(JSON.parse(JSON.stringify(args))) } : {}
  });
  // No preventDefault on the event: the handler must never touch navigation.
  listener({ target: { closest: () => link } });
  return events;
}

for (const [href, name] of [
  ['../sandbox/', 'trial_cta_click'],
  ['../sandbox/?campaign=google_hl7_fhir_integration', 'trial_cta_click'],
  ['../contact/', 'demo_cta_click'],
  ['../contact/?interest=architecture&campaign=google_hl7_fhir_integration', 'demo_cta_click'],
  ['../contact/?interest=migration', 'migration_cta_click']
]) {
  test(`${href} sends one ${name} to GA4 only`, () => {
    assert.deepEqual(click(href, { text: ' Click\n here ↗' }), [['event', name, {
      send_to: 'G-NSWLR4SZBH', link_text: 'Click here',
      link_url: new URL(href, 'https://linkiir.com/product/').href, cta_placement: 'body'
    }]]);
  });
}

for (const href of ['../migration/', '#migration', '../', 'mailto:sales@linkiir.com', 'https://example.com/contact/']) {
  test(`${href} is not a tracked CTA`, () => assert.deepEqual(click(href), []));
}

for (const [inside, placement] of [
  [['header', '.nav-mobile-cta'], 'mobile_menu'], [['header'], 'header'], [['footer'], 'footer'],
  [['.hero'], 'hero'], [['.page-hero'], 'hero'], [['.ad-hero'], 'hero'], [['.cta'], 'bottom_cta']
]) {
  test(`${inside.join(' ')} is reported as ${placement}`, () => {
    assert.equal(click('../contact/', { inside })[0][2].cta_placement, placement);
  });
}

test('card links use their heading, and long text is capped at the GA4 limit', () => {
  assert.equal(click('../sandbox/', { text: 'lots of copy', heading: 'Try Grid' })[0][2].link_text, 'Try Grid');
  assert.equal(click('../sandbox/', { text: 'x'.repeat(150) })[0][2].link_text.length, 100);
});

test('a blocked Google tag does not break links', () => assert.deepEqual(click('../contact/', { gtag: false }), []));

test('every page with a form CTA loads the tracker once', () => {
  const pages = fs.readdirSync(root, { recursive: true })
    .filter(f => /(^|[\\/])index\.html$/.test(f) && !/node_modules|\.git[\\/]/.test(f))
    .map(f => [f, fs.readFileSync(path.join(root, f), 'utf8')])
    .filter(([, html]) => /href="[./]*(contact|sandbox)\//.test(html) && !html.includes('location.replace('));
  assert.ok(pages.length >= 18);
  for (const [file, html] of pages) {
    assert.equal((html.match(/<script defer src="[./]+assets\/analytics\.js"><\/script>/g) || []).length, 1, file);
  }
});
