/* =====================================================================
   main.js — general page behaviour
   - Applies contact details / social links from config.js
   - Sticky header shadow, scroll-reveal animations, footer year
   - Image fallback when an image fails to load
   ===================================================================== */
(function () {
  'use strict';

  var config = window.SITE_CONFIG || {};

  /* ---------- Image fallback ----------
     If any image fails to load, hide the broken icon and show the styled
     frame behind it (CSS class .img-failed). Alt text stays available. */
  document.addEventListener('error', function (e) {
    var img = e.target;
    if (img && img.tagName === 'IMG' && !img.classList.contains('img-failed')) {
      img.classList.add('img-failed');
      var frame = img.closest('.img-frame');
      if (frame) frame.classList.add('has-failed-img');
    }
  }, true);

  document.addEventListener('DOMContentLoaded', function () {

    /* ---------- Apply details from config.js ---------- */
    // Email links/text: <a data-config="email">
    document.querySelectorAll('[data-config="email"]').forEach(function (el) {
      if (!config.email) return;
      el.setAttribute('href', 'mailto:' + config.email);
      if (!el.hasAttribute('data-keep-text')) el.textContent = config.email;
    });
    // Location text
    document.querySelectorAll('[data-config="location"]').forEach(function (el) {
      if (config.location) el.textContent = config.location;
    });
    // Optional telephone: elements with data-config="phone-wrap" stay hidden if empty
    document.querySelectorAll('[data-config="phone-wrap"]').forEach(function (wrap) {
      if (!config.phoneDisplay || !config.phoneLink) { wrap.hidden = true; return; }
      wrap.hidden = false;
      var a = wrap.querySelector('a');
      if (a) { a.href = 'tel:' + config.phoneLink; a.textContent = config.phoneDisplay; }
    });
    // Optional map link
    document.querySelectorAll('[data-config="map"]').forEach(function (a) {
      if (!config.mapUrl) { a.hidden = true; return; }
      a.href = config.mapUrl;
    });
    // Social links: <a data-social="linkedin">
    document.querySelectorAll('a[data-social]').forEach(function (a) {
      var url = config.social && config.social[a.getAttribute('data-social')];
      if (url === '') {
        // Hide the icon (and its list item, if any) when the URL is empty
        if (a.parentElement.tagName === 'LI') { a.parentElement.hidden = true; } else { a.hidden = true; }
        return;
      }
      if (url) a.href = url;
    });

    /* ---------- Footer year ---------- */
    document.querySelectorAll('[data-year]').forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });

    /* ---------- Sticky header shadow ---------- */
    var header = document.querySelector('.site-header');
    if (header) {
      var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    /* ---------- Scroll-reveal animations ----------
       Skipped automatically when the visitor prefers reduced motion. */
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var items = document.querySelectorAll('.reveal');
    if (reduce || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      items.forEach(function (el) { io.observe(el); });
    }

    /* ---------- Close mobile menu after choosing a same-page link ---------- */
    var nav = document.getElementById('mainNav');
    if (nav && window.bootstrap) {
      nav.addEventListener('click', function (e) {
        if (e.target.closest('a') && nav.classList.contains('show')) {
          window.bootstrap.Collapse.getOrCreateInstance(nav).hide();
        }
      });
    }
  });
})();
