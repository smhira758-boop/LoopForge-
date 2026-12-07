# LoopForge · Studio portfolio site

Static portfolio for LoopForge Growth Engineering Studio. Plain HTML, CSS and JavaScript, no framework, no runtime dependencies, no trackers.

```
public/                     ← the site (edit here)
  index.html                ← home page
  privacy.html              ← privacy & security notice
  case-study/mercor.html    ← Mercor growth case study (+ mercor.js)
  pillars/*.html            ← the 4 interactive system demos shown in the pop-up
  assets/css/               ← fonts.css (self-hosted), styles.css, pages.css
  assets/js/                ← main.js (site behaviour), config.js (generated)
  assets/fonts|img|video/   ← self-hosted media
  _headers                  ← security headers for Netlify / Cloudflare Pages
  robots.txt, .well-known/security.txt
scripts/build.mjs           ← copies public/ → dist/ and writes config.js from .env
scripts/preview.mjs         ← local server with production-like headers
.env.example                ← public config template (copy to .env)
vercel.json, netlify.toml   ← host config
```

## Run it

```bash
cp .env.example .env        # then edit SITE_URL to your domain
npm run build               # → dist/
npm run preview             # → http://127.0.0.1:4173
```

Node 18+ only. There is nothing to `npm install`.

## Deploy

- **Netlify / Cloudflare Pages:** build command `npm run build`, publish directory `dist`. `_headers` is picked up automatically.
- **Vercel:** import the repo; `vercel.json` sets the build and headers.
- **Any static host:** upload `dist/` and add the headers from `_headers` in your host's settings.

## Privacy by design

| What | How |
|---|---|
| No tracking | No cookies, localStorage, analytics, pixels or third-party scripts. |
| No font/IP leaks | All fonts are self-hosted (`assets/fonts`), so no request goes to Google Fonts. |
| Data minimisation | The site itself collects nothing. Visitors only share data by choosing to open a form. |
| Clear notice | `privacy.html` explains what each form collects, where it goes (n8n Cloud, Discord) and how to get it deleted. |
| Referrers | `strict-origin-when-cross-origin` site-wide, `noreferrer` on every external link. |

## Security

| Control | Where |
|---|---|
| Content Security Policy | `<meta>` on every page. Home page: `script-src 'self'; style-src 'self'`, no inline scripts or styles at all. Demo and case-study pages allow inline styles only (their templates need them), never inline scripts. |
| Clickjacking | `X-Frame-Options: SAMEORIGIN` (the demos are framed only by this site). |
| HTTPS | HSTS header + `upgrade-insecure-requests`. |
| MIME sniffing | `X-Content-Type-Options: nosniff`. |
| Browser APIs | `Permissions-Policy` turns off camera, mic, location, payment, USB and FLoC. |
| No secrets in the frontend | Forms post to n8n; the Discord webhook lives in an n8n credential. `scripts/build.mjs` refuses to build if `.env` contains anything that looks like a webhook, token or key. |
| Safe links | Config URLs must be `https://`; external links use `rel="noopener noreferrer"`. |
| Disclosure | `/.well-known/security.txt` tells researchers how to report issues. |

## Before you go live (checklist)

- [ ] Set `SITE_URL` in `.env` to your real domain and rebuild.
- [ ] Read `privacy.html` and confirm the retention period (12 months) and response time (30 days) are what you want to promise.
- [ ] **Rotate one secret:** the Discord webhook URL is stored as plain text in a Set node ("Report Config") of the n8n workflow *LoopForge | Executive Report Engine v2*. Move it into a Discord Webhook credential (like the new forms use) and regenerate the webhook in Discord, since anyone who sees that workflow can post to your channel.
- [ ] The report-engine demo video shows your Gmail inbox. Re-record or blur it if you'd rather not show your address.
- [ ] Delete the test rows ("TEST (Claude setup check)") from the `lf_call_requests` and `lf_contact_messages` data tables in n8n.

## Editing

- Text and links: edit `public/index.html`. Layout classes `u0…uN` live at the bottom of `assets/css/styles.css`.
- Form URLs: change them in `.env` (not in the HTML) and rebuild.
- Brand: orange `#FF7A45`, ink `#111317`, paper `#F2F0EB`; fonts Space Grotesk (headings), Inter (body), JetBrains Mono (labels).
