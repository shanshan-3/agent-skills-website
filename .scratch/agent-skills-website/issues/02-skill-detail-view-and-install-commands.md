# 02: Skill Detail Page — Rendered `SKILL.md`, Bundled File Tree, Install Commands & Copy/Download

**What to build:** Dedicated `/skills/<slug>` detail pages where visitors can inspect every **Skill** in full: formatted `SKILL.md` body, parsed YAML frontmatter metadata (`license`, `compatibility`, `metadata`, `allowed-tools`), optional owner curation notes from the **Curation Manifest**, an interactive file tree to preview bundled files (`references/`, `scripts/`, `assets/`, and companion docs), a visible script-review warning badge when executable `scripts/` are present, an individual `npx skills add <owner>/<repo> --skill <name>` command (using `.skill-lock.json` or manual `sourceRepo` overrides, or falling back to the site's **Well-Known Endpoint** URL for **Local Skills** without an owner), and one-click Copy `SKILL.md` and Download `SKILL.md` actions.

**Blocked by:** 01: Walking Skeleton — Next.js Static App, `sync-skills` Pipeline & Catalog Home

**Status:** ready-for-agent

- [x] Every **Skill** in the catalog has a statically exported `/skills/<slug>` detail page reachable from catalog cards
- [x] Detail page renders formatted `SKILL.md`, frontmatter metadata, and optional owner note
- [x] Interactive bundled file tree lets visitors select and preview `references/`, `scripts/`, `assets/`, and companion text/Markdown files, and displays a clear badge when executable `scripts/` are included
- [x] Install command displays `npx skills add <owner>/<repo> --skill <name>` whenever `.skill-lock.json` or the **Curation Manifest** provides an owner, and falls back to the site **Well-Known Endpoint** URL otherwise
- [x] One-click Copy command, Copy `SKILL.md`, and Download `SKILL.md` controls work in Playwright tests on the built static export
