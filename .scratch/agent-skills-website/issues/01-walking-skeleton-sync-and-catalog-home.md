# 01: Walking Skeleton — Next.js Static App, `sync-skills` Pipeline & Catalog Home

**What to build:** A working end-to-end walking skeleton for the `shanshan-3` Agent **Skills** showcase using Next.js (App Router, static export), JavaScript (`.js`/`.jsx` only, zero TypeScript/TSX), and Tailwind CSS. Running `sync-skills` reads an installed skills directory, `.skill-lock.json`, and a **Curation Manifest**, strips hidden `.git` and `.env*` files, parses `SKILL.md` frontmatter leniently, detects bundled `scripts/`, caches GitHub star counts through a stubbable HTTP boundary, and feeds a static-exported catalog homepage (`/`) with dark-first styling, a persisted light/dark toggle, `/` keyboard search, and **Skill** cards sorted by **Featured** status, cached GitHub stars, and lockfile dates.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] Next.js static export (`output: 'export'`) builds cleanly in JavaScript with Tailwind CSS and zero `.ts`/`.tsx` files
- [x] `sync-skills` imports both `.skill-lock.json`-tracked **Skills** and **Local Skills** without lockfile entries, strips `.git` and `.env*` files, flags `scripts/` presence, and preserves owner edits in the **Curation Manifest**
- [x] GitHub star fetching uses a single stubbable HTTP boundary and gracefully skips or falls back to cached counts when offline or rate-limited
- [x] Homepage (`/`) renders **Skill** cards with `shanshan-3` branding, dark-first default with working light/dark toggle, client-side search focused by pressing `/`, and sorting by real signals (no fake install counters or analytics)
- [x] Node test suite verifies `sync-skills` against temporary fixture directories and Playwright smoke tests verify the built static export renders and searches cleanly in a browser
