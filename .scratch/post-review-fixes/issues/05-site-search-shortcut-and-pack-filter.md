# 05: Site-Wide `/` Shortcut and Pack Filter

**What to build:** Pressing `/` focuses the search box from anywhere on the site (spec story 2), not just the homepage — pages with a search input (home catalog, Resources) respond, pages without one ignore the key safely. The homepage catalog also gains the missing Pack filter from spec story 4, alongside Topic, Source Repo, and Featured.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] `/` focuses search on home and on `/resources`; no error on pages without a search input
- [ ] Home catalog filters by Pack membership (skills belonging to the selected Pack only), combinable with search and other filters
- [ ] Playwright covers the shortcut on both pages and the Pack filter; full suites stay green
