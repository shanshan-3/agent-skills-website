# 04: Small Smell Cleanup

**What to build:** The judgement-call findings from the Standards axis that are cheap and behavior-preserving: a misnamed variable holds Skill slugs (not Pack slugs) and is renamed; a dead fixture field and redundant parameter threading through generation are removed; the search-input selector is defined once instead of being duplicated per component; the file explorer strips frontmatter only for `SKILL.md` previews rather than every Markdown companion doc. The sitewide `prefetch={false}` decision (kept) gets its rationale recorded — static-export soft navigation suffered segment-payload failures, so prefetch stays disabled deliberately.

**Blocked by:** 01: Binary Classification & Archive Integrity

**Status:** ready-for-agent

- [x] Variable renamed to match what it holds; no behavior change
- [x] Dead fixture field and redundant generation parameter threading removed; single derivation point remains
- [x] Search-input selector defined once and shared by all components that use it
- [x] Frontmatter stripping applies only to the `SKILL.md` preview; companion Markdown renders as-is
- [x] Prefetch rationale recorded in tracker comments; full suites stay green

## Comments

Renamed `packSlugs` to `packSkillSlugs` in `components/Catalog.js` (it holds the selected Pack's member Skill slugs). Removed the dead `body` field from the discovery test fixture, and removed the redundant `skillFilesDir` parameter from both generation entry points (`generateDiscovery` in `scripts/generate-discovery.js`, `syncSkills` in `scripts/sync-skills.js`): no production caller passed it, and each now has a single derivation point beside the catalog/`outPath` (or beside `skillsRoot` when no `outPath` is set). The search-input attribute/selector is now defined once in `lib/search-input.js` (`SEARCH_INPUT_ATTR` / `SEARCH_INPUT_SELECTOR`) and shared by `Catalog`, `ResourceCatalog`, and `SearchShortcut`. `FileExplorer` strips frontmatter only when the previewed file's basename is `SKILL.md`; companion Markdown (for example `references/bottom-tabs.md`) renders as-is, pinned by a new Playwright test.

Prefetch rationale (decision kept, no code change): `prefetch={false}` on every internal `next/link` is deliberate. In the static-export layout, prefetching dynamic routes requests dotted `__PAGE__.txt` RSC segment payloads that do not exist in the export (404s), and a click landing while such a prefetch was in flight left the router on a blank page, which flaked Topic/Pack navigation. Click navigation fetches the sibling `.txt` payload, which works on any static host, so prefetch stays disabled sitewide.

Suites: Node 37/37, Playwright 24/24 (including the new companion-frontmatter test), build green.
