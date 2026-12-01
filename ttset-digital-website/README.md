# TTSET Digital — Agency Website & GA4 Demonstration

A complete, static website for **TTSET Digital**, a digital marketing agency in Douala, Cameroon. Its main purpose is to **demonstrate Google Analytics 4 (GA4) through Google Tag Manager (GTM)**: how a business can measure clicks, enquiries and content engagement in a consent-aware, privacy-safe way.

- **Technology:** HTML5, CSS3, vanilla JavaScript, Bootstrap 5.3 and Bootstrap Icons (all served locally, with no CDN needed)
- **No** React, backend, database or paid service
- **Hosting:** any static host; instructions are written for **GitHub + Vercel**
- **Tracking:** Google Tag Manager → GA4, with Google Consent Mode v2 (basic mode by default)
- **Contact form:** Formspree

> **Related guides**
> - [`GA4-GTM-GUIDE.md`](GA4-GTM-GUIDE.md): GA4, GTM, consent, events, testing and demonstration exercises
> - [`GITHUB-VERCEL-GUIDE.md`](GITHUB-VERCEL-GUIDE.md): upload to GitHub and deploy on Vercel, step by step

---

## 1. Project structure

```
ttset-digital-website/
├── index.html                     Home
├── about.html                     About us
├── services.html                  10 services with enquiry buttons + FAQ
├── ai-digital-marketing.html      AI in digital marketing + FAQ
├── insights.html                  Article list + downloadable tracking plan
├── contact.html                   Contact details + Formspree form + FAQ
├── privacy.html                   Sample privacy policy + cookie settings
├── 404.html                       "Page not found" page (used by Vercel)
├── articles/
│   ├── ga4-for-small-businesses.html
│   ├── seo-geo-aeo-explained.html
│   └── practical-ai-in-marketing.html
├── assets/
│   ├── css/style.css              All custom styles (brand colours at the top)
│   ├── js/
│   │   ├── config.js              ★ SETTINGS: agency details, GTM ID, Formspree, domain
│   │   ├── consent.js             Consent Mode defaults, GTM loader, cookie banner
│   │   ├── tracking.js            dataLayer events + personal-data guard + debug panel
│   │   ├── contact-form.js        Form validation, Formspree submission, form events
│   │   └── main.js                Menu, animations, image fallback, config values
│   ├── images/                    Original SVG illustrations, logo, icons, social image
│   ├── fonts/                     Plus Jakarta Sans (open font licence)
│   └── vendor/                    Bootstrap 5.3.3 + Bootstrap Icons 1.11.3 (MIT licence)
├── downloads/ga4-tracking-plan.csv  Downloadable tracking plan (demonstrates file downloads)
├── robots.txt
├── sitemap.xml
├── vercel.json                    Optional security headers (see GITHUB-VERCEL-GUIDE.md)
├── .gitignore
├── .vscode/extensions.json        Recommends the "Live Server" VS Code extension
├── README.md
├── GA4-GTM-GUIDE.md
└── GITHUB-VERCEL-GUIDE.md
```

All illustrations are original SVG files made for this project, so there are no image licensing issues and no external images to break. If an image ever fails to load, a styled placeholder is shown and the alt text remains available.

---

## 2. Run the website locally

You need a **local web server**. Opening `index.html` by double-clicking mostly works, but browsers restrict some features (for example `localStorage` and `fetch`) on `file://` pages, so test with a server.

### Option A: VS Code Live Server (easiest)
1. Open the project folder in VS Code (**File → Open Folder…**).
2. Install the **Live Server** extension (VS Code will suggest it, because it is listed in `.vscode/extensions.json`).
3. Right-click `index.html` → **Open with Live Server**. The site opens at an address such as `http://127.0.0.1:5500/index.html`.

### Option B: Python (if installed)
Open a terminal **inside the project folder** and run:

```bash
python -m http.server 8080
```

Then open <http://localhost:8080> in your browser. Press `Ctrl + C` in the terminal to stop.

### Option C: Node.js (if installed)

```bash
npx serve .
```

> **Tip:** add `?tracking_debug=1` to any address, for example `http://localhost:8080/?tracking_debug=1`, to open the **event viewer** panel. It lists each dataLayer event as you click around, with no Google account needed. Use `?tracking_debug=0` to turn it off.

---

## 3. Placeholders to replace (checklist)

