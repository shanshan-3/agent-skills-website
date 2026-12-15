# Agent Skills Website Specification

Status: ready-for-agent

## Problem Statement

The site owner uses 81 Agent **Skills** across multiple **Source Repos** and local directories, along with developer-focused web **Resources** saved in Chrome bookmarks, but has no unified, shareable, `skills.sh`-style showcase to browse, search, organize, and install them. Existing public directories like `skills.sh` only track global CLI telemetry and cannot showcase **Local Skills** without `.skill-lock.json` entries, personal curation notes, domain **Packs**, or classified developer **Resources**.

## Solution

Build an English-language, static-first Next.js (JavaScript) showcase website branded for `shanshan-3` and deployed at the root of Vercel *(superseded by ADR-0003: deployed under the `/skills` subpath at `https://shanshannn.vercel.app/skills`)*. A repo-synced CLI pipeline snapshots all 81 installed **Skills** (73 tracked in `.skill-lock.json` and 8 without lockfile entries), merges manual metadata from a **Curation Manifest**, imports and classifies developer-only Chrome bookmarks as **Resources** (filtering out non-dev sites like Spotify and private URLs), and generates both a fast dark-first web directory (with light toggle) and machine-readable discovery outputs (`/.well-known/agent-skills/index.json`, `/skills.json`, `/resources.json`, and `/llms.txt`).

## User Stories

1. As a visitor, I want to browse all curated **Skills** on a fast, developer-minimalist homepage, so that I can immediately discover what capabilities the site owner uses.
2. As a visitor, I want to press `/` anywhere on the site to focus the search input, so that I can search **Skills** and **Resources** quickly from the keyboard. *(Narrowed by post-review ticket 05: the shortcut fires only where a search input exists — the home catalog and Resources — and is ignored on pages without one, so `/` never hijacks typing in another field and never errors where there is nothing to focus.)*
3. As a visitor, I want to search **Skills** client-side by name, description, **Topic**, and **Source Repo**, so that I find relevant capabilities instantaneously without waiting on server round-trips.
4. As a visitor, I want to filter **Skills** by **Topic**, **Source Repo**, **Pack**, and **Featured** status, so that I can narrow down the catalog to a specific domain or author.
5. As a visitor, I want to switch between dark mode (default) and light mode, so that I can read comfortably in any lighting environment.
6. As a visitor, I want **Skills** sorted using real, verifiable signals (**Featured** flags, cached GitHub stars, and `.skill-lock.json` installed/updated dates) with zero fake install counters, so that I can trust the signals shown.
7. As a visitor, I want to view a dedicated **Topic** directory and per-**Topic** pages, so that I can explore all **Skills** and related **Resources** within a subject area.
8. As a visitor, I want to view per-**Source Repo** pages, so that I can inspect all **Skills** originating from a single GitHub repository and copy its repo-level `npx skills add` command.
9. As a visitor, I want to open a dedicated **Skill** detail page, so that I can read its full `SKILL.md` instructions, frontmatter metadata (`license`, `compatibility`, `metadata`, `allowed-tools`), and optional owner curation notes.
10. As a visitor, I want to inspect an interactive file tree of a **Skill**'s bundled files (`references/`, `scripts/`, `assets/`, and companion Markdown docs) and preview their contents on the **Skill** detail page, so that I know everything the **Skill** includes before installing it.
11. As a visitor, I want **Skills** that include executable `scripts/` to display a clear visual indicator/badge, so that I can review bundled scripts before trusting or installing them.
12. As a visitor, I want to copy an individual `npx skills add <owner>/<repo> --skill <name>` command on every GitHub-backed **Skill** page (including **Skills** whose owner was manually added in the **Curation Manifest**), so that I can install the exact **Skill** directly from its owner.
13. As a visitor, I want **Local Skills** that have no GitHub **Source Repo** configured to expose a working `npx skills add` command pointing to the site's **Well-Known Endpoint**, so that every one of the 81 **Skills** is installable via CLI.
14. As a visitor, I want a one-click copy button and download button for `SKILL.md` on every **Skill** detail page, so that I can still use a **Skill** even if I do not run `npx skills`.
15. As a visitor, I want to browse a **Packs** directory and per-**Pack** pages organized by domain/discipline (such as UI & Design Craft, Mobile & Expo, Security & Audits, Engineering Workflow, and Writing & Copy), so that I can inspect curated bundles of related **Skills**.
16. As a visitor, I want to copy a single `npx skills add` command on each **Pack** page targeting its **Well-Known Endpoint**, so that I can install every **Skill** in a **Pack** at once.
17. As a visitor, I want to browse a dedicated **Resources** section (`/resources`), filterable by **Topic** and searchable by title/domain/notes, so that I can explore the site owner's curated developer links without cluttering the installable **Skills** catalog.
18. As a visitor, I want **Topic** pages to cross-link related **Resources** alongside **Skills**, so that I can find both agent instructions and human reference sites in one place.
19. As an AI agent or CLI tool, I want the site to serve RFC 8615-compatible **Well-Known Endpoints** (`/.well-known/agent-skills/index.json` and per-**Pack** / per-**Local Skill** indexes plus raw files) at the root domain, so that `npx skills add` works natively against the website URL. *(Root-domain serving superseded by ADR-0003: endpoints live under the `/skills` subpath in production.)*
20. As an AI agent or script, I want to fetch `/skills.json`, `/resources.json`, and `/llms.txt` at the root domain, so that I can programmatically read the pure **Skill** catalog, the pure **Resource** catalog, or a concise LLM-friendly summary of both. *(Root-domain serving superseded by ADR-0003: files live under the `/skills` subpath in production.)*
21. As the site owner, I want to run a single sync command (`sync-skills`) that reads my local `~/.agents/skills/` directory and `.skill-lock.json`, snapshots all installed **Skills** (including the 8 without lockfile entries), strips `.git` and `.env*` files, detects bundled `scripts/`, and caches GitHub star counts without overwriting my **Curation Manifest**, so that keeping the site up to date is fast and safe.
22. As the site owner, I want to manually specify `<owner>/<repo>` overrides, custom notes, **Featured** flags, **Topic** assignments, and domain **Pack** memberships in the **Curation Manifest**, so that I have full editorial control over how all **Skills** and **Packs** appear.
23. As the site owner, I want to run a bookmark import command (`import-bookmarks`) against either a Chrome exported HTML file or Chrome's `Bookmarks` JSON, so that my Chrome bookmarks are converted into classified **Resources**.
24. As the site owner, I want the bookmark importer to automatically exclude private/local URLs (`localhost`, `127.0.0.1`, `file://`, private folders) and non-developer websites (such as Spotify, streaming, shopping, and general social media), and quarantine ambiguous URLs until approved, so that only legitimate developer **Resources** ever appear on the public website.

