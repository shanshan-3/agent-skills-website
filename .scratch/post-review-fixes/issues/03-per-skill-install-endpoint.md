# 03: Working Per-Skill Install Endpoint (`/s/<slug>`)

**What to build:** The install command shown for Local Skills (`npx skills add <site>/s/<slug>`) must actually resolve. Today only the root aggregate well-known index exists, and the CLI's scoped discovery rejects a scoped URL that only has a root index. Each Local Skill needs its own scoped well-known endpoint with a single-entry v0.2.0 index and its archive artifact, emitted by the same discovery generation that builds the root and Pack indexes.

**Blocked by:** 01: Secret-strip & Glossary Compliance

**Status:** ready-for-agent

- [ ] Static build emits `/s/<slug>/.well-known/agent-skills/index.json` plus artifact for every Local Skill (currently 8)
- [ ] Each scoped index is valid v0.2.0 shape with correct sha256 digest for its artifact
- [ ] The URL shown on Local Skill detail pages resolves to an existing endpoint in the built output
- [ ] Node tests cover per-skill scoped indexes alongside root/Pack indexes; full suite and e2e stay green
