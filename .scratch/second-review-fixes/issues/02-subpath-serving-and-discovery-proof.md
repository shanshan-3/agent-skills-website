# 02: Subpath Serving & Discovery Proof

**What to build:** The local preview server and the generated tree agree on one canonical subpath layout, proven from a clean build. Today the preview server strips the deployment prefix while generation writes prefixed paths, and a stale dual layout in the output masks the mismatch; Playwright also requests discovery endpoints unprefixed, so subpath discovery — the exact way the CLI probes production — is unproven by the suite.

**Blocked by:** 01: Binary Classification & Archive Integrity

**Status:** ready-for-agent

- [x] From a clean build (output and generated trees deleted first), exactly one discovery layout exists and the preview server serves it at the prefixed paths
- [x] Playwright fetches through the preview server: root well-known index, one Pack index, one per-skill index, `skills.json`, `resources.json`, `llms.txt` — all under the deployment prefix
- [x] One artifact fetched through its prefixed path validates against the index digest
- [x] Full Node and Playwright suites stay green

## Comments

Note: Preview server (`scripts/serve-out.js`) resolves discovery paths full-prefixed only (`out/skills/…`, where discovery files export from `public/skills`) — no stripped fallback, so a stale root layout cannot mask them; Next pages/assets still fall back to the basePath-stripped path. Clean build verified: `out/.well-known` and `out/skills.json` absent, single prefixed layout present, unprefixed discovery URLs 404 in Playwright. Node 35/35, Playwright 23/23.
