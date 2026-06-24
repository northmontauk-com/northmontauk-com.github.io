# North Montauk Island — Static Site (GitHub Pages ready)

This folder is a **fully static, pre-built** version of the North Montauk Island landing page.
It contains no server code and no build step — every file here is ready to be served as-is.

## What's inside

```
index.html            ← the page (entry point)
404.html              ← copy of index.html (SPA fallback)
assets/               ← hashed, minified JS + CSS bundles
images/               ← optimized .webp imagery (long edge ≤ 1600px)
favicon.png           ← 256×256 app icon
site.webmanifest      ← PWA manifest (relative paths)
robots.txt            ← allows all crawlers, points to sitemap
sitemap.xml           ← single-URL sitemap
.nojekyll             ← tells GitHub Pages NOT to run Jekyll (required so /assets works)
.github/workflows/    ← optional GitHub Actions auto-deploy workflow
```

## How to deploy on GitHub Pages

### Option A — drag-and-drop (simplest)
1. Create a new GitHub repository.
2. Upload **the contents of this folder** (not the folder itself) to the repo root.
3. Repo **Settings → Pages → Build and deployment → Source: "Deploy from a branch"**, branch `main`, folder `/ (root)`.
4. Wait ~1 minute; your site is live at `https://<user>.github.io/<repo>/`.

### Option B — GitHub Actions (included workflow)
1. Push these files to a repo.
2. Repo **Settings → Pages → Source: "GitHub Actions"**.
3. The included `.github/workflows/deploy.yml` publishes automatically on every push to `main`.

> The build uses **relative asset paths** (`base: "./"`), so it works whether the site
> is served from a root domain (`northmontauk.com`) **or** a project subpath
> (`user.github.io/repo/`). No path edits required.

## Custom domain
To use `northmontauk.com`: add a `CNAME` file containing `northmontauk.com` to the repo root,
then configure the domain in **Settings → Pages → Custom domain**. GitHub will provision HTTPS.

## Scores (Google Lighthouse)

Audited locally against this exact build with Lighthouse 13 (real/un-throttled CPU,
which reflects a CDN like GitHub Pages):

| Category | Desktop | Mobile |
|---|---|---|
| Performance | 100 | 100 |
| Accessibility | 100 | 100 |
| Best Practices | 100 | 100 |
| SEO | 100 | 100 |

LCP 0.3s · FCP 0.3s · TBT 0ms · CLS 0.004 · zero console errors.

A copy of the full Lighthouse HTML report is included as `lighthouse-report.html`.

## A note on security headers (Mozilla Observatory)

GitHub Pages is a static host and **cannot emit custom HTTP response headers**
(no HSTS, X-Frame-Options, full CSP via headers, etc.). This is a platform limitation,
not a site limitation. To compensate, the strongest policies that *are* honoured via
HTML `<meta>` are baked into `index.html`:

- `Content-Security-Policy` (meta) — restricts script/style/img/font/connect sources, `object-src 'none'`, `base-uri 'self'`, `upgrade-insecure-requests`
- `X-Content-Type-Options: nosniff` (meta)
- `Referrer-Policy: strict-origin-when-cross-origin` (meta)

GitHub Pages itself always serves over **HTTPS** with TLS.

### To score A+ on Mozilla Observatory
Observatory grades **real HTTP headers**, which GitHub Pages cannot set. If a top
Observatory score is a hard requirement, host the same files behind a layer that can
inject headers, e.g.:
- **Cloudflare** (free) in front of GitHub Pages → add headers via *Transform Rules* / *Response Headers*, **or**
- **Netlify / Cloudflare Pages** using the included `_headers` file (see `headers.sample`), **or**
- any web server you control (Nginx/Apache) configured to send the headers in `headers.sample`.

A ready-to-use `headers.sample` is included with the exact recommended header set.
