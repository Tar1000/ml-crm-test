/* =====================================================================
   TTSET Digital — SITE CONFIGURATION
   ---------------------------------------------------------------------
   This is the ONE file you edit to configure the website's behaviour.

   >>> REPLACE THE PLACEHOLDERS MARKED "REPLACE" BEFORE GOING LIVE <<<

   Notes for beginners:
   - Keep the quotes around each value: 'like this'.
   - Do not remove commas at the end of lines.
   - Contact details are also written directly in the HTML pages (so search
     engines can read them without JavaScript). After changing them here,
     use VS Code "Find in Files" (Ctrl+Shift+F / Cmd+Shift+F) to update the
     same text in the HTML files. See README.md, section "Customise".
   ===================================================================== */

window.SITE_CONFIG = {
  /* ---------- Agency details ---------- */
  agencyName: 'TTSET Digital',
  email: 'info@ttsetglobal.com',             // REPLACE if needed
  // Telephone is optional. Leave '' to hide it everywhere.
  // Example format: '+237 6XX XXX XXX' (display) and '+2376XXXXXXXX' (link).
  phoneDisplay: '',
  phoneLink: '',
  location: 'Douala, Cameroon',
  // Optional map link. Set to '' to hide the "Open in Google Maps" button.
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=Douala%2C%20Cameroon',

  /* ---------- Production domain ----------
     REPLACE after your first Vercel deployment, e.g.
     'https://ttset-digital.vercel.app' or 'https://www.yourdomain.com'
     (no trailing slash). Also update canonical URLs, sitemap.xml and
     robots.txt — see GITHUB-VERCEL-GUIDE.md, Part C. */
  siteUrl: 'https://your-site.vercel.app',

  /* ---------- Social media profiles ----------
     REPLACE with your real profile URLs. Set a value to '' to hide that icon. */
  social: {
    linkedin: 'https://www.linkedin.com/',
    facebook: 'https://www.facebook.com/',
    instagram: 'https://www.instagram.com/',
    x: 'https://x.com/'
  },

  /* ---------- Google Tag Manager ----------
     REPLACE 'GTM-XXXXXXX' with your container ID (Admin > Container ID).
     The GA4 measurement ID (G-XXXXXXXXXX) is NOT entered here — it is
     configured inside GTM (Google tag). See GA4-GTM-GUIDE.md. */
  gtmId: 'GTM-XXXXXXX',

  /* Consent mode:
     'basic'    = GTM (and therefore GA4) is NOT loaded until the visitor
                  clicks "Accept analytics". Nothing is sent before consent.
                  (Default — recommended for privacy and simplicity.)
     'advanced' = GTM loads immediately with analytics_storage = 'denied'.
                  Google tags may send cookieless pings before consent.
                  Only use this if you understand and accept the trade-offs. */
  consentMode: 'basic',

  /* Change this number if you change what you ask consent for; visitors
     will then be asked again. */
  consentVersion: 1,

  /* ---------- Formspree contact form ----------
     REPLACE 'YOUR_FORM_ID' with your Formspree form ID.
     Example: 'https://formspree.io/f/xyzabcde'
     A Formspree form ID is NOT a secret — it is safe in frontend code. */
  formspreeEndpoint: 'https://formspree.io/f/YOUR_FORM_ID',

  /* ---------- Tracking debug panel ----------
     true  = show a small panel listing every dataLayer event (for demos).
     You can also turn it on for one browser tab by adding
     ?tracking_debug=1 to any page URL, and off with ?tracking_debug=0. */
  trackingDebug: false
};
