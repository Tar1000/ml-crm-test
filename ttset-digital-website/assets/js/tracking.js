/* =====================================================================
   tracking.js — dataLayer events for Google Tag Manager / GA4
   ---------------------------------------------------------------------
   Every event is pushed with window.TTSETTrack.push(eventName, params).
   GTM reads these pushes and (if you configure tags) sends them to GA4.

   PRIVACY RULES enforced here:
   - Never send names, email addresses, phone numbers, messages or any
     other form field values.
   - mailto: and tel: links are redacted (we send "mailto" / "tel" only).
   - Query strings are removed from URLs before they are sent.
   - A final guard drops any value that looks like an email or phone number.

   Full event list and parameters: GA4-GTM-GUIDE.md, section 4.
   ===================================================================== */
(function () {
  'use strict';

  var config = window.SITE_CONFIG || {};
  window.dataLayer = window.dataLayer || [];

  /* ---------- Personal-data guard ---------- */
  var EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
  var PHONE_RE = /(\+?\d[\d\s().-]{7,}\d)/;
  var BLOCKED_KEYS = /^(name|full_?name|first_?name|last_?name|email|e_?mail|phone|tel|telephone|message|company|address)$/i;

  function cleanValue(value) {
    if (typeof value !== 'string') return value;
    var v = value.replace(/\s+/g, ' ').trim().slice(0, 100); // GA4 limit is 100 chars
    if (EMAIL_RE.test(v)) return '[redacted]';
    var phone = v.match(PHONE_RE);                       // 9+ digits = likely a phone
    if (phone && phone[0].replace(/\D/g, '').length >= 9) return '[redacted]';
    return v;
  }

  // Remove query string and redact mailto/tel targets.
  function cleanUrl(href) {
    if (!href) return '';
    if (/^mailto:/i.test(href)) return 'mailto';
    if (/^tel:/i.test(href)) return 'tel';
    try {
      var u = new URL(href, window.location.href);
      return (u.origin + u.pathname + u.hash).slice(0, 100);
    } catch (e) { return ''; }
  }

  function pageLocation() {
    return window.location.origin + window.location.pathname; // no query string
  }

  /* ---------- Debug panel (demo helper) ---------- */
  var debugOn = (function () {
    var q = window.location.search;
    try {
      if (/[?&]tracking_debug=1/.test(q)) sessionStorage.setItem('ttset_tracking_debug', '1');
      if (/[?&]tracking_debug=0/.test(q)) sessionStorage.removeItem('ttset_tracking_debug');
      return config.trackingDebug === true || sessionStorage.getItem('ttset_tracking_debug') === '1';
    } catch (e) { return config.trackingDebug === true; }
  })();
  var debugList = null;

  function debugLog(payload) {
    if (!debugOn) return;
    if (window.console) console.log('[dataLayer]', payload);
    if (!debugList) return;
    var li = document.createElement('li');
    var params = Object.keys(payload).filter(function (k) { return k !== 'event' && payload[k] !== undefined; })
      .map(function (k) { return k + ': ' + payload[k]; }).join(' · ');
    li.innerHTML = '<strong></strong><span></span>';
    li.firstChild.textContent = payload.event;
    li.lastChild.textContent = params;
    debugList.insertBefore(li, debugList.firstChild);
    while (debugList.children.length > 12) debugList.removeChild(debugList.lastChild);
  }

  function consentLabel() {
    var c = window.TTSETConsent && window.TTSETConsent.get();
    return c === 'granted' ? 'Accepted' : c === 'denied' ? 'Rejected' : 'Not chosen yet (analytics off)';
  }

  function buildDebugPanel() {
    if (!debugOn) return;
    var panel = document.createElement('aside');
    panel.className = 'tracking-debug';
    panel.setAttribute('aria-label', 'Tracking debug panel');
    panel.innerHTML =
      '<div class="tracking-debug-head"><span><i class="bi bi-activity" aria-hidden="true"></i> dataLayer events (demo)</span>' +
      '<button type="button" class="btn-close btn-close-white" aria-label="Hide tracking debug panel"></button></div>' +
      '<p class="tracking-debug-note">Consent: <span data-consent-status>' + consentLabel() + '</span> · GTM: ' +
      (window.TTSETConsent && window.TTSETConsent.isGtmLoaded() ? 'loaded' : 'not loaded') + '</p>' +
      '<ol class="tracking-debug-list"></ol>';
    document.body.appendChild(panel);
    debugList = panel.querySelector('ol');
    panel.querySelector('button').addEventListener('click', function () {
      try { sessionStorage.removeItem('ttset_tracking_debug'); } catch (e) {}
      panel.remove(); debugOn = false;
    });
  }

  /* ---------- Public push function ----------
     GTM's data layer "remembers" values from earlier pushes. To stop, for
     example, service_name from one click leaking into a later cta_click,
     every push first resets all known parameters to undefined. */
  var PARAM_KEYS = ['button_text', 'link_url', 'link_text', 'link_domain', 'link_location', 'cta_location',
    'nav_location', 'service_name', 'form_name', 'form_location', 'error_type', 'contact_method',
    'social_network', 'file_name', 'file_extension', 'article_title', 'percent_scrolled',
    'engagement_seconds', 'faq_question', 'faq_section'];

  function push(eventName, params) {
    var payload = { event: eventName };
    PARAM_KEYS.forEach(function (k) { payload[k] = undefined; });
    payload.page_location = pageLocation();
    params = params || {};
    Object.keys(params).forEach(function (key) {
      if (BLOCKED_KEYS.test(key)) return;          // never send personal fields
      var val = params[key];
      if (val === undefined || val === null || val === '') return;
      payload[key] = cleanValue(val);
    });
    window.dataLayer.push(payload);
    debugLog(payload);
    return payload;
  }

  window.TTSETTrack = { push: push, cleanUrl: cleanUrl };

  /* ---------- Helpers ---------- */
  function textOf(el) {
    var t = el.getAttribute('data-track-label') || el.getAttribute('aria-label') || el.textContent || '';
    return t.replace(/\s+/g, ' ').trim();
  }
  function locationOf(el) {
    var zone = el.closest('[data-track-zone]');
    return zone ? zone.getAttribute('data-track-zone') : 'body';
  }
  var DOWNLOAD_RE = /\.(pdf|csv|xlsx?|docx?|pptx?|zip|txt)$/i;

  /* ---------- Click tracking (one event per click) ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('a, button');
    if (!el) return;
    var type = el.getAttribute('data-track');
    var href = el.getAttribute('href') || '';
    var url = cleanUrl(el.href || href);

    if (type === 'cta') {
      push('cta_click', { button_text: textOf(el), link_url: url, cta_location: locationOf(el) });
    } else if (type === 'service-enquiry') {
      push('service_enquiry_click', { service_name: el.getAttribute('data-service'), button_text: textOf(el), link_url: url });
    } else if (type === 'service-card') {
      push('service_card_click', { service_name: el.getAttribute('data-service'), link_url: url });
    } else if (/^mailto:/i.test(href)) {
      push('email_click', { contact_method: 'email', link_url: 'mailto', link_location: locationOf(el) });
    } else if (/^tel:/i.test(href)) {
      push('phone_click', { contact_method: 'phone', link_url: 'tel', link_location: locationOf(el) });
    } else if (el.hasAttribute('data-social')) {
      push('social_click', { social_network: el.getAttribute('data-social'), link_url: url, link_location: locationOf(el) });
    } else if (el.tagName === 'A' && (el.hasAttribute('download') || DOWNLOAD_RE.test(el.pathname || ''))) {
      var file = (el.pathname || '').split('/').pop();
      push('document_download', { file_name: file, file_extension: file.split('.').pop().toLowerCase(), link_url: url });
    } else if (el.tagName === 'A' && el.hostname && el.hostname !== window.location.hostname && /^https?:/.test(el.protocol)) {
      push('outbound_click', { link_url: url, link_domain: el.hostname, link_text: textOf(el) });
    } else if (el.closest('[data-nav]')) {
      push('nav_click', { link_text: textOf(el), link_url: url, nav_location: el.closest('[data-nav]').getAttribute('data-nav') });
    }
  });

  /* ---------- FAQ opens (Bootstrap accordion) ---------- */
  document.addEventListener('shown.bs.collapse', function (e) {
    var item = e.target.closest('.accordion-item');
    if (!item || !item.closest('[data-faq]')) return;
    var q = item.querySelector('.accordion-button');
    push('faq_open', { faq_question: q ? textOf(q) : '', faq_section: item.closest('[data-faq]').getAttribute('data-faq') });
  });

  /* ---------- Service views (services page) ----------
     Fires once per service when at least half of its section is visible. */
  function trackServiceViews() {
    var sections = document.querySelectorAll('[data-service-section]');
    if (!sections.length || !('IntersectionObserver' in window)) return;
    var seen = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var name = entry.target.getAttribute('data-service-section');
        if (entry.isIntersecting && !seen[name]) {
          seen[name] = true;
          push('service_view', { service_name: name });
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    sections.forEach(function (s) { io.observe(s); });
  }

  /* ---------- Article engagement (article pages only) ----------
     article_scroll: 25, 50, 75 and 100 % of the ARTICLE BODY read.
     article_engaged: after 30 seconds with the tab visible.
     (GA4 enhanced measurement "scroll" is separate: it fires once at 90 %
     of the whole page. See the guide to avoid double counting.) */
  function trackArticle() {
    if (document.documentElement.getAttribute('data-page-type') !== 'article') return;
    var body = document.querySelector('[data-article-body]');
    if (!body) return;
    var title = body.getAttribute('data-article-title') || document.title;
    var marks = [25, 50, 75, 100], sent = {}, ticking = false;

    function check() {
      ticking = false;
      var rect = body.getBoundingClientRect();
      var total = rect.height;
      var read = Math.min(Math.max(window.innerHeight - rect.top, 0), total);
      var pct = total > 0 ? (read / total) * 100 : 0;
      marks.forEach(function (m) {
        if (pct >= m && !sent[m]) {
          sent[m] = true;
          push('article_scroll', { article_title: title, percent_scrolled: m });
        }
      });
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(check); }
    }, { passive: true });
    check();

    var seconds = 0, done = false;
    var timer = window.setInterval(function () {
      if (document.visibilityState !== 'visible') return;
      seconds += 1;
      if (seconds >= 30 && !done) {
        done = true;
        window.clearInterval(timer);
        push('article_engaged', { article_title: title, engagement_seconds: 30 });
      }
    }, 1000);
  }

  document.addEventListener('DOMContentLoaded', function () {
    buildDebugPanel();
    trackServiceViews();
    trackArticle();
  });
})();
