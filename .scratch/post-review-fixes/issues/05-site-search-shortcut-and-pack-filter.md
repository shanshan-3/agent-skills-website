# 05: Site-Wide `/` Shortcut and Pack Filter

**What to build:** Pressing `/` focuses the search box from anywhere on the site (spec story 2), not just the homepage — pages with a search input (home catalog, Resources) respond, pages without one ignore the key safely. The homepage catalog also gains the missing Pack filter from spec story 4, alongside Topic, Source Repo, and Featured.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] `/` focuses search on home and on `/resources`; no error on pages without a search input
- [x] Home catalog filters by Pack membership (skills belonging to the selected Pack only), combinable with search and other filters
- [x] Playwright covers the shortcut on both pages and the Pack filter; full suites stay green

## Comments

**Close-out notes:** site-wide `SearchShortcut` mounted in the root layout focuses the `[data-search-input]` field (home Catalog and Resources) and ignores the key on pages without one — replaces the home-only Catalog handler. Home Pack filter is a `<select>` fed by `getPacks()` slug lists, AND-ed with search/Topic/Source Repo/Featured predicates. Playwright adds Resources `/`, no-search-input (`/packs`, zero pageerrors), and Pack combined with search (`react`) and Topic assertions; unit 25/25, e2e 21/21.
