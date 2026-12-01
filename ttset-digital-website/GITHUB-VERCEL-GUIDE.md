# Upload to GitHub and Deploy on Vercel: Beginner's Guide

This guide takes you from the project folder on your computer to a live website on Vercel, and shows how to publish updates later.

**What you will use**
- **Git:** version-control software on your computer. It records changes to your files.
- **GitHub:** a website that stores Git projects (“repositories”) online.
- **Vercel:** a hosting service that publishes your GitHub repository as a live website, and redeploys automatically every time you push changes.

> **Security:** never put passwords, access tokens or API keys in the project files. GitHub does **not** accept your account password for Git pushes; you sign in through the browser instead (explained below).

In the commands below, replace:
- `YOUR-USERNAME` → your GitHub username
- `ttset-digital-website` → your repository name (if you choose a different one)

---

## Part A: GitHub

### A1. Create a GitHub account (if needed)
1. Go to <https://github.com/signup>.
2. Enter your email, a strong password and a username (for example `ttsetdigital`).
3. Verify your email address.
4. Recommended: enable **two-factor authentication** (Settings → Password and authentication).

### A2. Create a new repository
1. Sign in to GitHub and click **+** (top right) → **New repository**.
2. **Repository name:** `ttset-digital-website`.
3. **Description:** `TTSET Digital agency website: GA4 and GTM demonstration`.
4. Choose **Public** or **Private** (both work with Vercel).
5. **Do not** tick “Add a README”, “.gitignore” or “license”; the project already has these.
6. Click **Create repository**. Keep the page open; it shows your repository URL:
   `https://github.com/YOUR-USERNAME/ttset-digital-website.git`

### A3. Install Git (if needed)
- **Windows:** download from <https://git-scm.com/download/win> and run the installer. The default options are fine (they include *Git Credential Manager*, which handles sign-in).
- **macOS:** open Terminal and run `git --version`. If Git is missing, macOS offers to install the developer tools; accept.
- **Linux (Ubuntu/Debian):** `sudo apt install git`

Check the installation in a terminal:

```bash
git --version
```

Then tell Git who you are (use the same email as your GitHub account, or your GitHub “noreply” address from GitHub → Settings → Emails):

```bash
git config --global user.name "Your Name"
```

```bash
git config --global user.email "you@example.com"
```

### A4. Configure your GitHub account in VS Code
1. Install VS Code from <https://code.visualstudio.com> if needed.
2. Click the **Accounts** icon (person silhouette, bottom-left of the Activity Bar).
3. Choose **Sign in with GitHub to use…** (or **Backup and Sync Settings → Sign in with GitHub**). Your browser opens. Sign in to GitHub and click **Authorize**.
4. Return to VS Code. Your GitHub username now appears under the Accounts icon.

VS Code can now push to GitHub without asking for a password or token.

