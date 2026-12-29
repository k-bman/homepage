# Personal Portfolio Website

A sleek, dark-themed portfolio built with **plain HTML, CSS and JavaScript** — no frameworks, no build step. Hosted for free on **GitHub Pages**.

**Live site:** <https://k-bman.github.io/homepage/>

## What's inside

```
homepage/
├── index.html              ← All page content (hero, projects, about, contact)
├── styles.css              ← All styling (colours, layout, animations)
├── script.js               ← Small interactions (mobile menu, copy email, scroll effects)
├── assets/
│   ├── favicon.svg         ← Browser tab icon (single K in matching CRT style)
│   ├── favicon-32.png      ← PNG fallback for the browser tab icon
│   ├── apple-touch-icon.png ← Home screen icon for iOS
│   ├── og-image.jpg        ← Social sharing preview image (1200×630)
│   ├── logo-11d.svg        ← Alternate blue/teal logo (saved for later)
│   ├── portrait.jpg        ← Your profile photo (900×900 fallback)
│   ├── portrait-600.webp   ← 600 px WebP version of the photo
│   ├── portrait-900.webp   ← 900 px WebP version of the photo
│   ├── project-lets-talk.svg ← Let's Talk Mental Health thumbnail
│   └── project-or-usage.svg  ← OR Usage Tracker thumbnail
├── robots.txt              ← Search-engine crawl rules
├── sitemap.xml             ← Sitemap for search engines
├── .nojekyll               ← Tells GitHub Pages to serve files as-is
└── README.md
```

## Preview it locally

You don't need anything installed — just **double-click `index.html`** to open it in a browser.

For a more accurate preview (and to test the contact form), run a tiny local server from inside the `homepage` folder:

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000> in your browser. Press `Ctrl+C` in the terminal to stop it.

## Editing the site

The content is already filled in. The main sections are marked in `index.html` with comment blocks like:

```html
<!-- ✏️ REPLACE: your name, role and one-line pitch -->
```

Here's a quick reference:

- [x] **Name & title** — `<title>`, the hero `<h1>`, the logo (`[KB]` / Kevin Broman), the footer, and the `developer.js` code card.
- [x] **Hero intro** — availability badge, intro paragraph and social links (GitHub, email).
- [x] **Projects** — each `<article class="project-card">` has a title, category label, description, tech tags and a link. To add a project, copy one card block and paste it below the last one. To remove one, delete its block.
  - Replace the thumbnail `<img src="assets/project-....svg">` with a screenshot of your real project (e.g. `assets/my-project.png`), keeping `alt` text descriptive.
- [x] **About** — bio paragraphs, skills chips, experience timeline and location badge.
- [x] **Photo** — uses `assets/portrait.jpg` (square images around 900×900 look best) and serves WebP versions at 600 and 900 px. If you replace the photo, re-export `portrait-600.webp` and `portrait-900.webp` too.
- [x] **Contact** — the contact form is powered by **Web3Forms**; its access key is in the hidden `access_key` input inside `#contact-form`. The direct email link appears in the hero and under the form (`mailto:kbroman19@gmail.com`).
- [x] **Social preview** — Open Graph/Twitter tags, canonical URL and `assets/og-image.jpg` (1200×630) are set up.

Tip: keep the page's colour palette consistent by editing the CSS variables at the top of `styles.css` (`--accent`, `--accent-2`, etc.).

**Alternate logo:** the blue/teal version of the header logo is saved at `assets/logo-11d.svg`. To switch to it later, replace the `<svg class="logo-mark">...</svg>` inside `<span class="brand-mark">` in `index.html` with:

```html
<img src="assets/logo-11d.svg" alt="" width="34" height="34">
```

## Hosting on GitHub Pages

This site is live at <https://k-bman.github.io/homepage/> from the `k-bman/homepage` repository. The steps below are kept as a reference if you ever need to set up GitHub Pages again.

1. **Create a GitHub account** (if you don't have one) at <https://github.com>.
2. **Create a new repository** — click the `+` → *New repository*. Name it **`your-username.github.io`** (replace `your-username` with your actual GitHub username). Keep it **Public**. Don't add a README or .gitignore.
   - Using the exact name `your-username.github.io` means your site will be live at `https://your-username.github.io` — the nicest, shortest URL.
   - Any other repo name also works; your site will be at `https://your-username.github.io/repo-name`.
3. **Upload your files** — on the new repo's page click *uploading an existing file* and drag in:
   - `index.html`, `styles.css`, `script.js`, `.nojekyll`, `README.md`
   - the entire `assets` folder (all the SVG files inside)

   Then click **Commit changes**.
   (If you prefer the terminal, see the git commands below.)
4. **Turn on GitHub Pages** — in the repo go to **Settings → Pages**.
   - Under *Build and deployment* → *Source*, choose **Deploy from a branch**.
   - Under *Branch*, choose **`main`** and folder **`/ (root)`**, then click **Save**.
5. **Wait a minute or two** and refresh the Pages settings screen. You'll see: *"Your site is live at `https://your-username.github.io/`"*.

That's it — every time you commit new files to `main`, GitHub automatically republishes your site within a minute or so.

### Optional: push with git from the terminal

```bash
cd ~/Documents/Projects/homepage
git init
git add .
git commit -m "Initial portfolio"
git branch -M main
git remote add origin https://github.com/your-username/your-username.github.io.git
git push -u origin main
```

(Replace `your-username` in the URL. You'll be prompted to sign in to GitHub the first time.)

### Optional: custom domain later

If you ever buy a domain (e.g. `kevinbroman.dev`), you can connect it in **Settings → Pages → Custom domain**. GitHub gives you the exact DNS records to add at your domain registrar, and it sets up HTTPS for free.

## Good to know

- **The site is fully responsive** — it adapts to phones, tablets and desktops.
- **No dependencies to install** — only the two Google Fonts links in `<head>` (Inter + JetBrains Mono). Without internet it falls back to system fonts gracefully.
- **Built-in extras** — mobile hamburger menu, scroll-reveal animations, active nav highlighting, Web3Forms contact form with inline success/error feedback, reduced-motion support, JSON-LD structured data, `robots.txt`, `sitemap.xml`, and a matching favicon/apple-touch icon set.
