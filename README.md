# Moltori Website (`https://moltori.com`)

Bilingual (English `/` & Simplified Chinese `/zh/`) standalone product landing page, v0.1.8 documentation, and empirical robotics benchmark portal for **Moltori**, deployed on **Cloudflare Workers + D1** with an embedded **Rungent 0.15.8** assistant (floating launcher + `⌘K` search + `/mcp`).

## Contents

- **Standalone Hero Landing Page** (`/`, `/zh/`): usage-focused, zero-raster frontend-rendered showcase separated from the docs shell, featuring interactive WebGL 3D motion replays and empirical charts for three built-in projects (`01-booster-t2`, `02-robotwin`, `03-vla-wam`) alongside interactive workflow (`Portals`/`Bus`), comparison, GPU-pool, and assistant panels. The interactive three-zone architecture blueprint lives inside Quickstart (`/docs/quickstart/`, `/zh/docs/quickstart/`).
- **10 Bilingual Documentation Guides** (`/docs/*`, `/zh/docs/*`): Quickstart, Prebuilt Demos, Troubleshooting, Workbench & Wrapping, FlowGraphs & Lifecycles, Studio & Sinks, Plant Co-Sim (FMI 2.0), Compute Daemons, Blueprints & Edge Exchange, and Unified CLI / MCP / Rungent (`98 CLI + 42 read-only /mcp tools`).
- **3 Empirical Benchmark Reports** (`/research/*`, `/zh/research/*`): Booster T2 31-DoF Mimic Bake-Off, RoboTwin Asymmetric Bimanual + HITL Gate, and YAM 6-DoF VLA/WAM Failure Loop backed by `Moltori/research-grounding` figures and JSON metrics.

## Local Development

```bash
npm ci
npm run build        # Generates dist/ (bilingual site + redirect stubs + Rungent island) and src/server/docs.generated.ts
npm run typecheck    # Typechecks the Worker and React island
npm run dev          # Builds and runs local Cloudflare Worker via wrangler dev
```

Create `.dev.vars` (gitignored) with `RUNGENT_SIGNING_KEY`, `RUNGENT_SECRET`, `VISITOR_SECRET`, and `DASHSCOPE_API_KEY` to test live assistant conversations locally.

## Deployment

Merging to `main` runs `.github/workflows/deploy.yml`, which builds, typechecks, verifies Worker secrets, deploys `moltori-www` to `https://moltori.com`, and smoke-tests `/healthz` and `/rungent/v0/info` (`www.moltori.com` 301-redirects to `https://moltori.com`).
