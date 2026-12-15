# 03: Docs & Production-Defaults Alignment

**What to build:** Normative text stops contradicting the shipped deployment. The site-URL fallback (when the env var is unset) becomes the ADR-0003 production subpath URL instead of a stale root-domain guess; the spec's root-deployment statements and the glossary's root-only Well-Known Endpoint definition are explicitly flagged as superseded by ADR-0003, including the `/` shortcut story as narrowed by the earlier decision to only fire where a search input exists; existing tickets' close-out notes move under proper `## Comments` headings per the tracker format.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Unset-env fallback URL equals the ADR-0003 production subpath URL; env override still wins when set
- [ ] Spec root-deployment lines carry an explicit superseded-by-ADR-0003 flag; the `/` story is annotated with the narrowed behavior and its rationale
- [ ] Glossary defines Well-Known Endpoint to cover root, Pack, and per-skill scoped endpoints under subpath deployment
- [ ] Affected tickets carry their history under `## Comments` headings
- [ ] Full suites stay green
