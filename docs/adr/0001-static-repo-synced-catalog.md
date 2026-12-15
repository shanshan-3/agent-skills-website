# Static Repo-Synced Catalog

Unlike `skills.sh`, which runs a live database and ingests anonymous CLI telemetry, this site is a personal curated showcase of the owner's installed **Skills** with zero runtime accounts or submissions. We chose a repo-synced, static-first architecture where `npm run sync-skills` snapshots `~/.agents/skills/` and `.skill-lock.json` into the repository alongside a **Curation Manifest**, avoiding database hosting, runtime GitHub API rate limits, and fake install metrics while still serving deterministic static pages and **Well-Known Endpoints**.

## Consequences

- Catalog updates require running `npm run sync-skills` and committing/deploying, rather than updating automatically when upstream GitHub repos change.
- Ranking relies on **Featured/Favorite** flags, cached GitHub star counts, and `.skill-lock.json` timestamps instead of live install telemetry.
