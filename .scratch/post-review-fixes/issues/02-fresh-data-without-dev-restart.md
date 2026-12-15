# 02: Fresh Data Without Dev-Server Restart

**What to build:** After running `sync-skills` or `import-bookmarks`, the dev server immediately serves the new catalog and resources without a restart. Loaders currently cache parsed JSON at module level, so a long-running server keeps serving stale data (observed: dev server on port 3000 kept showing seed resources after a real bookmark import).

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] No module-level caching of catalog, curation, or resources in server loaders; each read hits disk (small local JSON, negligible cost)
- [x] Verified live: with the dev server running, re-running the bookmark import is reflected on `/resources` without restarting the server
- [x] Full test suite and build stay green
