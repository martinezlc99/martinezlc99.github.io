# martinezlc99.github.io

A clean, zero-build personal website and engineering portfolio modelled after the architectural minimalism of [ningkko.github.io](https://ningkko.github.io/).

Built with plain semantic HTML, modern CSS (with container queries and a print-ready resume stylesheet), and lightweight vanilla JavaScript. No frameworks, no `node_modules`, and no build step required.

## Structure

- `index.html` — Main site with sticky profile sidebar and 5 hash-routed tabs (`About`, `Projects`, `Experience`, `Writing`, `Resume`)
- `styles.css` — Design tokens, responsive two-column layout, card themes, container queries, and `@media print` resume styling
- `main.js` — Client-side tab routing, keyboard navigation, collapsible sections, project category filtering, and print trigger
- `notes/sample-note.html` — Standalone article template for the Writing section
- `assets/avatar-placeholder.svg` — Minimalist portrait placeholder (swap with your own photo)
- `assets/favicon.svg` — Geometric SVG favicon
- `.nojekyll` — Disables Jekyll processing on GitHub Pages so static files serve verbatim

## Customization Checklist

Search for `<!-- EDIT:` in `index.html` and `notes/sample-note.html` to find every placeholder block:

1. **Identity & links (`index.html`, `main.js`):** Replace `Your Name`, `hello@yourdomain.com`, `City, State`, LinkedIn URL, and meta tags. Update `SITE_NAME` near the top of `main.js`.
2. **Portrait photo (`assets/`):** Drop your headshot (e.g., `assets/photo.jpg`) into `assets/` and update the `<img>` `src` and caption in `index.html`.
3. **Projects (`#Projects`):** Update the 3 featured project cards, metrics, links, and smaller experiments list. Set `data-category` to `systems`, `web`, or `oss` (or customize the filter buttons).
4. **Experience & Skills (`#Experience`):** Replace roles, dates, impact bullets, tech tags, skills, and education.
5. **Resume (`#Resume`):** Keep the structured resume sheet aligned with your Experience tab. Click **Print / Save as PDF** in the browser for a clean 1-page PDF export — or save your own PDF at `assets/resume.pdf` and uncomment the download link in `index.html`.
6. **Writing (`#Writing` & `notes/`):** Duplicate `notes/sample-note.html` for each new article and add an entry to the list in `index.html`.

## Local Preview

Run from this directory:

```bash
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000). You can also open `index.html` directly in a browser — `main.js` uses no `fetch()` calls or ES modules.

## Publish to GitHub Pages

1. Create an empty public repository named **`martinezlc99.github.io`** on GitHub (do not initialize with a README).
2. From this folder, initialize git and push:

```bash
git init -b main
git add .
git commit -m "Initial personal site"
git remote add origin https://github.com/martinezlc99/martinezlc99.github.io.git
git push -u origin main
```

3. On GitHub, go to **Settings → Pages** and verify **Source** is set to **Deploy from a branch** → **`main`** / **`/ (root)`**.
4. Wait 1–2 minutes, then visit `https://martinezlc99.github.io/`.

Every future `git push` updates the live site automatically.
