(function () {
  'use strict';
  var form = document.getElementById('contact-form');
  if (!form) return;
  var status = document.getElementById('c-status');
  var btn = document.getElementById('c-submit');
  var fields = ['name', 'email', 'message'];

  function setErr(f, msg) {
    var p = form.querySelector('[data-err="' + f + '"]');
    var input = form.elements[f];
    if (p) p.textContent = msg || '';
    if (input) { input.classList.toggle('invalid', Boolean(msg)); if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid'); }
  }
  function validate(v) {
    var errs = {};
    if (v.name.trim().length < 2) errs.name = 'Please enter your name';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) errs.email = 'Please enter a valid email address';
    if (v.message.trim().length < 10) errs.message = 'Please write at least 10 characters';
    return errs;
  }
  function say(msg, cls) { status.textContent = msg; status.className = 'form-status ' + (cls || ''); }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    var v = { name: form.elements.name.value, email: form.elements.email.value, message: form.elements.message.value, website: form.elements.website.value };
    var errs = validate(v);
    fields.forEach(function (f) { setErr(f, errs[f]); });
    if (Object.keys(errs).length) { say('Please fix the highlighted fields.', 'bad'); form.elements[Object.keys(errs)[0]].focus(); return; }

    btn.disabled = true; btn.textContent = 'Sending…'; say('Sending your message…');
    try {
      var res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v) });
      var body = await res.json().catch(function () { return {}; });
      if (res.ok) {
        say('Thanks, your message was received.', 'ok');
        form.reset();
      } else if (res.status === 400 && body.error && body.error.details) {
        body.error.details.forEach(function (d) { setErr(d.field, d.message); });
        say('Please fix the highlighted fields.', 'bad');
      } else if (res.status === 429) {
        say((body.error && body.error.message) || 'Too many attempts. Please try again later.', 'bad');
      } else say('Something went wrong on my side. Please email me directly.', 'bad');
    } catch (err) {
      say('Could not reach the server. Check your connection or email me directly.', 'bad');
    } finally { btn.disabled = false; btn.textContent = 'Send message'; }
  });
})();
