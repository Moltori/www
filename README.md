# Moltori Website (`https://moltori.com`)

Bilingual (English `/` & Simplified Chinese `/zh/`) product homepage, documentation, and empirical research portal for **Moltori**, deployed on **Cloudflare Workers + D1** with an embedded **Rungent** assistant (bottom-right floating launcher button + `⌘K` search + `/mcp`).

## Local Development

```bash
npm install
npm run build        # Generates dist/ (48 pages + Rungent island) and src/server/docs.generated.ts
npm run typecheck    # Typechecks the Worker and React island
npm run dev          # Builds and runs local Cloudflare Worker via wrangler dev
```

Create `.dev.vars` (gitignored) with `RUNGENT_SIGNING_KEY`, `RUNGENT_SECRET`, `VISITOR_SECRET`, and `DASHSCOPE_API_KEY` to test live assistant conversations locally.

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds, typechecks, verifies Worker secrets, and deploys `moltori-www` to `https://moltori.com` (`www.moltori.com` 301-redirects to `https://moltori.com`).
