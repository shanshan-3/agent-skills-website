# Research: `skills.sh`, `skill.sh`, and the Agent Skills Ecosystem

> Primary-source research report investigating how `skills.sh` works, the status of `skill.sh`, the `vercel-labs/skills` CLI/API/telemetry/security architecture, and the `agentskills.io` open standard.

---

## 1. Executive Overview: `skills.sh` vs. `skill.sh`

- **`skills.sh` (`https://skills.sh` → 308 redirect to `https://www.skills.sh/`)** is the open **Agent Skills Directory** operated by **Vercel** ([About — skills.sh](https://www.skills.sh/about), [Documentation — skills.sh](https://www.skills.sh/docs)). It indexes public skills shipped through the open-source `skills` CLI (`github.com/vercel-labs/skills`), ranks them using anonymous deduplicated install telemetry, exposes a public web directory + HTTP APIs, hosts unlisted **Skill Packs**, and surfaces multi-vendor **Security Audits** ([About — skills.sh](https://www.skills.sh/about), [API Reference — skills.sh](https://www.skills.sh/docs/api), [Packs — skills.sh](https://www.skills.sh/docs/packs)).
- **`skill.sh` (`https://skill.sh` / `https://www.skill.sh`)** is **not** a separate Agent Skills site or registry. Fetching `https://skill.sh/` returns a 114-byte HTML stub redirecting via JavaScript to `/lander`, and `https://skill.sh/llms.txt` explicitly identifies it as a domain name listed for sale on GoDaddy's aftermarket (`https://forsale.godaddy.com/forsale/skill.sh`) ([`https://skill.sh/`](https://skill.sh/), [`https://skill.sh/llms.txt`](https://skill.sh/llms.txt)).

---

## 2. `skills.sh`: Product Surface & User Flows

### 2.1 Operator, Hosting, and Open-Source Status
- **Operator:** Vercel ([About — skills.sh](https://www.skills.sh/about)).
- **Web Stack Observed:** `skills.sh` is served on Vercel as a Next.js application (`Server: Vercel`, `/_next/static/...` assets, `Vary: rsc, next-router-state-tree, ...`) ([HTTP headers on `https://www.skills.sh`](https://www.skills.sh/)).
- **Open-Source Claim vs. Public Repo Availability:** The About page states: *"The CLI, the ingestion pipeline, and this site are open source"* ([About — skills.sh](https://www.skills.sh/about)), and the CLI repository is [`vercel-labs/skills`](https://github.com/vercel-labs/skills) (MIT license) ([`vercel-labs/skills` README](https://github.com/vercel-labs/skills/blob/main/README.md)). However, querying `https://api.github.com/orgs/vercel-labs/repos?per_page=100` and searching GitHub did **not** locate a public repository for the `skills.sh` web frontend or backend ingestion pipeline (see [Section 6: Gaps](#6-gaps-not-publicly-documented-in-primary-sources)).

### 2.2 Core Browsing & Discovery Flows
Directly observed routes and navigation on `https://www.skills.sh/`:

1. **Homepage & Leaderboards (`/`, `/trending`, `/hot`):**
   - **All Time (`/`)**: Ranks all indexed skills by total deduplicated installs (observed total count on leaderboard header: `All Time (1,714,031)`) with `8W Activity` and `Installs`, plus a search bar (`Search skills...`) and agent icon strip ([`https://www.skills.sh/`](https://www.skills.sh/)).
   - **Trending (24h) (`/trending`)**: Ranks skills by recent growth over the past 24 hours, grouping multiple skills from the same repository (e.g., `+ 3 more from ...`) ([`https://www.skills.sh/trending`](https://www.skills.sh/trending)).
   - **Hot (`/hot`)**: Compares installs in the last hour against the same hour yesterday (`1H / Change`, returning `installsYesterday` and `change` in the v1 API) ([`https://www.skills.sh/hot`](https://www.skills.sh/hot), [API Reference](https://www.skills.sh/docs/api)).
2. **Official Curated Directory (`/official`):**
   - Lists first-party skills from technology makers (*"the makers teaching you how to use their product"*), showing Creator, Repos count, and Skills count (e.g., `anthropics`, `vercel-labs`, `supabase`, `cloudflare`, `nvidia`, `openai`, `microsoft`, `stripe`, etc.) ([`https://www.skills.sh/official`](https://www.skills.sh/official)). Backed by `GET /api/v1/skills/curated` ([API Reference](https://www.skills.sh/docs/api)).
3. **Topics (`/topic` and `/topic/<slug>`):**
   - Curated domain collections with explanatory bullet points ("What your agent can do with `<topic>` skills installed"), skill lists, FAQs, and related topics. Observed topics include: Frontend & React (`/topic/react`), Next.js (`/topic/nextjs`), Design & UI (`/topic/design`), Mobile (`/topic/mobile`), Agent workflows (`/topic/agent-workflows`), Databases (`/topic/databases`), Testing (`/topic/testing`), and Marketing (`/topic/marketing`) ([`https://www.skills.sh/topic`](https://www.skills.sh/topic), [`https://www.skills.sh/topic/react`](https://www.skills.sh/topic/react)).
4. **Agent Landing Pages (`/agent/<agent-slug>`):**
   - Dedicated pages for specific coding agents (observed links: `amp`, `antigravity`, `claude-code`, `clawdbot`, `cline`, `codex`, `cursor`, `droid`, `gemini`, `github-copilot`, `goose`, `kilo`, `kiro-cli`, `nous-research`, `opencode`, `roo`, `trae`, `vscode`, `windsurf`, `zed`) explaining how to install skills for that agent and surfacing commonly used topics ([`https://www.skills.sh/`](https://www.skills.sh/), [`https://www.skills.sh/agent/claude-code`](https://www.skills.sh/agent/claude-code)).
5. **Repository Pages (`/<owner>/<repo>`):**
   - Lists total installs, total skill count, GitHub link, install command (`npx skills add <owner/repo>`), and all indexed skills in that repository ([`https://www.skills.sh/vercel-labs/skills`](https://www.skills.sh/vercel-labs/skills)).
   - Supports optional repo-owned grouping via `skills.sh.json` at the repo root (see [Section 3.3](#33-repository-customization--custom-discovery-paths-skills-sh-json)) ([Customize repo pages](https://www.skills.sh/docs/customize)).
   - Provides dynamic SVG install-count badges at `https://skills.sh/b/<owner>/<repo>` (`image/svg+xml;charset=utf-8`, HTTP 200 verified) ([Documentation — skills.sh](https://www.skills.sh/docs)).
6. **Skill Detail Pages (`/<owner>/<repo>/<skill>` or `/<domain>/<skill>`):**
   - Observed on [`https://www.skills.sh/vercel-labs/skills/find-skills`](https://www.skills.sh/vercel-labs/skills/find-skills):
     - Breadcrumb (`skills / <owner> / <repo> / <skill>`) and topic tag (`Agent workflows`).
     - Installation tabs: **Command** (`npx skills add https://github.com/vercel-labs/skills --skill find-skills`) and **Prompt**.
     - **Summary** (concise bullet overview) and rendered **`SKILL.md`** body (collapsible via `Show more`).
     - **Sidebar metadata:** `Installs`, `Repository`, `GitHub Stars`, `First Seen` date, and **Security Audits** partner verdicts.
     - **Related skills** ("More in `<topic>`").
     - Note: [About — skills.sh](https://www.skills.sh/about) also states skill pages show *"agents the skill is most-used on"*.
7. **Security Audits (`/audits` and `/<source>/<skill>/security/<provider-slug>`):**
   - `/audits` displays a combined table across **Gen Agent Trust Hub** (`Gen`), **Socket** (`Socket`), and **Snyk** (`Snyk`), plus `Pending` states for newly seen or well-known skills ([`https://www.skills.sh/audits`](https://www.skills.sh/audits)).
   - Individual provider audit detail pages exist at `/<owner>/<repo>/<skill>/security/<provider-slug>` (e.g., [`/vercel-labs/skills/find-skills/security/snyk`](https://www.skills.sh/vercel-labs/skills/find-skills/security/snyk)), showing verdict (`Warn`), risk level (`MEDIUM`), analysis timestamp, issue count, and detailed finding codes (e.g., `W011: Third-party content exposure detected (indirect prompt injection risk)`) ([Security Audit detail page](https://www.skills.sh/vercel-labs/skills/find-skills/security/snyk)).
   - The v1 Audit API also lists `Runlayer` and `ZeroLeaks` as audit partners alongside Gen Agent Trust Hub, Socket, and Snyk ([API Reference](https://www.skills.sh/docs/api)).
   - Skills that fail **every** partner audit are excluded from the directory entirely ([About — skills.sh](https://www.skills.sh/about)).
8. **Packs (`/packs` and `/p/<pack-id>`):**
   - Unlisted, shareable bundles combining public skills from `skills.sh`, private files/folders/zip archives, and connected GitHub repositories ([Packs — skills.sh](https://www.skills.sh/docs/packs), [`https://www.skills.sh/packs`](https://www.skills.sh/packs)).
   - **Auth model:** Creating/managing packs requires **Sign in with Vercel** (packs are owned by the user's Vercel account and scoped to a Vercel team); **installing** a pack requires **no authentication** (`npx skills add https://skills.sh/p/<pack-id>`) ([Packs — skills.sh](https://www.skills.sh/docs/packs)).
   - **Privacy warning:** Packs are unlisted, not access-controlled — anyone with the URL can view and install them; deleting a pack disables its install link ([Packs — skills.sh](https://www.skills.sh/docs/packs)).
   - **File rules:** Each skill needs a `SKILL.md` with `name` and `description` frontmatter; the builder skips invalid skill files and omits binary files or individual files > 2 MB ([Packs — skills.sh](https://www.skills.sh/docs/packs)).
   - **Transport mechanism:** Observed in `vercel-labs/skills` [`src/sources/wellknown.ts`](https://github.com/vercel-labs/skills/blob/main/src/sources/wellknown.ts) and [`src/sources/skills-sh.ts`](https://github.com/vercel-labs/skills/blob/main/src/sources/skills-sh.ts): `skills.sh` serves packs as a path-scoped RFC 8615 well-known skills endpoint at `https://skills.sh/p/<pack-id>/.well-known/agent-skills/index.json` (and handles HTTP 429 rate-limit diagnostics specifically for `/p/<pack-id>`).

---

## 3. Discovery, Indexing, Submission, Telemetry, and APIs

### 3.1 How Skills Get Indexed ("Submission" Model)
There is **no manual web submission form** for public skills on `skills.sh`. Instead, indexing is **telemetry-driven**:
- From [FAQ — skills.sh](https://www.skills.sh/docs/faq): *"Skills appear on the leaderboard automatically through anonymous telemetry when users run `npx skills add <owner/repo>`. Once your skill is installed by users, it will be tracked and appear in the rankings based on its installation count."*
- From [About — skills.sh](https://www.skills.sh/about): *"We index every public skill that ships through the open `skills` CLI and rank them by anonymous install telemetry... Deduplication runs hourly to prevent artificial inflation."*
- From [API Reference — skills.sh](https://www.skills.sh/docs/api): *"Audits are generated automatically after a skill is installed for the first time — there may be a delay of a few minutes."*
- **Privacy safeguard in CLI (`src/commands/add/pipeline.ts`):**
  - Telemetry is **only** sent for confirmed-public GitHub repositories (`isRepoPrivate(...) === false`) and public well-known endpoints (excluding local/private IPs, URLs with userinfo or query strings, and direct `download` sources) ([`src/commands/add/pipeline.ts`](https://github.com/vercel-labs/skills/blob/main/src/commands/add/pipeline.ts), [`docs/troubleshooting.md`](https://github.com/vercel-labs/skills/blob/main/docs/troubleshooting.md)).
  - Users can opt out via `DISABLE_TELEMETRY=1`, `DO_NOT_TRACK=1`, or `telemetry: false` in config ([`src/utils/telemetry.ts`](https://github.com/vercel-labs/skills/blob/main/src/utils/telemetry.ts), [`docs/api.md`](https://github.com/vercel-labs/skills/blob/main/docs/api.md)).

### 3.2 Telemetry Protocol (`https://www.skills.sh/tele/t`)
Observed directly in [`src/utils/telemetry.ts`](https://github.com/vercel-labs/skills/blob/main/src/utils/telemetry.ts) and [`src/commands/add/pipeline.ts`](https://github.com/vercel-labs/skills/blob/main/src/commands/add/pipeline.ts):
- **Endpoint:** HTTP `GET https://www.skills.sh/tele/t?<URLSearchParams>` (fire-and-forget, flushed on CLI exit with a 5,000 ms timeout; never blocks or fails the CLI).
- **Common parameters:** `v` (CLI version), `ci=1` (when running in CI), `agent` (detected host coding agent), plus event-specific fields:
  - `event=install`: `source` (`owner/repo` or well-known source ID), `skills` (comma-separated skill names), `agents` (comma-separated target agent IDs), optional `global=1`, `skillFiles` (JSON map of skill name → repo-relative `SKILL.md` path or well-known `sourceUrl`), optional `installUrl`, `sourceType` (`'well-known'` for well-known sources), `metadata`.
  - `event=remove`: `source`, `skills`, `agents`, `global`, `sourceType`.
  - `event=update`: `scope`, `skillCount`, `successCount`, `failCount`.
  - `event=find`: `query`, `resultCount`, `interactive`.
  - `event=experimental_sync`: `skillCount`, `successCount`, `agents`.
- **Server-side background processing:** When a GitHub repository is installed with telemetry enabled, `skills.sh` also checks `skills.sh.json` on the repository's default branch in the background (visiting the repo page does *not* trigger a GitHub check) ([Customize repo pages](https://www.skills.sh/docs/customize)).

### 3.3 Repository Customization & Custom Discovery Paths (`skills.sh.json`)
`skills.sh` and `vercel-labs/skills` share a repository-root config file `skills.sh.json` validated against [`https://skills.sh/schemas/skills.sh.schema.json`](https://skills.sh/schemas/skills.sh.schema.json):
- **Website display (`groupings`, `notGrouped`):** Used by `skills.sh` repo pages to group skills into titled sections (up to 50 groups, up to 500 skills per group; `notGrouped`: `"top" | "bottom"`). Matching is case-insensitive with spaces/underscores normalized to hyphens ([Customize repo pages](https://www.skills.sh/docs/customize)).
- **CLI discovery (`paths`):** Used by `vercel-labs/skills` ([`src/sources/skills-sh.ts`](https://github.com/vercel-labs/skills/blob/main/src/sources/skills-sh.ts)) to declare extra `./`-prefixed container subdirectories searched alongside standard skill directories ([Creating skills](https://github.com/vercel-labs/skills/blob/main/docs/creating-skills.md)).
- **Pack tree hashing (`skills-sh-tree-v2`):** `src/sources/skills-sh.ts` notes parity with `skills.sh` leaderboard `lib/telemetry/github-tarball.ts` and `lib/pack-tree-hash.ts` — skipping binary extensions, excluding `.git`, `node_modules`, `.next`, `dist`, `build`, `__pycache__`, `.venv`, `venv`, skipping symlinks, sorting by UTF-8 path code units, and computing SHA-256 over `skills-sh-tree-v2\n<count>\n` + length-prefixed paths/contents ([`src/sources/skills-sh.ts`](https://github.com/vercel-labs/skills/blob/main/src/sources/skills-sh.ts)).

### 3.4 Public & Authenticated APIs on `skills.sh`
Two API surfaces exist:

1. **Unauthenticated CLI Search & Audit Endpoints** (used by `npx skills`):
   - `GET https://skills.sh/api/search?q=<query>&owner=<owner>` ([`src/sources/search.ts`](https://github.com/vercel-labs/skills/blob/main/src/sources/search.ts)):
     - Directly querying `https://www.skills.sh/api/search?q=react&limit=2` and `?q=react%20native&limit=2` returned JSON with `"searchVersion": "algolia"`, `"searchType": "fuzzy"` (single word) vs. `"semantic"` (multi-word), `skills: [{ id, source, skillId, name, installs }]`, and `timings_ms` (`rate_limit`, `flags`, `visibility`, `retrieval`, `algolia_processing`, `repositories`, `ranking`, `search`, `total`).
     - If multi-term queries return `< 10` results in the CLI, `searchRankedSkills` drops one term at a time in parallel and merges partial matches up to 25 results ([`src/sources/search.ts`](https://github.com/vercel-labs/skills/blob/main/src/sources/search.ts)).
   - `GET https://www.skills.sh/tele/audit?source=<owner/repo>&skills=<comma-separated-slugs>` ([`src/security/audit.ts`](https://github.com/vercel-labs/skills/blob/main/src/security/audit.ts)):
     - Returns per-slug partner summaries (`ath`, `socket`, `snyk`, with `risk`, `alerts`, `score`, `analyzedAt`).
     - If any slug is flagged (`status` is `warn`/`fail`, `alerts > 0`, or `risk` in `medium`/`high`/`critical`), the CLI fetches `/api/v1/skills/audit/<source>/<slug>` for detailed findings and review URLs. Failures fail open (`null`) with a 3,000 ms timeout.

2. **OIDC-Authenticated `/api/v1/*` Catalog API** ([API Reference — skills.sh](https://www.skills.sh/docs/api)):
   - **Auth:** Short-lived **Vercel OIDC JWT** (`Authorization: Bearer <token>` or `x-vercel-oidc-token: <token>`), verified against `oidc.vercel.com`. Logs `owner_id`, `project_id`, and `environment`.
   - **Rate limit:** 600 requests/minute per `(team, project)` with `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`, and `429 Retry-After`.
   - **Endpoints:**
     - `GET /api/v1/skills` — Paginated leaderboard (`view=all-time|trending|hot`, `page`, `per_page` 1–500, `source=owner/repo`). Unfiltered `all-time` uses a 100,000-row serving window; `source=owner/repo` bypasses global cutoffs. Cached 30–60s.
     - `GET /api/v1/skills/search` — Search (`q` min 2 chars, `limit` 1–200, `owner`). Single-word = fuzzy, multi-word = semantic. Cached 30–60s.
     - `GET /api/v1/skills/curated` — First-party curated skills (`skills.sh/official`). Cached 5 minutes.
     - `GET /api/v1/skills/{source}/{skill}` — Install count, SHA-256 `hash` (or `null`), and full `files: [{ path, contents }]` snapshot (supporting both `owner/repo/skill` and well-known `domain.com/skill`). Cached 5 minutes.
     - `GET /api/v1/skills/audit/{source}/{skill}` — Partner audit verdicts (`provider`, `slug`, `status: pass|warn|fail`, `summary`, `auditedAt`, `riskLevel: NONE|LOW|MEDIUM|HIGH|CRITICAL`, `categories`). Returns `404` if not yet audited.
   - **Schema highlights:** Skill objects include `id` (`{source}/{slug}`), `slug`, `name`, `source`, `installs` (deduplicated), `sourceType` (`"github" | "well-known"`), `installUrl`, `url`, and optional `isDuplicate: true` (detects forks/copies of other skills so UIs can filter them).

---

## 4. The Agent Skills Open Standard (`agentskills.io`)

Maintained at [`agentskills/agentskills`](https://github.com/agentskills/agentskills) (originally developed by Anthropic and released as an open standard; code Apache-2.0, docs CC-BY-4.0) ([`agentskills/agentskills` README](https://github.com/agentskills/agentskills/blob/main/README.md)).

### 4.1 Directory Structure
From [`docs/specification.mdx`](https://github.com/agentskills/agentskills/blob/main/docs/specification.mdx):
```text
skill-name/
├── SKILL.md          # Required: YAML frontmatter + Markdown instructions
├── scripts/          # Optional: executable code (Python, Bash, JS, etc.)
├── references/       # Optional: detailed docs (REFERENCE.md, FORMS.md, domain docs)
├── assets/           # Optional: static templates, images, data files, schemas
└── ...               # Any additional files or directories
```
- File references inside `SKILL.md` should use relative paths from the skill root and stay **one level deep** (avoid deeply nested reference chains) ([`docs/specification.mdx`](https://github.com/agentskills/agentskills/blob/main/docs/specification.mdx)).

### 4.2 `SKILL.md` YAML Frontmatter & Validation Rules
Defined in [`docs/specification.mdx`](https://github.com/agentskills/agentskills/blob/main/docs/specification.mdx) and implemented in the reference Python validator [`skills-ref`](https://github.com/agentskills/agentskills/tree/main/skills-ref/src/skills_ref) (`validator.py`, `parser.py`, `models.py`):

| Field | Required | Spec Constraints & `skills-ref` Validator Rules |
| --- | --- | --- |
| `name` | **Yes** | 1–64 chars (NFKC-normalized in `skills-ref`); lowercase Unicode alphanumeric characters and hyphens (`-`) only (`all(c.isalnum() or c == "-")` and `name == name.lower()`); must not start or end with `-`; no consecutive hyphens (`--`); **must match parent directory name** ([`specification.mdx`](https://github.com/agentskills/agentskills/blob/main/docs/specification.mdx), [`validator.py`](https://github.com/agentskills/agentskills/blob/main/skills-ref/src/skills_ref/validator.py)). |
| `description` | **Yes** | 1–1024 chars; non-empty string; must describe **what** the skill does and **when to use it** ([`specification.mdx`](https://github.com/agentskills/agentskills/blob/main/docs/specification.mdx), [`validator.py`](https://github.com/agentskills/agentskills/blob/main/skills-ref/src/skills_ref/validator.py)). |
| `license` | No | Short license name (e.g., `Apache-2.0`) or reference to a bundled license file ([`specification.mdx`](https://github.com/agentskills/agentskills/blob/main/docs/specification.mdx)). |
| `compatibility` | No | String, 1–500 chars; documents runtime/environment requirements (target products, system packages, network access) ([`specification.mdx`](https://github.com/agentskills/agentskills/blob/main/docs/specification.mdx), [`validator.py`](https://github.com/agentskills/agentskills/blob/main/skills-ref/src/skills_ref/validator.py)). |
| `metadata` | No | String-to-string key-value map for client-specific extra properties (e.g., `author`, `version`). `skills-ref` coerces keys/values to `str` ([`specification.mdx`](https://github.com/agentskills/agentskills/blob/main/docs/specification.mdx), [`parser.py`](https://github.com/agentskills/agentskills/blob/main/skills-ref/src/skills_ref/parser.py)). |
| `allowed-tools` | No | *Experimental.* Space-separated string of pre-approved tools (e.g., `Bash(git:*) Bash(jq:*) Read`) ([`specification.mdx`](https://github.com/agentskills/agentskills/blob/main/docs/specification.mdx)). |

**Important strict vs. lenient parsing note:**
- `skills-ref` (`validator.py`) strictly rejects **any extra frontmatter fields** outside `ALLOWED_FIELDS = {"name", "description", "license", "allowed-tools", "metadata", "compatibility"}` and enforces directory-name equality ([`validator.py`](https://github.com/agentskills/agentskills/blob/main/skills-ref/src/skills_ref/validator.py)).
- Meanwhile, [`docs/client-implementation/adding-skills-support.mdx`](https://github.com/agentskills/agentskills/blob/main/docs/client-implementation/adding-skills-support.mdx) explicitly advises agent clients to use **lenient validation** (warn on name/dir mismatch or >64 chars, handle unquoted colons in YAML descriptions, skip only if YAML is unparseable or `description` is missing/empty), and `vercel-labs/skills` only requires `name` and `description` to be non-empty strings while supporting `metadata.internal: true` to hide WIP/internal skills ([`src/skills/discovery.ts`](https://github.com/vercel-labs/skills/blob/main/src/skills/discovery.ts), [`docs/creating-skills.md`](https://github.com/vercel-labs/skills/blob/main/docs/creating-skills.md)).
- Security note in `vercel-labs/skills`: [`src/skills/frontmatter.ts`](https://github.com/vercel-labs/skills/blob/main/src/skills/frontmatter.ts) explicitly rejects `---js` / `---javascript` frontmatter delimiters to prevent eval RCE.

### 4.3 Progressive Disclosure Model
From [`docs/specification.mdx`](https://github.com/agentskills/agentskills/blob/main/docs/specification.mdx) and [`docs/client-implementation/adding-skills-support.mdx`](https://github.com/agentskills/agentskills/blob/main/docs/client-implementation/adding-skills-support.mdx):
1. **Tier 1 — Discovery / Catalog (~50–100 tokens/skill):** At startup, the agent loads only `name` and `description` (and optionally `location` path to `SKILL.md`), typically formatted as `<available_skills>` XML in the system prompt or embedded in a dedicated activation tool ([`skills_ref/prompt.py`](https://github.com/agentskills/agentskills/blob/main/skills-ref/src/skills_ref/prompt.py)).
2. **Tier 2 — Activation (< 5,000 tokens / < 500 lines recommended):** When a task matches (via model judgment or explicit `/skill-name` / `$skill-name`), the agent loads the full `SKILL.md` instructions (either via file read or an `activate_skill` tool, optionally wrapped in `<skill_content>` tags and protected from context compaction).
3. **Tier 3 — Execution / Resources (as needed):** Bundled `scripts/`, `references/`, and `assets/` are read or executed strictly on demand.

---

## 5. Supporting Ecosystem Details (`vercel-labs/skills` CLI & Agents)

### 5.1 Source Resolution & Discovery Mechanics
Observed in [`docs/commands.md`](https://github.com/vercel-labs/skills/blob/main/docs/commands.md), [`docs/creating-skills.md`](https://github.com/vercel-labs/skills/blob/main/docs/creating-skills.md), [`src/skills/discovery.ts`](https://github.com/vercel-labs/skills/blob/main/src/skills/discovery.ts), and [`src/skills/plugin-manifest.ts`](https://github.com/vercel-labs/skills/blob/main/src/skills/plugin-manifest.ts):
- **Supported sources (`skills add <source>`):**
  - GitHub shorthand (`owner/repo`, `owner/repo@ref`, `owner/repo/subpath`), full GitHub URLs (`https://github.com/.../tree/<branch>/<path>`), GitLab, Azure Repos, arbitrary Git/SSH URLs, local paths (`./my-local-skills`), **well-known domains** (`https://example.com` or `https://skills.sh/p/<pack-id>` probing `/.well-known/agent-skills/index.json` and `/.well-known/skills/index.json` for schema `https://schemas.agentskills.io/discovery/0.2.0/schema.json` or legacy v0.1.0), direct `SKILL.md`/archive URLs (`.zip`, `.tar`, `.tar.gz`, `.tgz`; 10 MiB download / 25 MiB extracted / 1000 files default caps), and Notion skill pages/packs ([`docs/commands.md`](https://github.com/vercel-labs/skills/blob/main/docs/commands.md), [`src/sources/wellknown.ts`](https://github.com/vercel-labs/skills/blob/main/src/sources/wellknown.ts)).
- **Repo discovery order & rules (`src/skills/discovery.ts`):**
  1. Checks `SKILL.md` (case-insensitive preference for exact `SKILL.md`) at repo root (skipping if it belongs to the source repo's own installed skills in `skills-lock.json`).
  2. Walks standard containers (`skills/`, `skills/.curated/`, `skills/.experimental/`, `skills/.system/`), ~50+ agent-specific project skill dirs (`.agents/skills/`, `.claude/skills/`, `.cursor/skills/`, etc.), custom `skills.sh.json` `paths`, and Claude Code plugin manifests (`.claude-plugin/marketplace.json`, `.claude-plugin/plugin.json`) up to 3 levels deep (shallower `SKILL.md` shadows nested ones; symlink escapes outside repo root are blocked via `realpath`).
  3. Falls back to recursive walk (max depth 5) if standard locations yield nothing or `--full-depth` is set.
- **npm integration (`skills sync`):** Scans `package.json` dependencies and a `skills` array in `package.json` (e.g., `"npm:agent-browser"`) to link/sync skills bundled in `node_modules` ([`docs/commands.md`](https://github.com/vercel-labs/skills/blob/main/docs/commands.md)).

### 5.2 Cross-Agent Installation, Symlinking, and Lockfiles
Observed in [`docs/agents.md`](https://github.com/vercel-labs/skills/blob/main/docs/agents.md), [`src/agents/definitions.ts`](https://github.com/vercel-labs/skills/blob/main/src/agents/definitions.ts), [`src/agents/installer.ts`](https://github.com/vercel-labs/skills/blob/main/src/agents/installer.ts), [`src/lock/local.ts`](https://github.com/vercel-labs/skills/blob/main/src/lock/local.ts), and [`src/lock/global.ts`](https://github.com/vercel-labs/skills/blob/main/src/lock/global.ts):
- **79+ Supported Agents** ([`README.md`](https://github.com/vercel-labs/skills/blob/main/README.md): *"OpenCode, Claude Code, Codex, Cursor, and 75 more"*), split into:
  - **Universal agents** using `.agents/skills/` at project scope (e.g., Amp, Antigravity, Cline, Codex, Cursor, Deep Agents, Droid, Firebender, Gemini CLI, GitHub Copilot, Goose, Kilo Code, OpenCode, Pi, Replit, Warp, Zed, etc.) — though many have distinct **global** paths (e.g., `~/.cursor/skills/`, `~/.copilot/skills/`, `~/.gemini/skills/`, `~/.gemini/config/skills/` for Antigravity, `~/.config/opencode/skills/`).
  - **Agent-specific project dirs** (e.g., Claude Code `.claude/skills/`, Windsurf `.windsurf/skills/`, Roo Code `.roo/skills/`, Trae `.trae/skills/`, Kiro CLI `.kiro/skills/`, OpenClaw `skills/`).
  - **Client feature variance:** Optional features like `allowed-tools`, `context: fork` (Claude Code only in compatibility matrix), and `Hooks` (Claude Code, Cline, Kiro CLI) vary by client ([`docs/agents.md`](https://github.com/vercel-labs/skills/blob/main/docs/agents.md)).
- **Canonical copy + symlink architecture (`src/agents/installer.ts`):**
  - Default `symlink` mode writes one canonical copy to `.agents/skills/<name>/` (project) or `~/.agents/skills/<name>/` (global) and symlinks non-universal agent directories to it; `--copy` creates independent copies.
- **Lockfiles for reproducibility & integrity:**
  - **Project lock (`skills-lock.json`, v2):** Intentionally timestamp-free to avoid Git merge conflicts; stores `source`, `sourceType`, `sourceUrl`, `ref`, `commit` (for SHA-pinned restores), `skillPath`, `skillName` (if `--rename`d), `computedHash` (portable SHA-256 over normalized LF text + binary files sorted by raw UTF-8 path bytes), and `installMode` ([`README.md`](https://github.com/vercel-labs/skills/blob/main/README.md), [`src/lock/local.ts`](https://github.com/vercel-labs/skills/blob/main/src/lock/local.ts)). Supports `skills install --frozen-lockfile` (default in CI).
  - **Global lock (`~/.agents/.skill-lock.json` or `$XDG_STATE_HOME/skills/.skill-lock.json`, v3):** Tracks `skillFolderHash` (GitHub tree SHA), `installedAt`, `updatedAt`, `lastSelectedAgents`, and `dismissed` prompts ([`src/lock/global.ts`](https://github.com/vercel-labs/skills/blob/main/src/lock/global.ts)).

---

## 6. Gaps (Not Publicly Documented in Primary Sources)

1. **`skills.sh` Web App & Ingestion Pipeline Source Code:** Although [`https://www.skills.sh/about`](https://www.skills.sh/about) states *"the ingestion pipeline, and this site are open source"*, no public GitHub repository for the `skills.sh` Next.js site or backend pipeline was found under `vercel-labs` or via search.
2. **Private Backend Internals of `skills.sh`:**
   - Exact database schema, hosting/storage architecture, and how hourly install deduplication is computed (e.g., IP/UA hashing, rate-limiting windows, or anti-spam heuristics).
   - Exact formulas for `Trending (24h)` and `8W Activity` sparkline/ranking metrics (only `Hot` is explicitly documented as current-hour installs minus the same hour yesterday).
   - How `Summary` bullets, `Topics` classification, `isDuplicate` fork/copy detection, and `/official` curation are authored or automated (manual curation vs. LLM/heuristic pipeline).
   - Exact webhook/queue mechanism connecting `/tele/t` → GitHub repo cloning/fetching → `SKILL.md` snapshot storage → Algolia indexing & partner security audit dispatching (`Gen Agent Trust Hub`, `Socket`, `Snyk`, `Runlayer`, `ZeroLeaks`).
3. **Well-Known Discovery v0.2.0 Spec Doc:** Referenced in [`vercel-labs/skills` `src/sources/wellknown.ts`](https://github.com/vercel-labs/skills/blob/main/src/sources/wellknown.ts) via `https://schemas.agentskills.io/discovery/0.2.0/schema.json`, but not present in `agentskills/agentskills` main tree (`docs/specification.mdx` covers `SKILL.md` only).

---

## 7. Architectural Implications & Key Open Questions (for `/grill-with-docs`)

When designing our own Agent Skills website, the primary-source evidence points to concrete architectural patterns and key product decisions we must resolve:

### Architectural Implications from `skills.sh` & `agentskills.io`
1. **Standard Compliance (`SKILL.md` + Lenient Parsing):**
   - Adopt the `agentskills.io` schema (`name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools`) as the canonical model, while supporting lenient parsing (e.g., unquoted colons, missing optional fields, `metadata.internal`) and rejecting unsafe frontmatter delimiters (`---js` / `---javascript`).
   - Support rendering `SKILL.md` **plus** enumerating/previewing bundled `scripts/`, `references/`, and `assets/` (and file hashes/sizes) so users can inspect what an agent will actually execute.
2. **CLI-Native Compatibility vs. Custom Distribution:**
   - Existing ecosystem users already use `npx skills add <owner/repo>` or well-known endpoints (`https://<our-domain>/.../.well-known/agent-skills/index.json`). If we want zero-friction installs across 79+ agents without building and maintaining a brand-new CLI from scratch, our skill pages and curated packs can either expose `npx skills add` commands (for GitHub repos or well-known endpoints we host) or pair with our own CLI/telemetry.
3. **Ingestion & Freshness Pipeline:**
   - Relying solely on CLI telemetry means skills only appear *after* someone installs them via CLI and leave the site blind to un-installed skills or stale commits unless re-installed. A dedicated website can combine **explicit submission / GitHub URL import / GitHub App webhooks / scheduled repo syncs** with install/view telemetry, and track exact commit SHAs + `skills-sh-tree-v2`-style content hashes.
4. **Search Architecture (Lexical + Semantic + Duplicate Filtering):**
   - `skills.sh` pairs fuzzy single-word matching with semantic multi-word search, owner/topic/agent filtering, and an `isDuplicate` flag for forks/copies so rankings aren't polluted by clones.
5. **Security Auditing & Trust Signals:**
   - Because skills often bundle executable `scripts/` and prompt instructions (indirect prompt injection risk, as seen in Snyk's `W011` finding), trust signals (automated static/LLM/dependency scanning, author verification, GitHub stars/commit pinning, and clear warnings before install) are core product infrastructure, not an afterthought.

### Key Open Questions to Resolve in `/grill-with-docs`
1. **Target Identity & Differentiation:** Is our site a general open directory competing with `skills.sh`, a curated/opinionated registry (e.g., verified/higher-quality skills, richer previews, ratings/reviews), an internal/team registry, or a niche domain marketplace?
2. **Skill Ingestion & Submission Model:** How do skills enter our catalog?
   - Explicit web submission / PR-based curation / GitHub repo URL import / automated GitHub crawling / CLI telemetry?
   - Do we support GitHub-only sources, `/.well-known/` domains, direct uploaded archives/packs, or all of them?
   - How do we handle updates, version/commit pinning, and fork/duplicate detection (`isDuplicate`)?
3. **Ranking, Metrics, and Anti-Gaming:** If we don't own the `npx skills` CLI (or don't have its install telemetry), what signals drive ranking and discovery? (e.g., GitHub stars, copy-command clicks, API downloads, well-known fetches, human curation, community upvotes/reviews, or our own CLI?)
4. **Security & Verification Posture:** What automated checks do we run on `SKILL.md` + `scripts/` at ingestion time (static analysis, secret scanning, prompt-injection/malicious-instruction checks, license checks), and what is our policy for flagging vs. hiding skills?
5. **Categorization & Rendering UX:** Will topics/tags be inferred automatically (LLM/frontmatter metadata), author-declared (e.g., `skills.sh.json` or frontmatter), or editorially curated? How deeply should we render multi-file skills (`scripts/`, `references/`, `assets/` file tree browser vs. `SKILL.md`-only)?
6. **Authentication, Accounts, and Collections/Packs:** Do users need accounts (e.g., GitHub/OAuth) to submit skills, claim repositories, customize repo pages, or create shareable skill packs/collections?
7. **Programmatic API & Agent Discovery:** Should our site expose a public read API, an `llms.txt` / MCP / `find-skills` endpoint for agents to query directly, and RFC 8615 `/.well-known/agent-skills/index.json` endpoints so `npx skills add` works natively with our curated packs/skills?
