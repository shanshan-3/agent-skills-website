# 05: Dev-Only Chrome Bookmarks Import & `/resources` Directory

**What to build:** Developer-only Chrome bookmark ingestion and browsing: an `import-bookmarks` CLI command that reads either Chrome's exported Netscape HTML file or Chrome's local `Bookmarks` JSON, automatically drops private/local URLs (`localhost`, loopback/private IPs, `file://`, browser-internal schemes, private folders) and non-developer websites (such as Spotify, streaming, shopping, and general social media), quarantines ambiguous URLs into a review report until approved, classifies developer **Resources** into canonical **Topics** (honoring **Curation Manifest** overrides and notes), displays them on a dedicated searchable/filterable `/resources` page plus cross-links on `/topic/<slug>` pages, and emits `/resources.json` plus a dedicated **Resources** section in `/llms.txt` without polluting `/skills.json` or `/.well-known/agent-skills/`.

**Blocked by:** 03: Topics & Source Repos — Subject and Upstream Repository Browsing; 04: Domain Packs & Agent Discovery — Packs Pages, Well-Known Endpoints, `/skills.json` & `/llms.txt`

**Status:** ready-for-agent

- [x] `import-bookmarks` accepts both Chrome exported `.html` and Chrome `Bookmarks` JSON fixtures
- [x] Private/local URLs (`localhost`, `127.0.0.1`, `file://`, private folders) and non-developer sites (e.g., `spotify.com`) are excluded automatically, and ambiguous URLs are quarantined into a review report instead of published
- [x] Accepted developer **Resources** are classified into **Topics** with **Curation Manifest** overrides and notes preserved
- [x] `/resources` renders searchable, **Topic**-filterable **Resources**, and `/topic/<slug>` pages cross-link matching **Resources**
- [x] `/resources.json` and the **Resources** section of `/llms.txt` are generated while `/skills.json` and `/.well-known/agent-skills/` remain pure **Skill**/**Pack** outputs
- [x] Node pipeline tests and Playwright browser tests verify dev-only filtering, classification, `/resources` UI, and pure separation from **Skills**
