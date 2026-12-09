# Moltori Website (`Moltori/www`)

The public homepage, bilingual documentation (`EN` at `/`, `中文` at `/zh/`), empirical `b-a800-06` grounding showcase, and research notes for **Moltori** — modeled after `acahti.dev`'s static generator architecture and hosted on **GitHub Pages**.

## Local Development

```bash
npm install
npm run dev       # builds dist/ and serves http://127.0.0.1:4321/
```

## GitHub Pages Deployment

Pushes to `main` automatically run `.github/workflows/pages.yml`, build `dist/` with link & localization parity checks, and publish to GitHub Pages (`https://moltori.github.io/www/`).

To switch to a custom domain later (e.g. `moltori.com` or `moltori.ai`), add `public/CNAME` containing the domain name — the workflow automatically sets `SITE_BASE=""` and updates canonical URLs.