## Implementation Decisions

- **Framework & Rendering Mode (ADR-0002)**: Build as a Next.js App Router application authored strictly in JavaScript (`.js`/`.jsx` only, zero TypeScript/TSX) with Tailwind CSS, configured for static export (`output: 'export'`) deployed at the root `/` on Vercel *(superseded by ADR-0003: deployed under the `/skills` subpath, `basePath: '/skills'`)*. All search, filtering, and dark/light theme switching run client-side over static build-time data.
- **Data & Sync Architecture (ADR-0001)**: No database, user accounts, runtime server APIs, or telemetry/analytics tracking. All data is repo-synced and committed as structured static snapshots merged with the **Curation Manifest** at build time.
- **Skill Sync Module (`sync-skills`)**:
  - Reads the local installed skills root (`~/.agents/skills/`) and `.skill-lock.json` (v3 format).
  - Supports all installed **Skills** regardless of lockfile presence (preserving the 8 **Skills** without `.skill-lock.json` entries).
  - Strips hidden `.git` directories, `.env*` files, and unsafe frontmatter delimiters before writing snapshots into the repository.
  - Parses `SKILL.md` YAML frontmatter leniently (handling unquoted colons and optional fields per the `agentskills.io` guidelines), extracts `name`, `description`, `license`, `compatibility`, `metadata`, and `allowed-tools`, enumerates bundled files (`scripts/`, `references/`, `assets/`, companion docs), and flags whether executable `scripts/` are present.
  - Fetches and caches GitHub repository star counts per **Source Repo** via an injectable HTTP boundary (gracefully skipping or reusing cached values when offline/rate-limited).
  - Never overwrites owner-authored fields in the **Curation Manifest**.
- **Bookmark Import & Classification Module (`import-bookmarks`)**:
  - Accepts either Chrome's Netscape Bookmark HTML export format or Chrome's local `Bookmarks` JSON structure.
  - Excludes local/private URLs (`localhost`, loopback/private IPs, `file://`, browser internal schemes, and owner-configured private folder names).
  - Applies a developer-only domain/keyword/folder classifier plus a non-dev blocklist (excluding consumer/entertainment/music/social/shopping domains such as `spotify.com`). Links that do not clearly match developer criteria are withheld into a local review report rather than published automatically.
  - Maps accepted developer **Resources** to canonical **Topics** while respecting manual **Topic** overrides and notes in the **Curation Manifest**.
- **Curation Manifest Contract**:
  - Single repo-tracked source of owner overrides keyed by **Skill** slug, **Resource** ID/URL, and **Pack** slug.
  - **Skill** overrides: optional `sourceRepo` (`<owner>/<repo>` for manual owner attribution on the 8 blank **Skills**), `featured` boolean, `note` string, and `topics` array.
  - **Pack** definitions: `slug`, `title`, `description`, `topics`, and ordered list of **Skill** slugs (seeded solely with domain/discipline **Packs**; never "My Daily Workflow" or "Daily Driver").
  - **Resource** overrides: optional `approved`, `topics`, `note`, `featured`.
