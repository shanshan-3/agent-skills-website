# 02: Subpath Serving & Discovery Proof

**What to build:** The local preview server and the generated tree agree on one canonical subpath layout, proven from a clean build. Today the preview server strips the deployment prefix while generation writes prefixed paths, and a stale dual layout in the output masks the mismatch; Playwright also requests discovery endpoints unprefixed, so subpath discovery — the exact way the CLI probes production — is unproven by the suite.

**Blocked by:** 01: Binary Classification & Archive Integrity

**Status:** ready-for-agent

- [ ] From a clean build (output and generated trees deleted first), exactly one discovery layout exists and the preview server serves it at the prefixed paths
- [ ] Playwright fetches through the preview server: root well-known index, one Pack index, one per-skill index, `skills.json`, `resources.json`, `llms.txt` — all under the deployment prefix
- [ ] One artifact fetched through its prefixed path validates against the index digest
- [ ] Full Node and Playwright suites stay green