| # | What | Where | Placeholder |
|---|------|-------|-------------|
| 1 | GTM container ID | `assets/js/config.js` → `gtmId` | `GTM-XXXXXXX` |
| 2 | GA4 measurement ID | **Inside GTM** (Google tag), *not in the code* | `G-XXXXXXXXXX` |
| 3 | Formspree endpoint | `assets/js/config.js` → `formspreeEndpoint` | `https://formspree.io/f/YOUR_FORM_ID` |
| 4 | Production domain | `config.js` → `siteUrl`, **and** every HTML file (canonical, Open Graph, JSON-LD), `sitemap.xml`, `robots.txt` | `https://your-site.vercel.app` |
| 5 | Social profile links | `config.js` → `social` **and** the HTML footers | Platform home pages |
| 6 | Telephone (optional) | `config.js` → `phoneDisplay`, `phoneLink` | Empty (hidden) |
| 7 | Map link (optional) | `config.js` → `mapUrl` | Douala search link |
| 8 | Email address (if different) | `config.js` → `email` **and** HTML files | `info@ttsetglobal.com` |
| 9 | Privacy policy | `privacy.html` | Sample text: **must be reviewed** |
| 10 | Sample articles | `articles/` + `insights.html` + home page | Sample content |
| 11 | Response-time and service claims | FAQ answers in HTML | Review so they match reality |

### Quick checklists

**Formspree**
- [ ] Formspree account created and form created
- [ ] Endpoint pasted into `config.js`
- [ ] Test enquiry received in the inbox
- [ ] `generate_lead` seen in GTM Preview / GA4 DebugView after a *successful* test

**GTM / GA4**
- [ ] GA4 property + web data stream created (measurement ID noted)
- [ ] GTM container created; ID pasted into `config.js`
- [ ] Google tag (with `G-…` ID), data layer variables, event trigger and GA4 event tag created in GTM
- [ ] Enhanced measurement settings adjusted to avoid duplicates (see guide §5)
- [ ] Tested with GTM Preview + GA4 DebugView, **after accepting analytics** in the banner
- [ ] GTM container **published**
- [ ] `generate_lead` marked as a **key event**

**Production domain**
- [ ] Vercel URL or custom domain known
- [ ] All `https://your-site.vercel.app` replaced (Find in Files)
- [ ] `sitemap.xml` submitted in Google Search Console

**Agency details**
- [ ] Email, phone, location, social links and map link checked in `config.js` **and** HTML
- [ ] Privacy policy reviewed by the agency (and ideally a qualified adviser)
- [ ] Sample articles and example case studies replaced or kept clearly labelled

---

## 4. Customise

### 4.1 Settings in `config.js`
Open `assets/js/config.js`. Every setting has a comment. Change only the text between quotes.

### 4.2 Contact details, social links and the domain also appear in HTML
For search engines, contact details and URLs are written directly into the HTML (and then refreshed from `config.js` by JavaScript). To update them everywhere at once:

1. In VS Code press **Ctrl + Shift + H** (Windows/Linux) or **Cmd + Shift + H** (Mac) to open **Replace in Files**.
2. Search for the old value, for example `https://your-site.vercel.app`.
3. Type the new value, for example `https://www.ttsetdigital.com`.
4. Click **Replace All** and review the changes.

Repeat for `info@ttsetglobal.com` and social URLs such as `https://www.linkedin.com/`, if needed.

### 4.3 Brand colours and fonts
Edit the variables at the top of `assets/css/style.css`:

```css
:root {
  --brand-primary: #047857;   /* emerald green */
  --brand-accent:  #facc15;   /* warm yellow  */
  --color-text:    #1f2933;   /* charcoal     */
  ...
}
```

If you change `--brand-primary`, also update `--bs-primary-rgb` (the same colour in R, G, B numbers) so Bootstrap components match. Keep enough contrast: white text needs a dark enough background. You can check with a free contrast checker such as the WebAIM Contrast Checker.

### 4.4 Text and pages
Edit the HTML files directly. Each page has:
- one `<h1>`;
- a unique `<title>` and `<meta name="description">`;
- a `<link rel="canonical">`, Open Graph and X (Twitter) tags;
- a JSON-LD structured-data block in `<head>`.

**If you change visible content (for example an FAQ answer), also update the matching JSON-LD text in the same page,** because structured data must match what visitors see.

### 4.5 Add a new article
1. Copy an existing file in `articles/` and rename it, for example `articles/whatsapp-marketing-tips.html`.
2. Update: `<title>`, meta description, canonical URL, `og:url`, `article:published_time`, the JSON-LD `Article` block (headline, description, dates, URL) and the `BreadcrumbList`.
3. Update the visible title, date, summary and article body. Keep `data-article-body` and set `data-article-title="…"` so scroll tracking works.
4. Add a card for it on `insights.html` (and optionally the home page).
5. Add the URL to `sitemap.xml`.

### 4.6 Add or rename a service
Services appear in: `services.html` (section with `id` and `data-service-section`), the contact-form `<select>` in `contact.html` (option `value` must match the `?service=` value in enquiry links), home-page featured cards, the footer, and the JSON-LD `ItemList` in `services.html`.

---

## 5. How tracking works (summary)