- **Static Discovery & Distribution Generator**:
  - Emits RFC 8615 **Well-Known Endpoints** (`/.well-known/agent-skills/index.json` plus raw skill files) for every **Local Skill** (any **Skill** without a resolved `<owner>/<repo>`) and path-scoped **Pack** endpoints (`/p/<pack-id>/.well-known/agent-skills/index.json`) so `npx skills add` can install individual **Local Skills** or entire **Packs** directly from the deployed Vercel domain. *(Root-form paths superseded by ADR-0003 subpath deployment: served below `/skills` in production.)*
  - Emits `/skills.json` (pure **Skill** and **Pack** catalog), `/resources.json` (pure **Resource** catalog), and `/llms.txt` (structured summary with separate sections for **Skills**/**Packs** and **Resources**).
- **Install Command Resolution Rule**:
  - If a **Skill** has a resolved **Source Repo** (from `.skill-lock.json` or manual `sourceRepo` override in the **Curation Manifest**), display `npx skills add <owner>/<repo> --skill <name>`.
  - Otherwise, display `npx skills add https://<site-domain>/s/<slug>` backed by its **Well-Known Endpoint**.
  - Every **Skill** detail page also provides one-click Copy `SKILL.md` and Download `SKILL.md`.
- **Web Routes & Visual System**:
  - Routes: `/` (catalog home with search, filters, Featured/Topic/Source Repo facets), `/skills/<slug>` (detail view with `SKILL.md`, frontmatter, file-tree preview, `scripts/` indicator, install command, copy/download), `/topic` & `/topic/<slug>`, `/<owner>/<repo>` (Source Repo overview), `/packs` & `/p/<pack-id>`, and `/resources`.
  - Visual style: Dark-first developer-minimalist aesthetic inspired by `skills.sh` with a persisted light/dark mode toggle, monospace CLI install bars, `/` keyboard search shortcut, and `shanshan-3` branding.

## Testing Decisions

- **Good Test Philosophy**: Tests assert strictly on external, observable outputs and user-facing behavior without mocking internal helpers or asserting on implementation details.
- **Seam 1 — Data Pipeline (`sync-skills`, `import-bookmarks`, and static discovery generation)**:
  - Tested using Node's built-in test runner against isolated temporary fixture directories (sample `SKILL.md` trees with bundled files, `.skill-lock.json`, Chrome HTML and JSON bookmark fixtures, and a **Curation Manifest** fixture), injecting only a stubbed HTTP response for GitHub star fetches.
  - Verifies: inclusion of both locked and lockfile-less **Skills**, manual `<owner>/<repo>` override resolution, `.git`/`.env*` stripping, `scripts/` detection flag, preservation of **Curation Manifest** edits, exclusion of non-dev sites (e.g., Spotify) and private/local URLs, **Topic** classification, and schema/content validity of generated `/.well-known/agent-skills/index.json`, `/skills.json`, `/resources.json`, and `/llms.txt`.
- **Seam 2 — Built Static Website (`out/` in a real browser)**:
  - Tested with Playwright against the served Next.js static export (`next build`) covering all core user journeys: `/` keyboard shortcut search, filtering by **Topic**, **Source Repo**, and **Featured**, dark/light toggle, **Skill** detail rendering (`SKILL.md`, frontmatter, file tree preview, `scripts/` indicator, `npx skills add` command, copy/download), **Pack** install commands, and `/resources` browsing/filtering.
- **Prior Art**: This is a greenfield repository with no existing code or tests; these two test suites establish the project's test harness.

## Out of Scope

- Live database, backend server APIs, user accounts, authentication, or public web submission forms.
- Global `npx skills` telemetry collection, fake/synthetic install counts, or custom visitor click-tracking analytics.
- TypeScript (`.ts`/`.tsx` files).
- Publishing non-developer Chrome bookmarks (e.g., Spotify, entertainment, shopping, social) or private/local URLs.
- Any pack or badge named "My Daily Workflow" or "Daily Driver".

## Further Notes

- The owner's machine currently has 81 installed **Skills** in `C:\Users\Administrator\.agents\skills\` (73 in `.skill-lock.json` across 23 GitHub repositories, plus 8 without lockfile entries: `design`, `design-system`, `security-best-practices`, `supabase-postgres-best-practices`, `ui-styling`, `ui-ux-audit`, `ui-ux-pro-max`, `website-audit`).
- The owner will supply `<owner>/<repo>` values manually in the **Curation Manifest** for the 8 blank **Skills** (with **Well-Known Endpoint** fallback for any left blank).
- Chrome's local `User Data` profiles on the current machine currently contain no bookmarks, so the owner will export a Chrome bookmarks `.html` file (or populate Chrome later) and run `import-bookmarks` to ingest developer **Resources**.
