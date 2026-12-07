/* =========================================================================
   linkiir.com ,  Web3Forms submission

   Any <form data-web3form> is submitted over fetch so the visitor stays on
   the page and gets an inline result. The form still carries a real
   action="https://api.web3forms.com/submit", so with JavaScript disabled the
   browser posts it normally and Web3Forms shows its own confirmation.

   To change where submissions land, replace the access_key hidden input in
   the form markup. The key is public by design: it identifies the destination
   inbox and cannot be used to read anything.
   ========================================================================= */
(function () {
  'use strict';

  var forms = [].slice.call(document.querySelectorAll('form[data-web3form]'));
  if (!forms.length || typeof fetch !== 'function') return;

  forms.forEach(function (form) {
    var status = form.querySelector('[data-form-status]');
    var button = form.querySelector('button[type="submit"]');
    var label  = button ? button.innerHTML : '';
    var submitting = false;

    function say(kind, msg) {
      if (!status) return;
      status.hidden = false;
      status.className = 'form-status is-' + kind;
      status.innerHTML = msg;
    }

    form.addEventListener('submit', function (e) {
      // let the browser do a normal POST if the fields aren't valid yet
      if (!form.checkValidity()) return;
      e.preventDefault();
      // Ignore repeated submit events while this request is awaiting confirmation.
      if (submitting) return;
      submitting = true;

      if (button) { button.disabled = true; button.innerHTML = 'Sending…'; }
      if (status) { status.hidden = true; }

      var data = new FormData(form);

      fetch(form.action, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' }
      })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          if (res.ok && res.j && res.j.success === true) {
            form.reset();
            say('ok', form.hasAttribute('data-sandbox-request') ? '<strong>Your free trial request has been received.</strong> Linkiir will follow up with access and setup details.' : '<strong>Thank you, that reached us.</strong> The Linkiir team will follow up using the contact details you provided.');
            if (typeof window.gtag === 'function') {
              window.gtag('event', 'conversion', {
                send_to: 'AW-18360438570/2asFCJit--McEKqe-LJE',
                value: 1.0,
                currency: 'CAD'
              });
              // GA4 only. Never add field values here: no form contents go to analytics.
              window.gtag('event', 'generate_lead', {
                send_to: 'G-NSWLR4SZBH',
                form_type: form.hasAttribute('data-sandbox-request') ? 'sandbox' : 'contact_demo'
              });
            }
          } else {
            say('err', 'That did not send. Please email <a href="mailto:sales@linkiir.com">sales@linkiir.com</a> and we will pick it up from there.');
          }
        })
        .catch(function () {
          say('err', 'We could not confirm your submission. Please try again or email <a href="mailto:sales@linkiir.com">sales@linkiir.com</a>.');
        })
        .then(function () {
          submitting = false;
          if (button) { button.disabled = false; button.innerHTML = label; }
        });
    });
  });
})();
