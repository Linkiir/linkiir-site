/* GA4 call-to-action clicks.
   Any link to the trial or contact form is counted, based on where it goes, so
   new buttons need no extra markup:
     /sandbox/                     trial_cta_click
     /contact/?interest=migration  migration_cta_click
     /contact/ (anything else)     demo_cta_click
   GA4 is delivered through the AW- Google tag already on each page. send_to
   keeps these events out of Google Ads. Form success is tracked in forms.js. */
(() => {
  'use strict';
  const GA4_ID = 'G-NSWLR4SZBH';
  const PLACEMENTS = [
    ['.nav-mobile-cta', 'mobile_menu'],
    ['header', 'header'],
    ['footer', 'footer'],
    ['.hero, .page-hero, .ad-hero', 'hero'],
    ['.cta', 'bottom_cta']
  ];

  function eventName(url) {
    if (url.origin !== location.origin) return null;
    const page = url.pathname.match(/\/(contact|sandbox)\/(?:index\.html)?$/);
    if (!page) return null;
    if (page[1] === 'sandbox') return 'trial_cta_click';
    return url.searchParams.get('interest') === 'migration' ? 'migration_cta_click' : 'demo_cta_click';
  }

  document.addEventListener('click', e => {
    const link = e.target.closest('a[href]');
    if (!link || typeof window.gtag !== 'function') return;
    const url = new URL(link.href, location.href);
    const name = eventName(url);
    if (!name) return;
    const placement = PLACEMENTS.find(([selector]) => link.closest(selector));
    // Card links hold several lines of copy; their heading is the useful label.
    const label = link.querySelector('h2, h3') || link;
    window.gtag('event', name, {
      send_to: GA4_ID,
      link_text: label.textContent.replace(/↗/g, '').replace(/\s+/g, ' ').trim().slice(0, 100),
      link_url: url.href,
      cta_placement: placement ? placement[1] : 'body'
    });
  });
})();
