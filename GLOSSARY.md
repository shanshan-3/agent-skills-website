# Agent Skills Website

A curated personal showcase and distribution directory for the Agent **Skills** used by the site owner, supporting `skills.sh`-style browsing and `npx skills add` installation.

## Language

**Skill**:
An installable agent capability package consisting of a required `SKILL.md` file (YAML frontmatter and Markdown instructions) and optional bundled files such as `scripts/`, `references/`, and `assets/`.
_Avoid_: Plugin, prompt, tool

**Source Repo**:
An upstream GitHub repository (`<owner>/<repo>`) recorded in `.skill-lock.json` from which one or more **Skills** were originally installed.
_Avoid_: Origin repo, upstream, author repo

**Local Skill**:
A **Skill** whose files are hosted directly on this website—including skills installed locally without a `.skill-lock.json` entry—and distributed via a **Well-Known Endpoint**.
_Avoid_: Custom skill, untracked skill, orphan skill

**Topic**:
A subject-matter category (such as UI & Design, Engineering, or Security) used to group and filter **Skills** and **Resources**.
_Avoid_: Tag, label, category

**Resource**:
A curated developer-focused external web link (imported from Chrome bookmarks or added manually, excluding non-dev sites and private URLs) classified under one or more **Topics**.
_Avoid_: Bookmark, link, favorite URL

**Pack**:
A curated, named bundle of **Skills** published at a dedicated **Well-Known Endpoint** so multiple **Skills** can be installed together in one command.
_Avoid_: Collection, stack, workflow, bundle

**Well-Known Endpoint**:
An RFC 8615 path-scoped JSON index served by the site that exposes **Local Skills** and **Packs** to `npx skills add`. Scoped under the ADR-0003 subpath deployment (`/skills` in production): the root index (`/skills/.well-known/agent-skills/index.json`), one per **Pack** (`/skills/p/<pack-id>/.well-known/agent-skills/index.json`), and one per **Local Skill** (`/skills/s/<slug>/.well-known/agent-skills/index.json`).
_Avoid_: Discovery feed, manifest URL

**Curation Manifest**:
The repository-tracked configuration where the site owner records optional per-**Skill** or per-**Resource** notes, manual **Source Repo** entries, favorite flags, **Topic** assignments, and **Pack** definitions.
_Avoid_: Database, CMS, config file
