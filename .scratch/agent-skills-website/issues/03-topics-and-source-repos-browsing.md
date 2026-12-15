# 03: Topics & Source Repos — Subject and Upstream Repository Browsing

**What to build:** Browsing and filtering by **Topic** and **Source Repo** across the website: homepage filter controls for **Topic**, **Source Repo**, and **Featured** status; a `/topic` directory and `/topic/<slug>` pages listing all matching **Skills**; and `/<owner>/<repo>` pages for every GitHub **Source Repo** showing cached GitHub stars, upstream link, repo-level `npx skills add <owner>/<repo>` command, and all **Skills** from that repository.

**Blocked by:** 01: Walking Skeleton — Next.js Static App, `sync-skills` Pipeline & Catalog Home

**Status:** ready-for-agent

- [ ] Homepage supports filtering **Skills** by **Topic**, **Source Repo**, and **Featured** status alongside search
- [ ] `/topic` and `/topic/<slug>` static pages list canonical **Topics** and their matching **Skills**
- [ ] `/<owner>/<repo>` static pages render for every **Source Repo** with cached GitHub star count, GitHub repo link, copyable `npx skills add <owner>/<repo>` command, and listed **Skills**
- [ ] Playwright tests verify filtering on `/` and navigation through `/topic/<slug>` and `/<owner>/<repo>` on the built static export
