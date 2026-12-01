/* =====================================================================
   consent.js — Google Consent Mode v2 + Google Tag Manager loader
   + cookie consent banner.
   ---------------------------------------------------------------------
   Load order on every page (inside <head>):
     1. config.js   (settings)
     2. consent.js  (this file — must run BEFORE GTM)

   What this file does:
     1. Creates window.dataLayer and the gtag() helper.
     2. Sets the DEFAULT consent state to "denied" for analytics and ads.
     3. Pushes page information (page_type, content_group) to the dataLayer.
     4. Restores the visitor's saved choice (if any).
     5. Loads GTM:
          - basic mode:    only after the visitor accepts analytics;
          - advanced mode: immediately (consent stays denied until accepted).
     6. Shows the consent banner and lets visitors change their choice.

   No advertising or remarketing storage is ever granted by this banner.
   ===================================================================== */
(function () {
  'use strict';

  var config = window.SITE_CONFIG || {};
  var STORAGE_KEY = 'ttset_consent';

  /* ---------- 1. dataLayer + gtag helper ---------- */
  window.dataLayer = window.dataLayer || [];
  // gtag() must push the "arguments" object, exactly like Google's snippet.
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };

  /* ---------- 2. Default consent: everything optional denied ---------- */
  window.gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    functionality_storage: 'denied',
    personalization_storage: 'denied',
    security_storage: 'granted',   // strictly necessary (e.g. fraud prevention)
    wait_for_update: 500           // ms to wait for a stored choice
  });
  // Extra privacy: remove ad identifiers and do not pass click IDs in URLs.
  window.gtag('set', 'ads_data_redaction', true);
  window.gtag('set', 'url_passthrough', false);

  /* ---------- 3. Page information for GTM ----------
     Read from <html data-page-type="..." data-content-group="...">.
     GTM can read these as Data Layer Variables (no "event" key needed). */
  var root = document.documentElement;
  root.classList.remove('no-js'); // JavaScript is running: enable animations
  window.dataLayer.push({
    page_type: root.getAttribute('data-page-type') || 'page',
    content_group: root.getAttribute('data-content-group') || 'Other'
  });

  /* ---------- Helpers: read / save the visitor's choice ---------- */
  function readChoice() {
    try {
      var saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
      if (saved && saved.version === config.consentVersion &&
          (saved.analytics === 'granted' || saved.analytics === 'denied')) {
        return saved.analytics;
      }
    } catch (e) { /* storage blocked or invalid JSON: treat as no choice */ }
    return null;
  }

  function saveChoice(value) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        analytics: value,
        version: config.consentVersion,
        date: new Date().toISOString().slice(0, 10)
      }));
    } catch (e) { /* storage blocked: choice lasts for this page only */ }
  }

  /* ---------- GTM loader ---------- */
  var gtmLoaded = false;
  function gtmIsConfigured() {
    return typeof config.gtmId === 'string' && /^GTM-[A-Z0-9]+$/.test(config.gtmId) &&
      config.gtmId !== 'GTM-XXXXXXX';
  }

  function loadGTM() {
    if (gtmLoaded) return;
    gtmLoaded = true;
    if (!gtmIsConfigured()) {
      // Placeholder still in place: keep the dataLayer working for testing,
      // but do not request a non-existent container.
      if (window.console) console.info('[TTSET] GTM not loaded: replace gtmId in assets/js/config.js');
      return;
    }
    /* Official Google Tag Manager snippet (head part), using the ID from config.js */
    (function (w, d, s, l, i) {
      w[l] = w[l] || []; w[l].push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
      var f = d.getElementsByTagName(s)[0], j = d.createElement(s), dl = l !== 'dataLayer' ? '&l=' + l : '';
      j.async = true; j.src = 'https://www.googletagmanager.com/gtm.js?id=' + i + dl;
      f.parentNode.insertBefore(j, f);
    })(window, document, 'script', 'dataLayer', config.gtmId);
  }

  /* ---------- 4 + 5. Apply stored choice and load GTM ---------- */
  var choice = readChoice();
  if (choice === 'granted') {
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
  }
  if (config.consentMode === 'advanced' || choice === 'granted') {
    loadGTM();
  }

  /* ---------- Apply a new choice ---------- */
  function applyChoice(value) {
    saveChoice(value);
    window.gtag('consent', 'update', { analytics_storage: value });
    // Custom event so GTM triggers can react (not needed as a GA4 event).
    window.dataLayer.push({ event: 'consent_update', analytics_consent: value });
    if (value === 'granted') loadGTM();
    renderStatus();
    hideBanner();
    announce(value === 'granted'
      ? 'Analytics cookies accepted. You can change this at any time from "Cookie settings".'
      : 'Analytics cookies rejected. You can change this at any time from "Cookie settings".');
  }

  /* ---------- 6. Banner UI ---------- */
  var banner = null;
  var lastFocus = null;

  function buildBanner() {
    var privacyHref = root.getAttribute('data-root') + 'privacy.html';
    banner = document.createElement('section');
    banner.className = 'consent-banner';
    banner.setAttribute('aria-labelledby', 'consent-title');
    banner.setAttribute('aria-describedby', 'consent-text');
    banner.hidden = true;
    banner.innerHTML =
      '<div class="consent-inner">' +
        '<div class="consent-copy">' +
          '<h2 id="consent-title" class="consent-title"><i class="bi bi-shield-check" aria-hidden="true"></i> Your privacy choices</h2>' +
          '<p id="consent-text">We would like to use Google Analytics cookies to understand how visitors use this website, ' +
          'so we can improve it. We do not use advertising cookies. Analytics stays off unless you accept. ' +
          '<a href="' + privacyHref + '">Read our privacy policy</a>.</p>' +
        '</div>' +
        '<div class="consent-actions">' +
          '<button type="button" class="btn btn-outline-light" data-consent="denied">Reject analytics</button>' +
          '<button type="button" class="btn btn-accent" data-consent="granted">Accept analytics</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(banner);

    banner.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-consent]');
      if (btn) applyChoice(btn.getAttribute('data-consent'));
    });
    banner.addEventListener('keydown', function (e) {
      // Escape closes the banner only when a choice already exists.
      if (e.key === 'Escape' && readChoice()) hideBanner();
    });
  }

  function showBanner(moveFocus) {
    if (!banner) buildBanner();
    lastFocus = document.activeElement;
    banner.hidden = false;
    if (moveFocus) {
      var first = banner.querySelector('[data-consent="denied"]');
      if (first) first.focus();
    }
  }

  function hideBanner() {
    if (!banner || banner.hidden) return;
    banner.hidden = true;
    if (lastFocus && lastFocus !== document.body && document.contains(lastFocus)) lastFocus.focus();
  }

  // Screen-reader announcement after a choice is made.
  function announce(message) {
    var live = document.getElementById('consent-status');
    if (!live) {
      live = document.createElement('div');
      live.id = 'consent-status';
      live.className = 'visually-hidden';
      live.setAttribute('role', 'status');
      document.body.appendChild(live);
    }
    live.textContent = message;
  }

  // Public API (used by "Cookie settings" buttons and the privacy page).
  window.TTSETConsent = {
    get: readChoice,
    open: function () { showBanner(true); },
    accept: function () { applyChoice('granted'); },
    reject: function () { applyChoice('denied'); },
    isGtmLoaded: function () { return gtmLoaded && gtmIsConfigured(); }
  };

  document.addEventListener('DOMContentLoaded', function () {
    if (!readChoice()) showBanner(false);
    // Any element with data-consent-open reopens the banner.
    document.addEventListener('click', function (e) {
      var opener = e.target.closest('[data-consent-open]');
      if (opener) { e.preventDefault(); showBanner(true); }
    });
    renderStatus();
  });

  // Show the current status wherever <span data-consent-status> appears.
  function renderStatus() {
    var status = document.querySelectorAll('[data-consent-status]');
    var current = readChoice();
    for (var i = 0; i < status.length; i++) {
      status[i].textContent = current === 'granted' ? 'Accepted' : current === 'denied' ? 'Rejected' : 'Not chosen yet (analytics off)';
    }
  }
})();
