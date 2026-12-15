# 04: Domain Packs & Agent Discovery — Packs Pages, Well-Known Endpoints, `/skills.json` & `/llms.txt`

**What to build:** Domain/discipline **Packs** defined in the **Curation Manifest** (never named "My Daily Workflow" or "Daily Driver"), browsable on `/packs` and `/p/<pack-id>` with one-command `npx skills add` pack install snippets, plus static generation of RFC 8615 **Well-Known Endpoints** (`/.well-known/agent-skills/index.json` for **Local Skills** and `/p/<pack-id>/.well-known/agent-skills/index.json` for **Packs**, along with raw skill files), `/skills.json` (pure **Skill** and **Pack** catalog), and `/llms.txt` (**Skills** and **Packs** summary).

**Blocked by:** 01: Walking Skeleton — Next.js Static App, `sync-skills` Pipeline & Catalog Home

**Status:** ready-for-agent

- [x] **Curation Manifest** supports domain **Pack** definitions (`slug`, `title`, `description`, `topics`, ordered **Skill** slugs) and homepage/nav exposes **Packs**
- [x] `/packs` and `/p/<pack-id>` pages render each **Pack**, its member **Skills**, and a copyable `npx skills add` command targeting its **Well-Known Endpoint**
- [x] Static build emits valid `/.well-known/agent-skills/index.json` (for **Local Skills**) and `/p/<pack-id>/.well-known/agent-skills/index.json` (for **Packs**) plus raw skill files compatible with `npx skills add`
- [x] Static build emits `/skills.json` (excluding **Resources**) and `/llms.txt`
- [x] Node pipeline tests validate the generated JSON/RFC 8615 schemas and `/llms.txt`, and Playwright tests verify `/packs` and `/p/<pack-id>` UI flows
