# GA4 + Google Tag Manager: Setup, Consent, Testing and Demonstration Guide

This guide explains, step by step, how to connect the TTSET Digital website to **Google Analytics 4 (GA4)** using **Google Tag Manager (GTM)**, how consent works, how to test everything and how to use the website for live demonstrations.

> **Note:** Google regularly renames menus and buttons. If a label in this guide does not match what you see, look for the closest equivalent or search Google's help centre for the feature name (for example “GA4 DebugView”).

---

## Contents

- [0. Key terms](#0-key-terms)
- [1. How the pieces fit together](#1-how-the-pieces-fit-together)
- [2. Create a Google Analytics account and GA4 property](#2-create-a-google-analytics-account-and-ga4-property)
- [3. Create a web data stream and find the measurement ID](#3-create-a-web-data-stream-and-find-the-measurement-id)
- [4. Create a Google Tag Manager account and container](#4-create-a-google-tag-manager-account-and-container)
- [5. Add the GTM container ID to the website](#5-add-the-gtm-container-id-to-the-website)
- [6. Event reference: what the website sends](#6-event-reference-what-the-website-sends)
- [7. Avoid duplicates: enhanced measurement vs custom events](#7-avoid-duplicates-enhanced-measurement-vs-custom-events)
- [8. Configure GTM: variables, triggers and tags](#8-configure-gtm-variables-triggers-and-tags)
- [9. Register custom dimensions in GA4](#9-register-custom-dimensions-in-ga4)
- [10. Test with GTM Preview, Tag Assistant and DebugView](#10-test-with-gtm-preview-tag-assistant-and-debugview)
- [11. Publish the container and verify live data](#11-publish-the-container-and-verify-live-data)
- [12. Mark a successful enquiry as a key event](#12-mark-a-successful-enquiry-as-a-key-event)
- [13. Create a basic exploration and report](#13-create-a-basic-exploration-and-report)
- [14. Consent and privacy](#14-consent-and-privacy)
- [15. Formspree contact form setup](#15-formspree-contact-form-setup)
- [16. Demonstration exercises](#16-demonstration-exercises)
- [17. Common mistakes and troubleshooting](#17-common-mistakes-and-troubleshooting)

---

## 0. Key terms

| Term | Meaning |
|------|---------|
| **GA4** | Google Analytics 4, Google's free analytics tool. It collects **events** (things visitors do). |
| **Measurement ID** | The ID of a GA4 web data stream, in the format `G-XXXXXXXXXX`. |
| **GTM** | Google Tag Manager, a free tool for managing tracking code (“tags”) without editing the website for every change. |
| **Container ID** | The ID of a GTM container, in the format `GTM-XXXXXXX`. |
| **Tag** | Code that GTM runs, for example “send an event to GA4”. |
| **Trigger** | The rule that says *when* a tag runs, for example “when the event `cta_click` happens”. |
| **Variable** | A value GTM can read, for example the `button_text` of a click. |
| **dataLayer** | A JavaScript list on the page where the website writes events and details for GTM to read. |
| **Event parameter** | Extra detail sent with an event, for example `service_name`. |
| **Key event** | An event that matters to the business (GA4's newer name for a “conversion”). |
| **Consent Mode** | Google's system for telling its tags whether the visitor has allowed analytics or advertising storage. |

---

## 1. How the pieces fit together

```
Visitor clicks "Get a Free Consultation"
        │
        ▼
tracking.js  ──push──►  dataLayer: { event: 'cta_click', button_text: 'Get a Free Consultation', cta_location: 'hero', ... }
        │
        ▼
Google Tag Manager (loaded only after "Accept analytics")
   Trigger "CE - GA4 custom events" matches cta_click
   Tag "GA4 - Event - custom events" sends it to GA4
        │
        ▼
GA4 property (G-XXXXXXXXXX) → DebugView (seconds) → Realtime (minutes) → Reports (up to 24–48 hours)
```

- The **GTM container snippet** is on every page (it is loaded by `assets/js/consent.js`, using the ID in `assets/js/config.js`).
- The **GA4 measurement ID is configured inside GTM only**. There is **no hard-coded GA4 tag** in the HTML, which prevents duplicate tracking.

---

## 2. Create a Google Analytics account and GA4 property

1. Go to <https://analytics.google.com> and sign in with a Google account (preferably a business account, not a personal one).
2. Click **Start measuring** (or **Admin → Create → Account** if you already use Analytics).
3. **Account name:** `TTSET Digital`. Review the data-sharing settings and click **Next**.
4. **Property name:** `TTSET Digital Website`.
   **Reporting time zone:** `(GMT+01:00) Africa/Lagos` or the closest option for Cameroon (West Africa Time).
   **Currency:** `Central African CFA Franc (XAF)`, if listed.
5. Enter your business details (industry, size) and objectives, then accept the terms.

---

## 3. Create a web data stream and find the measurement ID

1. After creating the property, choose the platform **Web**.
2. **Website URL:** your Vercel URL, for example `ttset-digital.vercel.app` (you can change it later). **Stream name:** `TTSET website`.
3. Leave **Enhanced measurement** on for now; you will adjust it in [section 7](#7-avoid-duplicates-enhanced-measurement-vs-custom-events).
4. Click **Create stream**.
5. Copy the **Measurement ID** at the top right of the stream details, for example `G-AB12CD34EF`.
   You can find it again at **Admin → Data collection and modification → Data streams → (your stream)**.

> ⚠️ Google will show “installation instructions” with a `gtag.js` code snippet. **Do not paste that snippet into the website.** We install GA4 through GTM instead.

**Recommended extra settings (Admin):**
- **Data retention:** Admin → Data collection and modification → Data retention → set event data retention to **14 months** (the default is 2 months), so explorations can look further back.
- **Internal traffic:** optionally define your office IP address as internal traffic and create a filter, so staff visits are excluded.

---

## 4. Create a Google Tag Manager account and container

1. Go to <https://tagmanager.google.com> and sign in.
2. Click **Create account**.
3. **Account name:** `TTSET Digital`. **Country:** Cameroon.
4. **Container name:** your domain, for example `ttset-digital.vercel.app`. **Target platform:** **Web**.
5. Click **Create** and accept the terms.
6. GTM shows two code snippets. **You do not need to paste them**: the website already contains the official snippet in `assets/js/consent.js`. Just copy the **container ID** (`GTM-XXXXXXX`) shown at the top of the workspace.

---

## 5. Add the GTM container ID to the website

1. Open `assets/js/config.js` in VS Code.
2. Replace the placeholder:

   ```js
   gtmId: 'GTM-XXXXXXX',     // before
   gtmId: 'GTM-AB12CDE',     // after (your real ID)
   ```

3. Save, commit and push (see `GITHUB-VERCEL-GUIDE.md`). Vercel redeploys automatically.

**Where is the GTM snippet?** Each HTML page loads, at the very top of `<head>`:

```html
<script src="assets/js/config.js"></script>   <!-- settings, including gtmId -->
<script src="assets/js/consent.js"></script>  <!-- consent defaults + official GTM snippet -->
```

`consent.js` contains the standard GTM `<head>` snippet. It runs **after** Consent Mode defaults are set and, in basic mode, **only after the visitor accepts analytics**. The GTM `<noscript>` iframe is included in each page **as a comment only**, because GA4 cannot run without JavaScript and loading it would bypass consent.

> While `gtmId` is still `GTM-XXXXXXX`, the site does **not** request GTM. The dataLayer and the event viewer (`?tracking_debug=1`) still work, so you can demonstrate events before creating accounts.

---

## 6. Event reference: what the website sends

### 6.1 Page information (no event name)

On every page, before GTM loads, `consent.js` pushes:

```js
{ page_type: 'home', content_group: 'Home' }
```

`page_type` values: `home`, `about`, `services`, `ai`, `insights`, `article`, `contact`, `legal`, `error`.

### 6.2 Page views

Page views are sent **automatically by the Google tag** (event `page_view`) when it loads. The website does **not** push a custom `page_view` event, so there is no duplicate.

### 6.3 Custom events (from `tracking.js` and `contact-form.js`)

Every custom event also includes `page_location` (the page URL **without** query string).

| Event name | When it fires | Parameters |
|-----------|---------------|------------|
| `cta_click` | Click on a main call-to-action (e.g. “Get a Free Consultation”, “Explore Our Services”, “Start Your Digital Growth”) | `button_text`, `link_url`, `cta_location` (`header`, `hero`, `cta-band`, `services-section`, `demo-panel`, `article-end`, …) |
| `nav_click` | Click on a header or footer navigation link | `link_text`, `link_url`, `nav_location` (`header` / `footer`) |
| `service_card_click` | Click on a service card (“Learn more”) on the home page | `service_name`, `link_url` |
| `service_view` | A service section is at least 50% visible on `services.html` (once per service per page view) | `service_name` |
| `service_enquiry_click` | Click on an “Enquire about …” button | `service_name`, `button_text`, `link_url` |
| `contact_form_start` | First interaction with the contact form | `form_name` (`contact_form`) |
| `generate_lead` | **Formspree confirmed a successful submission** (HTTP 2xx) | `form_name`, `form_location` (`contact_page`) |
| `contact_form_error` | Validation error, Formspree error, network error or missing configuration | `form_name`, `error_type` (`validation`, `server_<status>`, `network`, `not_configured`) |
| `email_click` | Click on an email (`mailto:`) link | `contact_method` (`email`), `link_url` (always `mailto`), `link_location` |
| `phone_click` | Click on a telephone (`tel:`) link, **only if a phone number is configured** | `contact_method` (`phone`), `link_url` (always `tel`), `link_location` |
| `social_click` | Click on a social media profile link | `social_network` (`linkedin`, `facebook`, `instagram`, `x`), `link_url`, `link_location` |
| `outbound_click` | Click on a link to another website (not social, not email) | `link_url`, `link_domain`, `link_text` |
| `document_download` | Click on a downloadable file (`.pdf`, `.csv`, `.xlsx`, `.docx`, `.zip`, …) | `file_name`, `file_extension`, `link_url` |
| `article_scroll` | Visitor has read 25%, 50%, 75% and 100% of an **article body** (once each) | `article_title`, `percent_scrolled` (25/50/75/100) |
| `article_engaged` | 30 seconds on an article with the browser tab visible | `article_title`, `engagement_seconds` (30) |
| `faq_open` | An FAQ question is expanded | `faq_question`, `faq_section` (`home`, `services`, `ai`, `contact`) |
| `consent_update` | Visitor accepts or rejects analytics | `analytics_consent` (`granted` / `denied`). **For GTM triggers only; do not send to GA4.** |

**Why `generate_lead`?** It is one of GA4's *recommended* event names for lead generation, so GA4 understands its meaning. It fires **only** after Formspree returns a success response, never on a click of the “Send” button.

### 6.4 Personal information: what is never sent

- No names, email addresses, telephone numbers, company names, messages or any other form field values.
- `mailto:` and `tel:` links are sent as just `mailto` / `tel`.
- Query strings are stripped from URLs.
- `tracking.js` drops keys such as `name`, `email`, `phone`, `message`, `company` and replaces any value that looks like an email or phone number with `[redacted]`.
- The selected **service of interest** in the form is also **not** sent, to follow a strict “no form values” rule.

A downloadable version of this table is in `downloads/ga4-tracking-plan.csv`.

---

## 7. Avoid duplicates: enhanced measurement vs custom events

GA4 **enhanced measurement** collects some events automatically. Some overlap with this website's custom events. Use these recommended settings:

**GA4 → Admin → Data streams → (your web stream) → Enhanced measurement → ⚙ (gear icon)**

| Enhanced measurement option | Automatic event | Recommended | Why |
|---|---|---|---|
| Page views | `page_view` | **ON** | The only source of page views. Under advanced settings, “page changes based on browser history events” can stay on or off; this is not a single-page app. |
| Scrolls | `scroll` (90% of **whole page**, once) | **ON** | Different from `article_scroll` (article body, 25/50/75/100, articles only). Both can coexist; just be clear which you report on. |
| Outbound clicks | `click` (with `outbound: true`) | **OFF** | Replaced by `outbound_click` and `social_click`, which have clearer names and parameters. |
| Site search | `view_search_results` | OFF | The site has no search. |
| Form interactions | `form_start`, `form_submit` | **OFF** | Overlaps with `contact_form_start`, and `form_submit` can fire even when the submission **fails**. Use `generate_lead` instead. |
| Video engagement | `video_start`, … | OFF / doesn't matter | No embedded videos. |
| File downloads | `file_download` | **OFF** | Replaced by `document_download`. |

> **Rule of thumb:** for each user action, have **one** event in GA4. If you prefer enhanced measurement for outbound clicks or downloads, keep it **on** and simply **remove** `outbound_click` / `document_download` from the GTM trigger regex in section 8.3.

---

## 8. Configure GTM: variables, triggers and tags

Work in your GTM container's **Default Workspace**.

### 8.1 Data Layer Variables

Go to **Variables → User-Defined Variables → New**. For each row below:
- Click **Variable Configuration → Data Layer Variable**
- **Data Layer Variable Name:** the exact name in the first column (case-sensitive)
- **Data Layer Version:** Version 2
- **Name the variable:** `DLV - <name>` (for example `DLV - button_text`), then **Save**

| Data Layer Variable Name | Used by |
|---|---|
| `page_type` | Google tag (optional) |
| `content_group` | Google tag |
| `page_location` | all events (optional, see note) |
| `button_text` | `cta_click`, `service_enquiry_click` |
| `cta_location` | `cta_click` |
| `link_url` | several |
| `link_text` | `nav_click`, `outbound_click` |
| `link_domain` | `outbound_click` |
| `link_location` | `email_click`, `phone_click`, `social_click` |
| `nav_location` | `nav_click` |
| `service_name` | service events |
| `form_name` | form events |
| `form_location` | `generate_lead` |
| `error_type` | `contact_form_error` |
| `contact_method` | `email_click`, `phone_click` |
| `social_network` | `social_click` |
| `file_name` | `document_download` |
| `file_extension` | `document_download` |
| `article_title` | `article_scroll`, `article_engaged` |
| `percent_scrolled` | `article_scroll` |
| `engagement_seconds` | `article_engaged` |
| `faq_question` | `faq_open` |
| `faq_section` | `faq_open` |

> **Tip:** each push from `tracking.js` resets every parameter it does not use to `undefined`. This stops GTM from “remembering” a value from an earlier event (for example `service_name` appearing on a later `cta_click`). GA4 tags do not send parameters whose value is `undefined`.

> **Note on `page_location`:** GA4 collects `page_location` automatically. Mapping it is optional; if you map it, GA4 receives the cleaned version without query strings. Campaign UTM parameters are still read by the Google tag at page load, so campaign attribution is not affected.

Also enable the built-in variable **Event**: **Variables → Built-In Variables → Configure → tick “Event”** (it is usually enabled by default).

### 8.2 Google tag (sends page views)

1. **Tags → New**. Name: `Google tag - GA4`.
2. **Tag Configuration → Google Tag**.
3. **Tag ID:** your measurement ID `G-XXXXXXXXXX`.
4. Under **Configuration settings** (or “Configuration parameters”), add a row:
   - Parameter: `content_group` → Value: `{{DLV - content_group}}`
5. **Triggering:** `Initialization - All Pages` (recommended for the Google tag; `All Pages` also works).
6. **Save**.

This tag sends `page_view` automatically. **Do not create another `page_view` tag.**

### 8.3 One trigger for all custom events

1. **Triggers → New**. Name: `CE - GA4 custom events`.
2. **Trigger Configuration → Custom Event**.
3. **Event name:** paste exactly:

   ```
   ^(cta_click|nav_click|service_card_click|service_view|service_enquiry_click|contact_form_start|generate_lead|contact_form_error|email_click|phone_click|social_click|outbound_click|document_download|article_scroll|article_engaged|faq_open)$
   ```

4. Tick **Use regex matching**.
5. **This trigger fires on:** All Custom Events. **Save**.

(`consent_update` is deliberately **not** in the list.)

### 8.4 One GA4 event tag for all custom events

1. **Tags → New**. Name: `GA4 - Event - custom events`.
2. **Tag Configuration → Google Analytics → Google Analytics: GA4 Event**.
3. **Measurement ID:** `G-XXXXXXXXXX` (the same ID).
4. **Event Name:** `{{Event}}` (this reuses the dataLayer event name, so one tag handles every event).
5. **Event Parameters:** add one row per parameter. The left column is the parameter name; the right column is the variable:

   | Event parameter | Value |
   |---|---|
   | `button_text` | `{{DLV - button_text}}` |
   | `cta_location` | `{{DLV - cta_location}}` |
   | `link_url` | `{{DLV - link_url}}` |
   | `link_text` | `{{DLV - link_text}}` |
   | `link_domain` | `{{DLV - link_domain}}` |
   | `link_location` | `{{DLV - link_location}}` |
   | `nav_location` | `{{DLV - nav_location}}` |
   | `service_name` | `{{DLV - service_name}}` |
   | `form_name` | `{{DLV - form_name}}` |
   | `form_location` | `{{DLV - form_location}}` |
   | `error_type` | `{{DLV - error_type}}` |
   | `contact_method` | `{{DLV - contact_method}}` |
   | `social_network` | `{{DLV - social_network}}` |
   | `file_name` | `{{DLV - file_name}}` |
   | `file_extension` | `{{DLV - file_extension}}` |
   | `article_title` | `{{DLV - article_title}}` |
   | `percent_scrolled` | `{{DLV - percent_scrolled}}` |
   | `engagement_seconds` | `{{DLV - engagement_seconds}}` |
   | `faq_question` | `{{DLV - faq_question}}` |
   | `faq_section` | `{{DLV - faq_section}}` |

6. **Triggering:** `CE - GA4 custom events`.
7. **Save**.

> **Alternative (more tags, easier to read):** create one GA4 Event tag per event, each with a fixed event name (for example `generate_lead`), only the parameters that event uses, and a Custom Event trigger for that single name. Both approaches produce the same data. The single-tag approach is quicker to set up and maintain.

### 8.5 Consent settings in GTM

- **Admin → Container Settings → Additional Settings → tick “Enable consent overview”**. Then the **Tags** page shows a shield icon to review consent per tag.
- Google tags (the Google tag and GA4 event tags) have **built-in consent checks** for `analytics_storage`. You do not need extra consent settings on them.
- If you later add **non-Google** tags (for example a Facebook/Meta Pixel), set **Additional consent checks** on those tags (for example require `ad_storage`) and update the banner, privacy policy and `consent.js` to ask for advertising consent. **This website does not include advertising or remarketing tags by default.**

---

## 9. Register custom dimensions in GA4

GA4 receives custom parameters immediately, but to **see them in reports and explorations** you must register them as **custom dimensions**.

**GA4 → Admin → Data display → Custom definitions → Create custom dimension.** For each row: Scope **Event**, the dimension name, and the event parameter (exactly as written).

| Dimension name | Event parameter |
|---|---|
| Button text | `button_text` |
| CTA location | `cta_location` |
| Nav location | `nav_location` |
| Link location | `link_location` |
| Service name | `service_name` |
| Form name | `form_name` |
| Form error type | `error_type` |
| Contact method | `contact_method` |
| Social network | `social_network` |
| Article title | `article_title` |
| Article scroll % | `percent_scrolled` |
| FAQ question | `faq_question` |
| FAQ section | `faq_section` |

`link_url`, `link_text`, `link_domain`, `file_name` and `file_extension` usually already exist as built-in GA4 dimensions (“Link URL”, “Link text”, “Link domain”, “File name”, “File extension”), so you normally do not need to register them. `content_group` appears as the built-in **Content group** dimension.

> Custom dimensions only show data **from the moment they are created**; they are not applied to earlier data. Standard GA4 properties have a limit on event-scoped custom dimensions (50 at the time of writing).

---

## 10. Test with GTM Preview, Tag Assistant and DebugView

### 10.1 GTM Preview (Tag Assistant)
1. In GTM click **Preview** (top right).
2. Enter your website URL (the Vercel URL, or `http://localhost:8080` / your Live Server address) and click **Connect**. A new tab opens with the website and a “Tag Assistant Connected” badge.
3. **Important:** click **“Accept analytics”** in the cookie banner. In basic consent mode, GTM is **not loaded** until you accept, so Tag Assistant will not connect before that. If it says it cannot connect, accept analytics and reload the page.
4. In the Tag Assistant tab you will see a timeline of events on the left (`Consent`, `Initialization`, `Container Loaded`, `cta_click`, …).
5. Click an event to see:
   - **Tags:** which tags *fired* and which did *not*;
   - **Variables:** the values of your `DLV - …` variables;
   - **Data Layer:** the exact push from the website.
6. Check that `Google tag - GA4` fired on Initialization, and `GA4 - Event - custom events` fired on each custom event.

### 10.2 Tag Assistant (standalone)
You can also use <https://tagassistant.google.com>. **Add domain**, enter your URL, and it shows the same debug view. It also shows **consent states** for each event (Consent tab), which is useful to confirm `analytics_storage: granted` after accepting.

### 10.3 GA4 DebugView
1. While GTM Preview is running, open **GA4 → Admin → Data display → DebugView**.
2. Your device appears in the **Debug device** list (top left). Events arrive in the timeline within a few seconds.
3. Click an event (for example `cta_click`) to see its parameters.

> DebugView is the best place for **immediate** testing. Standard reports can take **24–48 hours**, and Realtime can take a few minutes.

---

## 11. Publish the container and verify live data

1. In GTM, click **Submit** (top right).
2. **Version name:** `v1 - GA4 + custom events`. Description: what you changed.
3. Click **Publish**.
4. Open the live website in a normal browser window (not Preview), accept analytics and click around.
5. In GA4 open **Reports → Realtime overview** (or **Realtime pages**). You should see yourself as an active user and your events in the “Event count by Event name” card within a few minutes.

> Until you **publish**, changes work only in Preview mode. Every later change in GTM also needs **Submit → Publish**.

---

## 12. Mark a successful enquiry as a key event

1. **GA4 → Admin → Data display → Events**.
2. Find `generate_lead` (it appears after GA4 has received it at least once; send a successful test enquiry first).
3. Click the **star** (“Mark as key event”).

If the event does not appear yet, use **Admin → Data display → Key events → New key event** and type `generate_lead` exactly.

Optional: you can give the key event a **default value** (for example an estimated value per enquiry in XAF) for reporting. Use a realistic internal estimate and do not present it as revenue.

---

## 13. Create a basic exploration and report

### 13.1 Free-form exploration: enquiries by channel
1. **Explore → Free form**.
2. **Dimensions (+):** `Session default channel group`, `Event name`, `Page path and screen class`, `Service name` (custom dimension).
3. **Metrics (+):** `Event count`, `Key events`, `Active users`.
4. Drag **Session default channel group** to **Rows**, and **Event count** + **Key events** to **Values**.
5. **Filters:** Event name **exactly matches** `generate_lead`.
6. Result: which channels (Organic Search, Organic Social, Email, Direct, …) bring successful enquiries.

### 13.2 Funnel exploration: contact form
1. **Explore → Funnel exploration**.
2. Steps:
   1. `page_view` where **Page path** contains `/contact`
   2. `contact_form_start`
   3. `generate_lead`
3. Result: how many visitors view the contact page, start the form and finish it. A big drop between steps 2 and 3 suggests the form needs simplifying (check `contact_form_error` by `error_type`).

### 13.3 Which services interest people?
Free form with **Rows:** `Service name`, **Columns:** `Event name`; **Values:** `Event count`; **Filter:** event name matches regex `service_view|service_card_click|service_enquiry_click`.

### 13.4 Content engagement
Free form with **Rows:** `Article title`, **Columns:** `Article scroll %`, **Values:** `Event count`; **Filter:** event name = `article_scroll`.

> Explorations may apply **thresholds** (hiding small numbers) when Google signals are enabled or data volumes are low. This is normal for new sites.

---

## 14. Consent and privacy

### 14.1 What this website implements

- **Google Consent Mode v2**, using the recommended `gtag('consent', 'default', …)` and `gtag('consent', 'update', …)` APIs (in `assets/js/consent.js`).
- **Defaults, set before GTM loads:** `analytics_storage`, `ad_storage`, `ad_user_data`, `ad_personalization`, `functionality_storage` and `personalization_storage` = **denied**; `security_storage` = granted; `wait_for_update: 500`. Also `ads_data_redaction: true` and `url_passthrough: false`.
- **Banner:** “Accept analytics”, “Reject analytics” and a link to the privacy policy. **“Cookie settings”** in every footer and a button on the privacy page re-open the banner at any time.
- **Accept** → `analytics_storage: granted`. **Advertising consent is never granted**, because no advertising tags are used.
- The choice is stored in `localStorage` (`ttset_consent`) with a version number. Increase `consentVersion` in `config.js` to ask everyone again.

### 14.2 Basic or advanced consent mode?

This website uses **basic consent mode by default** (`consentMode: 'basic'` in `config.js`).

| | **Basic** (default) | **Advanced** (optional) |
|---|---|---|
| Before consent | GTM and GA4 are **not loaded**. **No data is sent to Google.** | GTM loads; Google tags send **cookieless pings** (no analytics cookies) with consent state `denied`. |
| After accept | GTM loads, consent updated to `granted`, GA4 collects normally. | Consent updated to `granted`, GA4 collects normally. |
| After reject | Nothing is loaded. | Cookieless pings continue. |
| GA4 modelling | No behavioural modelling for non-consenting visitors. | GA4 may model some behaviour of non-consenting visitors (if eligibility thresholds are met). |
| Privacy | Most conservative. | More data, more regulatory considerations. |

To switch, set `consentMode: 'advanced'` in `config.js`. Review your privacy policy and legal requirements first.

**Events pushed before consent:** the dataLayer exists from the first moment, so events (for example `cta_click`) are queued locally in the browser. In basic mode **nothing leaves the browser before consent**, because GTM is not loaded. If a visitor accepts on the **same page**, GTM reads the existing queue when it loads; earlier events in that queue are processed in order, with the consent state that applied when they were pushed. Events from earlier pages are never sent. For clean demonstrations, accept analytics first and then perform the exercise.

**Reject after accept:** the website immediately sends `consent update → analytics_storage: denied`, so Google tags stop using analytics storage. GTM is not loaded on later pages. Cookies already set remain until the visitor deletes them in the browser (explained in the privacy policy).

### 14.3 Limitations

- **The banner alone does not guarantee legal compliance.** Requirements differ by country and audience (for example data protection law in Cameroon, or the EU GDPR for EU visitors). The agency must review its obligations and the privacy policy.
- If storage is blocked (some private browsing modes), the choice lasts only for the current page, so the banner may appear again.
- Ad blockers and some browsers block GTM/GA4 entirely; GA4 will therefore under-count real visitors.
- Before adding **advertising or remarketing** tags (Google Ads, Meta Pixel, etc.), you must add an advertising consent option to the banner, update `consent.js` to grant `ad_storage`, `ad_user_data` and `ad_personalization` only with that consent, configure consent checks in GTM and update the privacy policy.

---

## 15. Formspree contact form setup

1. **Create an account:** go to <https://formspree.io> and sign up (a free plan is available; check the current plan limits on their pricing page).
2. **Create a form:** click **+ New Form**. Name: `TTSET website contact`. Choose the email address that should receive enquiries (for example `info@ttsetglobal.com`; you may need to verify it).
3. **Find the endpoint:** open the form and go to its **Integration** tab. Copy the endpoint, for example `https://formspree.io/f/xyzabcde`.
4. **Replace the placeholder:** in `assets/js/config.js`:

   ```js
   formspreeEndpoint: 'https://formspree.io/f/xyzabcde',
   ```

   (The form ID is **not secret**. It is designed to be public. Never put a Formspree **API key** in the website.)
5. **Recommended Formspree settings:**
   - **Restrict to domain** (if available): your production domain, to reduce spam from other sites. Remember this may block tests from `localhost`.
   - **reCAPTCHA:** this form is submitted with JavaScript (AJAX). If Formspree's default reCAPTCHA is enabled for the form, AJAX submissions may be rejected. If you see an error mentioning reCAPTCHA, disable it in the form settings. The website already includes a hidden `_gotcha` spam-trap field.
6. **Test an enquiry:** open `contact.html` on the live site, fill in all fields, tick the consent box and click **Send enquiry**. You should see a green “Thank you…” message, and the email should arrive in your inbox (check spam the first time). Formspree may ask you to confirm the first submission.
7. **Verify the GA4 event:** with GTM Preview or DebugView open (and analytics accepted), the successful test should show `contact_form_start` and then **`generate_lead`** (with `form_name = contact_form`). A failed attempt shows `contact_form_error` with an `error_type`, and **no** `generate_lead`.

> **Formspree events need a correctly configured endpoint.** While the placeholder `YOUR_FORM_ID` is in place, the form shows “The form is not connected yet” and only `contact_form_error` (`error_type: not_configured`) is pushed.

---

## 16. Demonstration exercises

Before each exercise: open GTM **Preview** (or GA4 **DebugView**) and **accept analytics** in the banner. For a quick demonstration without accounts, add `?tracking_debug=1` to the page address to open the on-page event viewer.

### Exercise 1: A visitor opens the homepage and views a service
- **Visitor does:** opens the home page, clicks **“Learn more”** on the *GA4 and marketing analytics* card, then scrolls through the services page.
- **Expected events:** `page_view` (home) → `service_card_click` (`service_name: GA4 and marketing analytics`) → `page_view` (services) → `service_view` (once for each service section that becomes visible, including `GA4 and marketing analytics`).
- **Where to check:** GTM Preview: select each event and look at *Tags fired* and *Data Layer*. GA4: DebugView, then later **Reports → Engagement → Events** and an exploration by **Service name**.
- **What the agency learns:** which services attract attention on the home page and which are actually read on the services page, which helps decide what to feature and which service pages need better content.

### Exercise 2: A visitor clicks “Get a Free Consultation”
- **Visitor does:** clicks the yellow **Get a Free Consultation** button in the hero section.
- **Expected event:** `cta_click` with `button_text: Get a Free Consultation`, `cta_location: hero`, `link_url: …/contact.html`. Then `page_view` on the contact page.
- **Where to check:** GTM Preview (`cta_click` → *Variables*: `DLV - cta_location = hero`). GA4 DebugView → `cta_click` → parameters.
- **What the agency learns:** which CTA wording and which position (header vs hero vs page-end band) drive the most visits to the contact page, which is useful for A/B testing button text.

### Exercise 3: A visitor starts and successfully submits the contact form
- **Visitor does:** types in the *Full name* field (start), completes all fields, ticks consent and clicks **Send enquiry**.
- **Expected events:** `contact_form_start` (`form_name: contact_form`) on first input → after Formspree confirms success: **`generate_lead`** (`form_name: contact_form`, `form_location: contact_page`). If a field is invalid: `contact_form_error` (`error_type: validation`).
- **Where to check:** GTM Preview: `generate_lead` appears **only after** the green success message. GA4 DebugView: `generate_lead` is shown with a key-event flag once marked as a key event. Later: **Reports → Engagement → Key events**, and the funnel exploration in section 13.2.
- **What the agency learns:** the number of real enquiries, the form completion rate (`generate_lead ÷ contact_form_start`) and the channels that produce leads.
- **Note:** this exercise requires a working Formspree endpoint (section 15). Confirm also that **no name, email or message** appears in the Data Layer tab.

### Exercise 4: A visitor clicks an email or social media link
- **Visitor does:** clicks the email address in the footer, then the LinkedIn icon.
- **Expected events:** `email_click` (`contact_method: email`, `link_url: mailto`, `link_location: footer`) and `social_click` (`social_network: linkedin`, `link_url: https://www.linkedin.com/…`, `link_location: footer`).
- **Where to check:** GTM Preview → Data Layer tab (notice the email **address is not included**). GA4 DebugView.
- **What the agency learns:** how many visitors prefer direct email over the form, and which social networks visitors want to follow, which helps prioritise social channels.

### Exercise 5: A visitor reads an article and scrolls down the page
- **Visitor does:** opens *Insights → GA4 for Small Businesses*, reads slowly and scrolls to the end.
- **Expected events:** `page_view` → `article_scroll` at `percent_scrolled` 25, 50, 75 and 100 (`article_title: GA4 for Small Businesses: What to Measure First`) → `article_engaged` after 30 seconds → enhanced measurement `scroll` at 90% of the page (if enabled).
- **Where to check:** GTM Preview (four `article_scroll` events), GA4 DebugView, later an exploration by **Article title** × **Article scroll %**.
- **What the agency learns:** which topics are actually read (not just opened) and where readers stop, which guides content planning for SEO and AEO.

### Exercise 6 (bonus): A visitor downloads the tracking plan and opens an FAQ
- **Visitor does:** on the home page, clicks **Download the tracking plan (CSV)**, then expands an FAQ question.
- **Expected events:** `document_download` (`file_name: ga4-tracking-plan.csv`, `file_extension: csv`), `faq_open` (`faq_question: …`, `faq_section: home`).
- **What the agency learns:** interest in downloadable resources (lead magnets) and which customer questions are most common, which is valuable input for FAQ and AEO content.

### Exercise 7 (bonus): Consent behaviour
- **Visitor does:** opens the site in a private window and clicks **Reject analytics**.
- **Expected:** in basic mode, GTM Preview **cannot connect** and DebugView shows **nothing** for this visit. Click **Cookie settings** in the footer → **Accept analytics** → GTM loads and Tag Assistant shows `analytics_storage: granted`.
- **What the agency learns:** how consent affects data volume. GA4 numbers represent **consenting** visitors only, so trends matter more than absolute totals.

> **Reporting delays:** DebugView shows events within seconds; Realtime within minutes; standard reports and explorations can take **24–48 hours**.

---

## 17. Common mistakes and troubleshooting

| Problem | Likely cause | Fix |
|---|---|---|
| **Page views doubled** | GA4 installed twice (a `gtag.js` snippet in HTML **and** a GTM Google tag), or two Google tags in GTM, or a custom `page_view` tag. | Keep only **one** Google tag in GTM. Do not paste Google's `gtag.js` snippet into the HTML. |
| Events work in Preview but not on the live site | GTM container **not published**. | GTM → **Submit → Publish**. |
| Tag Assistant cannot connect | Analytics not accepted (basic mode), wrong GTM ID, ad blocker. | Accept analytics in the banner and reload; check `gtmId` in `config.js`; disable ad blockers for testing. |
| No data in GA4 at all | Wrong measurement ID in the Google tag; consent rejected; container unpublished. | Check `G-…` ID in GTM; test with DebugView; publish. |
| Events appear twice (`form_submit` + `generate_lead`, `click` + `outbound_click`) | Enhanced measurement overlaps custom events. | Follow the settings table in section 7. |
| A parameter is empty in reports | Not registered as a custom dimension, or registered after the data was collected, or a spelling mismatch. | Register it (section 9); check exact spelling; wait 24–48 h. |
| `generate_lead` never fires | Formspree endpoint still the placeholder; Formspree error (domain restriction, reCAPTCHA, unverified email). | Check the message under the form and `contact_form_error` → `error_type`; fix the Formspree settings. |
| Personal information in GA4 | Tags reading form fields, or personal data in URLs. | Never create variables that read form fields; never put emails or names in URLs or UTM parameters. Google's policies prohibit sending personally identifiable information to Analytics. |
| GA4 numbers lower than other tools | Consent rejections, ad blockers, browser privacy features. | Expected; compare trends over time. |
| Changes not visible on Vercel | Change not committed/pushed, or browser cache. | Push to GitHub, wait for the deployment, hard-refresh (`Ctrl + F5`). |
| Localhost visits polluting live data | Testing locally with the real container. | Use a separate GTM environment or GA4 internal-traffic filter, or test mainly with Preview/DebugView. |

---

### Quick reference

- **GTM ID:** `assets/js/config.js` → `gtmId`
- **GA4 ID:** GTM → Google tag → Tag ID
- **Events:** section 6 / `downloads/ga4-tracking-plan.csv`
- **Trigger regex:** section 8.3
- **Key event:** `generate_lead`
- **Event viewer:** add `?tracking_debug=1` to any URL