### A5. Open the project in VS Code
1. **File → Open Folder…**
2. Select the `ttset-digital-website` folder (the one that contains `index.html`).
3. If asked “Do you trust the authors of the files in this folder?”, click **Yes, I trust the authors**.
4. Open the terminal: **Terminal → New Terminal** (or `` Ctrl + ` ``). Check you are in the right folder:

   ```bash
   ls
   ```

   (On Windows PowerShell `ls` also works.) You should see `index.html`, `assets`, `README.md`, etc.

> **If you received this project inside another repository** (for example in a sub-folder called `ttset-digital-website/`), copy **only that folder** to a new location on your computer (for example `Documents/ttset-digital-website`), and open that copy. If the copied folder contains a hidden `.git` folder, delete it first, so you start with a fresh history. Alternatively, see section B4 for deploying from a sub-folder.

### A6. Initialise Git in the project folder

```bash
git init
```

```bash
git branch -M main
```

### A7. Add and commit the files

```bash
git add .
```

```bash
git status
```

Check the list: you should **not** see `.env` files, passwords or `node_modules` (they are excluded by `.gitignore`).

```bash
git commit -m "Initial commit: TTSET Digital website with GA4/GTM demo"
```

### A8. Connect the local folder to the GitHub repository

```bash
git remote add origin https://github.com/YOUR-USERNAME/ttset-digital-website.git
```

Check it:

```bash
git remote -v
```

### A9. Push the website to GitHub

```bash
git push -u origin main
```

The first time, a browser window may open asking you to sign in to GitHub and authorise **Git Credential Manager** or **VS Code**. Approve it. **Never type your GitHub password into the terminal and never paste a token into project files.**

Refresh your repository page on GitHub; your files should now be there.

> **Alternative (no terminal):** in VS Code open **Source Control** (`Ctrl + Shift + G`) → **Initialize Repository** → type a message → **Commit** → **Publish Branch** → choose private/public. VS Code creates the GitHub repository and pushes for you.

### A10. Make changes and push updates later
1. Edit files in VS Code and save.
2. In the terminal:

   ```bash
   git add .
   ```

   ```bash
   git commit -m "Describe what you changed, e.g. Update GTM ID and Formspree endpoint"
   ```

   ```bash
   git push
   ```

3. Vercel automatically deploys the new version within a minute or two (see B6).

**Good habits:** commit small, related changes with clear messages; run `git status` before committing; pull first if someone else also edits the repository:

```bash
git pull
```

---

## Part B: Vercel

### B1. Create a Vercel account
1. Go to <https://vercel.com/signup>.
2. Choose the **Hobby** (free, personal/non-commercial) plan, or **Pro** if the site is for commercial use. Check Vercel's current plan terms, because commercial agency sites may require a paid plan.
3. Click **Continue with GitHub**. This also connects Vercel to GitHub.

### B2. Connect Vercel to GitHub
If you signed up with GitHub, this is mostly done. When importing (next step), Vercel may ask you to **install the Vercel GitHub app**:
1. Click **Install** / **Adjust GitHub App Permissions**.
2. Choose **Only select repositories** → select `ttset-digital-website` → **Install**.

### B3. Import the repository
1. In the Vercel dashboard click **Add New… → Project**.
2. Under **Import Git Repository**, find `ttset-digital-website` and click **Import**.

### B4. Settings for a static HTML website

| Setting | Value |
|---|---|
| **Project Name** | `ttset-digital` (this becomes part of the URL: `ttset-digital.vercel.app`, if available) |
| **Framework Preset** | **Other** |
| **Root Directory** | `./` (the folder that contains `index.html`). **If the website is inside a sub-folder of the repository** (for example `ttset-digital-website/`), click **Edit** and select that folder. |
| **Build Command** | Leave **empty** (no build step needed) |
| **Output Directory** | Leave the default |
| **Install Command** | Leave empty |
| **Environment Variables** | None needed. The GTM ID and Formspree form ID are public values kept in `assets/js/config.js`. |

**About `vercel.json`:** the project includes a small optional `vercel.json` that adds security headers to every page:
- `X-Content-Type-Options: nosniff`: stops browsers guessing file types.
- `Referrer-Policy: strict-origin-when-cross-origin`: sends only your domain (not full URLs) to other websites.
- `X-Frame-Options: SAMEORIGIN`: prevents other sites showing your pages in a frame (clickjacking protection).
- `Permissions-Policy`: disables camera, microphone, location and payment features the site does not use.

It is **not required** for the site to work; you may delete it. Vercel also serves `404.html` automatically for unknown addresses.

### B5. Deploy and find the live URL
1. Click **Deploy**. Wait for the “Congratulations” screen (usually under a minute).
2. Click **Continue to Dashboard**. Your live URL is shown under **Domains**, for example `https://ttset-digital.vercel.app`.
3. Open it and check the home page.

### B6. Confirm that GitHub pushes trigger new deployments
1. Make a small change (for example edit a sentence in `about.html`), then `git add .`, `git commit -m "Test deployment"`, `git push`.
2. In Vercel open your project → **Deployments**. A new deployment appears automatically, marked **Building**, then **Ready**.
3. Pushes to `main` update the **production** site. Pushes to other branches create **preview** deployments with their own temporary URLs, which is useful for testing changes before they go live.

### B7. Add a custom domain later (optional)
1. Buy a domain from a registrar (for example `ttsetdigital.com`).
2. In Vercel: **Project → Settings → Domains → Add**. Enter `www.ttsetdigital.com` (and optionally the root `ttsetdigital.com`, redirected to `www`).
3. Vercel shows the **DNS records** to add (usually an `A` record for the root domain and a `CNAME` for `www`). Add exactly those values in your registrar's DNS settings.
4. Wait for DNS to update (minutes to 48 hours). Vercel issues the HTTPS certificate automatically.

---

## Part C: Update URLs after the production domain is known

The project uses the placeholder `https://your-site.vercel.app`. Replace it with your real address **without a trailing slash**, for example `https://ttset-digital.vercel.app` or `https://www.ttsetdigital.com`.

1. In VS Code press **Ctrl + Shift + H** (Mac: **Cmd + Shift + H**) → **Replace in Files**.
2. **Search:** `https://your-site.vercel.app`
3. **Replace:** `https://www.ttsetdigital.com` (your domain)
4. Click **Replace All**. This updates:
   - `<link rel="canonical">`, `og:url`, `og:image`, `twitter:image` in **every HTML page**;
   - JSON-LD structured data (Organization, WebSite, BreadcrumbList, Article URLs);
   - `sitemap.xml` (`<loc>` entries);
   - `robots.txt` (`Sitemap:` line);
   - `assets/js/config.js` (`siteUrl`).
5. Search again for `your-site` to confirm nothing is left.
6. Commit and push:

   ```bash
   git add .
   ```

   ```bash
   git commit -m "Set production domain"
   ```

   ```bash
   git push
   ```

7. **Google Search Console** (recommended): add your domain at <https://search.google.com/search-console>, verify ownership (DNS record or HTML tag), then **Sitemaps → Add** `sitemap.xml`.
8. In **GA4 → Admin → Data streams**, update the stream URL if it differs. In **GTM**, rename the container if you like (optional).

> If you later add a custom domain, repeat Part C with the new domain. The `.vercel.app` address usually keeps working too; keep canonical URLs pointing to **one** main domain so search engines do not see duplicates.

---

## Part D: Test the live website

Use a normal browser window, then repeat in a private window.

**General**
- [ ] All pages open from the menu; footer links work; `/does-not-exist` shows the custom 404 page.
- [ ] Mobile view: open the site on your phone (or browser dev tools → device toolbar). Check the menu, buttons and form.
- [ ] Sharing preview: paste your URL into a WhatsApp/LinkedIn message (preview may take time to update) or use a social preview tool.
- [ ] Structured data: test a page with Google's **Rich Results Test** and **validator.schema.org**.

**Consent**
- [ ] The cookie banner appears on the first visit.
- [ ] “Reject analytics” → no requests to `googletagmanager.com` (check browser dev tools → **Network**, filter `gtm`).
- [ ] Footer **Cookie settings** → “Accept analytics” → `gtm.js` loads.

**Formspree**
- [ ] Send a real test enquiry → green success message → email received.
- [ ] Try an invalid email → helpful error message, no submission.

**GTM and GA4** (after completing `GA4-GTM-GUIDE.md`)
- [ ] GTM Preview connects to the live URL (accept analytics first).
- [ ] `Google tag - GA4` fires on every page; custom events fire the GA4 event tag.
- [ ] GA4 DebugView shows `page_view`, `cta_click`, `generate_lead`, etc.
- [ ] GTM container **published**; Realtime report shows your visit.
- [ ] `generate_lead` marked as a key event.

**Troubleshooting deployments**
- *Vercel shows 404 for the home page:* the **Root Directory** is wrong. Set it to the folder that contains `index.html` (Project → Settings → Build and Deployment → Root Directory), then redeploy.
- *Old content still shows:* hard-refresh (`Ctrl + F5`) or check that the latest deployment is **Ready** and **Production**.
- *Push rejected:* run `git pull` first, resolve any conflicts, then `git push`.
- *Authentication failed:* sign in again through the browser prompt or VS Code; do not use your GitHub password.