1. `config.js` and `consent.js` load first in `<head>` on every page.
2. `consent.js` sets **Consent Mode defaults to `denied`** and adds page details (`page_type`, `content_group`) to the `dataLayer`.
3. In **basic** consent mode (default), **GTM is not loaded until the visitor clicks “Accept analytics”**. On later pages the saved choice is applied automatically.
4. `tracking.js` and `contact-form.js` push custom events (for example `cta_click`, `generate_lead`) to the `dataLayer`.
5. In GTM, a Google tag and one GA4 event tag forward these events to GA4.
6. **No personal information** (names, emails, phone numbers, messages, form values) is ever pushed. `tracking.js` also has a guard that drops blocked keys and redacts anything that looks like an email or phone number.

Full details, the event list and step-by-step GTM setup: **[`GA4-GTM-GUIDE.md`](GA4-GTM-GUIDE.md)**.

---

## 6. SEO, GEO and AEO foundations included

- Unique titles and meta descriptions; one H1 per page; logical heading order
- Canonical URLs, Open Graph and X card metadata, and a 1200×630 social image (`assets/images/og-image.jpg`)
- `sitemap.xml` and `robots.txt`
- JSON-LD: `Organization` (all pages), `WebSite` (home), `BreadcrumbList` (inner pages), `FAQPage` (pages with visible FAQs), `ItemList` of `Service` (services), `Article` (articles), `Blog`, `AboutPage`, `ContactPage`
- Visible FAQ sections with concise answers; consistent agency name, location and contact details on every page
- Descriptive alt text; fast, self-hosted assets with no render-blocking third parties

> Structured data and these practices **do not guarantee** rich results, rankings or AI citations. Validate structured data after deployment with Google's **Rich Results Test** and the **Schema Markup Validator** (validator.schema.org).

**Before publishing:** replace the domain (§4.2), check each page title and description, update `sitemap.xml` `<lastmod>` dates when pages change, and, once you have real social profiles, add them to the `Organization` object in each page's JSON-LD, for example `"sameAs": ["https://www.linkedin.com/company/your-page"]` (remember the comma before it).

---

## 7. Accessibility and performance

- Skip link, visible keyboard focus, labelled form fields, `aria-invalid` and live status messages
- The consent banner is keyboard-accessible; “Cookie settings” moves focus into it
- `prefers-reduced-motion` disables animations; content stays visible without JavaScript
- Colour contrast follows WCAG AA for text on the main backgrounds
- Images have width and height set (no layout shift); below-the-fold images lazy-load
- Bootstrap, icons and font are self-hosted (no third-party requests before consent)

---

## 8. What was tested (and what needs your accounts)

Automated browser tests (Playwright, Chromium) were run locally against all 11 pages at mobile (375px), tablet (768px) and desktop (1366px) widths:

- ✅ No JavaScript errors, no failed requests, no broken images, no horizontal scrolling
- ✅ Every internal link and `#anchor` resolves
- ✅ One H1 per page; titles, descriptions, canonical URLs; JSON-LD parses on every page
- ✅ All images have alt text; all form fields have labels; skip link is the first Tab stop; mobile menu works by keyboard
- ✅ Consent: banner shown on first visit; Consent Mode default `denied`; **no GTM request before consent** (basic mode); GTM loads after “Accept”; choice remembered; “Cookie settings” re-opens the banner; GTM not loaded after “Reject”
- ✅ Events: `cta_click`, `nav_click`, `service_card_click`, `service_view`, `service_enquiry_click`, `email_click` (address redacted), `social_click`, `document_download`, `faq_open`, `article_scroll` (25/50/75/100 once each), and one event per click
- ✅ Form (with Formspree **simulated**): validation messages and focus; pre-selected service from `?service=`; success → `generate_lead` fired **once and only after success**; server error (422) and network error → `contact_form_error`, no `generate_lead`; placeholder endpoint → friendly “not connected” message
- ✅ **No name, email, company or message text found anywhere in the dataLayer** after form tests
- ✅ Reduced motion and no-JavaScript: all content visible

**Requires your own accounts (not tested live):** real Formspree delivery, a real GTM container, GA4 data collection, GTM Preview/Tag Assistant, DebugView, key events, Vercel deployment and custom domain. Follow the two guides to complete and verify these.

---

## 9. Licences and credits

- Bootstrap 5.3.3 and Bootstrap Icons 1.11.3: MIT licence (`assets/vendor/*/LICENSE`)
- Plus Jakarta Sans: SIL Open Font Licence (`assets/fonts/LICENSE-plus-jakarta-sans.txt`)
- Illustrations, logo and copy: created for this project

**Disclaimer:** case studies on the home page are **illustrative examples**, not real client results. Articles are **sample content**. The privacy policy is a **sample that the agency must review** before publishing. The consent banner alone does not guarantee legal compliance.
