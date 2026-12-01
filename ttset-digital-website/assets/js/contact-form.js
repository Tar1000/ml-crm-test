/* =====================================================================
   contact-form.js — validation + Formspree submission + GA4 events
   ---------------------------------------------------------------------
   Events pushed (no form field values are ever sent to analytics):
     contact_form_start  – first time the visitor types in / changes a field
     generate_lead       – ONLY after Formspree confirms success (HTTP 2xx)
     contact_form_error  – validation, network, server or configuration error
   Formspree endpoint: set formspreeEndpoint in assets/js/config.js.
   ===================================================================== */
(function () {
  'use strict';

  var config = window.SITE_CONFIG || {};
  var FORM_NAME = 'contact_form';

  function track(name, params) {
    if (window.TTSETTrack) window.TTSETTrack.push(name, params);
  }

  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('contactForm');
    if (!form) return;

    var submitBtn = form.querySelector('[type="submit"]');
    var statusBox = document.getElementById('formStatus');
    var started = false;

    // Use the endpoint from config.js
    form.setAttribute('action', config.formspreeEndpoint || '');

    /* ---------- Pre-select a service from ?service=... ----------
       Service enquiry buttons link to contact.html?service=<value>.
       Only known option values are accepted. */
    try {
      var wanted = new URLSearchParams(window.location.search).get('service');
      var select = form.querySelector('#service');
      if (wanted && select && select.querySelector('option[value="' + CSS.escape(wanted) + '"]')) {
        select.value = wanted;
      }
    } catch (e) { /* older browser: ignore */ }

    /* ---------- contact_form_start (once per page view) ---------- */
    function markStart() {
      if (started) return;
      started = true;
      track('contact_form_start', { form_name: FORM_NAME });
    }
    form.addEventListener('input', markStart);
    form.addEventListener('change', markStart);

    /* ---------- Validation rules ---------- */
    var rules = {
      fullName: function (v) { return v.trim().length >= 2 || 'Please enter your full name (at least 2 characters).'; },
      email: function (v) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Please enter a valid email address, for example name@company.com.';
      },
      service: function (v) { return v !== '' || 'Please choose the service you are interested in.'; },
      message: function (v) { return v.trim().length >= 20 || 'Please tell us a little more (at least 20 characters).'; },
      consent: function (v, el) { return el.checked || 'Please confirm that we may use your details to reply to your enquiry.'; }
    };

    function validateField(el) {
      var rule = rules[el.id];
      if (!rule) return true;
      var result = rule(el.value, el);
      var feedback = document.getElementById(el.id + 'Error');
      if (result === true) {
        el.classList.remove('is-invalid');
        el.removeAttribute('aria-invalid');
        if (feedback) feedback.textContent = '';
        return true;
      }
      el.classList.add('is-invalid');
      el.setAttribute('aria-invalid', 'true');
      if (feedback) feedback.textContent = result;
      return false;
    }

    // Validate a field when the visitor leaves it, and re-check while fixing it.
    Object.keys(rules).forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('blur', function () { if (el.value || el.type === 'checkbox') validateField(el); });
      el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', function () {
        if (el.classList.contains('is-invalid')) validateField(el);
      });
    });

    /* ---------- Status messages ---------- */
    function showStatus(type, html) {
      statusBox.className = 'form-status alert ' + (type === 'success' ? 'alert-success' : 'alert-danger');
      statusBox.innerHTML = html;
      statusBox.hidden = false;
      // Scroll the message into view (below the sticky header), then focus it
      // so screen readers announce it.
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      statusBox.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      statusBox.focus({ preventScroll: true });
    }

    function setLoading(on) {
      submitBtn.disabled = on;
      submitBtn.setAttribute('aria-busy', on ? 'true' : 'false');
      submitBtn.querySelector('.btn-label').textContent = on ? 'Sending…' : 'Send enquiry';
      submitBtn.querySelector('.spinner-border').hidden = !on;
    }

    var emailLink = '<a href="mailto:' + config.email + '">' + config.email + '</a>';

    /* ---------- Submit ---------- */
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      statusBox.hidden = true;

      // 1. Validate everything; focus the first invalid field.
      var firstInvalid = null;
      Object.keys(rules).forEach(function (id) {
        var el = document.getElementById(id);
        if (el && !validateField(el) && !firstInvalid) firstInvalid = el;
      });
      if (firstInvalid) {
        firstInvalid.focus();
        track('contact_form_error', { form_name: FORM_NAME, error_type: 'validation' });
        return;
      }

      // 2. Spam honeypot: real visitors never fill this hidden field.
      if (form.querySelector('[name="_gotcha"]').value) return;

      // 3. Endpoint not configured yet (placeholder still in config.js).
      var endpoint = config.formspreeEndpoint || '';
      if (!/^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(endpoint) || endpoint.indexOf('YOUR_FORM_ID') !== -1) {
        showStatus('error', '<strong>The form is not connected yet.</strong> The website owner needs to add a Formspree form ID in <code>assets/js/config.js</code>. ' +
          'In the meantime, please email us at ' + emailLink + '.');
        track('contact_form_error', { form_name: FORM_NAME, error_type: 'not_configured' });
        return;
      }

      // 4. Send to Formspree (JSON response, no page reload).
      setLoading(true);
      fetch(endpoint, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      }).then(function (response) {
        if (response.ok) {
          // SUCCESS confirmed by Formspree -> only now fire generate_lead.
          track('generate_lead', { form_name: FORM_NAME, form_location: 'contact_page' });
          form.reset();
          form.querySelectorAll('.is-invalid').forEach(function (el) { el.classList.remove('is-invalid'); });
          started = false;
          showStatus('success', '<strong><i class="bi bi-check-circle-fill" aria-hidden="true"></i> Thank you — your enquiry has been sent.</strong> ' +
            'We will reply to the email address you provided.');
          return;
        }
        return response.json().catch(function () { return {}; }).then(function (data) {
          var detail = data && data.errors && data.errors.length
            ? data.errors.map(function (er) { return er.message; }).join(' ')
            : 'The server could not accept the message.';
          track('contact_form_error', { form_name: FORM_NAME, error_type: 'server_' + response.status });
          showStatus('error', '<strong>Sorry, your enquiry was not sent.</strong> ' + escapeHtml(detail) +
            ' Please try again, or email us at ' + emailLink + '.');
        });
      }).catch(function () {
        track('contact_form_error', { form_name: FORM_NAME, error_type: 'network' });
        showStatus('error', '<strong>Sorry, we could not reach the server.</strong> Please check your internet connection and try again, ' +
          'or email us at ' + emailLink + '.');
      }).then(function () {
        setLoading(false);
      });
    });
  });

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
})();
