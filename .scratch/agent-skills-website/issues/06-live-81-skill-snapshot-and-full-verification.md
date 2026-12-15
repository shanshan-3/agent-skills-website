# 06: Live 81-Skill Snapshot, Initial Curation Manifest & Full Static-Export Verification

**What to build:** Final integration and live catalog seeding: run `sync-skills` against the owner's actual `~/.agents/skills/` (all 81 **Skills**) and `.skill-lock.json`, configure the initial **Curation Manifest** with domain-based **Packs**, initial **Topic** assignments, and editable empty `sourceRepo` slots for the 8 lockfile-less **Skills** ready for the owner's manual `<owner>/<repo>` entries, and run the complete verification suite (Node pipeline tests, `next build` static export, and Playwright end-to-end tests across the real 81-skill catalog) confirming zero `.ts`/`.tsx` files and Vercel root `/` readiness.

**Blocked by:** 02: Skill Detail Page — Rendered `SKILL.md`, Bundled File Tree, Install Commands & Copy/Download; 03: Topics & Source Repos — Subject and Upstream Repository Browsing; 04: Domain Packs & Agent Discovery — Packs Pages, Well-Known Endpoints, `/skills.json` & `/llms.txt`; 05: Dev-Only Chrome Bookmarks Import & `/resources` Directory

**Status:** ready-for-agent

- [x] All 81 installed **Skills** (73 locked + 8 without `.skill-lock.json` entries) are synced into the repository with `.git`/`.env*` stripped and `scripts/` accurately flagged
- [x] **Curation Manifest** seeds domain **Packs** (without "My Daily Workflow" or "Daily Driver") and provides clear manual `sourceRepo` slots for the 8 lockfile-less **Skills**
- [x] `next build` produces a complete static export (`out/`) containing all 81 **Skill** pages, **Topic** pages, **Source Repo** pages, **Pack** pages, `/resources`, `/.well-known/agent-skills/`, `/skills.json`, `/resources.json`, and `/llms.txt`
- [x] Full Node test suite and Playwright test suite pass against the real 81-skill static build, with zero `.ts`/`.tsx` files in the project

## Comments

**Close-out notes:** Completed and verified in post-review fix ticket 07 (`.scratch/post-review-fixes/issues/07-ticket-06-completion-and-verification.md`): fresh sync (81 skills, only GitHub star drift vs the prior snapshot), fresh clean build (121 pages), 1453-check completeness audit green (all pages, root/per-skill/Pack well-known indexes with sha256 digests and complete archive file sets, `skills.json`, `resources.json`, `llms.txt`, zero `.ts`/`.tsx`), Node unit 25/25 and Playwright e2e 22/22 against the real catalog.
