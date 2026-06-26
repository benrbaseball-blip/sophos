# Sophos

AI website revamps, finished by humans — SEO-safe by default.
Static prototype: landing page + interactive revamp tool.

## Run it locally
```bash
npx serve sophos -l 4310
# then open http://localhost:4310
```
(From inside this folder: `npx serve -l 4310`.)

No build step — it's plain HTML/CSS/JS.

## Files
- `index.html` — markup: nav, home (hero + revamp tool), About / How it works / Pricing views, footer + creek
- `styles.css` — all styling (brand tokens at top under `:root`)
- `app.js` — flow logic, view switching, SEO scoring + explanations
- `serve.json` — disables caching for local dev

## Brand tokens (in styles.css `:root`)
- canvas `#F6F4EE`, teal `#3F7D6E`, sage `#8BA47E`, ink `#2E3A2E`
- fonts: Cinzel (wordmark), Cormorant Garamond (everything else)

## What's REAL vs SIMULATED
Real: the full UI, the multi-step flow, view switching, animations (growing-branch loader, creek), the SEO score *model* (score = 100 − detected-issue penalties, fully explainable).

Simulated (wire these to real services for MVP):
- **URL analysis** — no scraping yet; `app.js` `buildSeo()` picks issues from `ISSUE_POOL` deterministically from the URL string. Replace with a real crawler that detects actual meta tags, H1s, schema, Core Web Vitals, etc.
- **Redesign** — the "after" panel is a placeholder mockup, not a generated site. Wire to a model (Claude) that returns real redesign HTML; make the style options (Modern/Bold/Minimal) actually change output.
- **Book a review** button — placeholder alert; connect to scheduling.

## Next build steps
1. Real SEO crawler feeding `buildSeo()`.
2. Real redesign generation + style-reactive "after" preview.
3. Accounts / save, then the recurring SEO product (its own dashboard).
