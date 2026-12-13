---
title: Studio Sinks & Failure Envelopes
description: Stream live training curves, 3D MuJoCo trajectories, Viser web apps, and custom Python decoders into dockable Studio panels.
group: use
order: 3
---

## Modality-native Studio panels

Studio decouples visualization from node execution through five typed **Sink** modalities (query `get_sink_schemas` for full contract schemas):

- **`plot`:** Incrementally tails growing CSV and JSONL scalar text outputs via HTTP `Range: bytes=<offset>-` (`sync: live_tail`; direct sink decoding retains up to 10,000 points for both CSV and JSONL, while run-summary previews cap CSV at 10,000 rows and JSONL at 500 rows), and decodes TensorBoard event files via dedicated scalar extraction.
- **`viewport`:** Plays back 3D MuJoCo `qpos` trajectories (`.npz` / `.json`) against your workspace embodiment MJCF, supporting ghost overlays for matched-seed baseline vs. candidate comparison.
- **`eval`:** Aggregates episode metrics, cohort lineage warnings, and cross-run comparison matrices, with an opt-in sandboxed **Preview `<file>.html`** modal (`default-src 'none'` CSP for embedded assets) alongside original-file download whenever a stage emits a self-contained HTML replay or report.
- **`web`:** Embeds live container HTTP/WebSocket tools (Viser, Gradio, HITL labelers, or custom `.moltori/sinks/<name>.html` viewers) using isolated origins so WebGL `SharedArrayBuffer` works cleanly, and automatically retries failed initial viewer navigations after transient connection drops without reloading active editor state.
- **`terminal`:** Renders interactive `xterm.js` PTY sessions, live `stdout.log` tails, or custom HTML diagnostics (`auto`, `tty`, `logs`, `custom_html`).

## Pluggable on-demand Python decoders (`block:<id>`)

Need to visualize a custom binary, HDF5, or MCAP output without modifying your training container? Set `decoder: "block:<id>"` on a sink. Moltori runs `blocks/<id>.py` (or `nodes/<stage>/decoders/<id>.py`) lazily in an isolated UTF-8 subprocess against a read-only staged copy and caches the decoded JSON in CAS by `(decoder_sha256, input_sha256, params)`.

## Universal failure envelope

You never need to wire manual error pipes in FlowGraphs. Every Studio panel wraps its view in a `<SinkFailureEnvelope>` that classifies failures into **`schedule`** (no matching GPU daemon or upstream service readiness timeout), **`runtime`** (non-zero container exit or OOM kill — surfacing concise bounded hints for missing Python modules, GPU OOM, offline cache misses, or storage exhaustion while preserving partial `live_tail` curves underneath), and **`contract`** (missing output file or decoder schema mismatch even on `exit 0`).
