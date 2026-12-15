# 03: Docs & Production-Defaults Alignment

**What to build:** Normative text stops contradicting the shipped deployment. The site-URL fallback (when the env var is unset) becomes the ADR-0003 production subpath URL instead of a stale root-domain guess; the spec's root-deployment statements and the glossary's root-only Well-Known Endpoint definition are explicitly flagged as superseded by ADR-0003, including the `/` shortcut story as narrowed by the earlier decision to only fire where a search input exists; existing tickets' close-out notes move under proper `## Comments` headings per the tracker format.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] Unset-env fallback URL equals the ADR-0003 production subpath URL; env override still wins when set
- [x] Spec root-deployment lines carry an explicit superseded-by-ADR-0003 flag; the `/` story is annotated with the narrowed behavior and its rationale
- [x] Glossary defines Well-Known Endpoint to cover root, Pack, and per-skill scoped endpoints under subpath deployment
- [x] Affected tickets carry their history under `## Comments` headings
- [x] Full suites stay green

## Comments

Fallback in `lib/site.js` is now `https://shanshannn.vercel.app/skills` (was the stale `agent-skills-website.vercel.app` root guess); new `test/site-url.test.js` pins unset-env fallback and env-override-wins at the exported `SITE_URL` seam. Spec flags added at Solution, stories 2 (`/` narrowed to pages with a search input, per post-review ticket 05), 19, 20, and the ADR-0002 framework line. Glossary Well-Known Endpoint now names root, Pack (`/p/<pack-id>/…`), and per-Local Skill (`/s/<slug>/…`) scopes under the `/skills` prefix. Close-out/Note history moved under `## Comments` in agent-skills-website 06, post-review 04/05/06/07, and second-review 01 (text unchanged). Suites: Node 37/37, Playwright 23/23, build green with env unset — built local-skill pages show `shanshannn.vercel.app/skills/s/…` and zero stale-domain references. The unit test pins the exported `SITE_URL` directly because built output cannot distinguish the unset-env fallback from an env-set value; Playwright covers the built pages.
