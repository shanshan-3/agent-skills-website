# 06: Curation Truth-Up

**What to build:** The Curation Manifest reflects owner decisions from the code review: Pack memberships contain only on-domain skills, approved AI writing/search Resources sit under Writing & Copy instead of the Engineering Workflow fallback, and the topic policy is settled — the sync-time classifier stays (curation overrides win per skill), with no featured flags seeded for now. No code behavior changes beyond regenerated catalog/resources output.

**Blocked by:** None (can start immediately; owner decisions recorded: classifier kept, featured none)

**Status:** ready-for-agent

- [x] Off-domain Pack members pruned — UI & Design Craft loses `improve-codebase-architecture`, `grill-me`, `supabase-postgres-best-practices`; Security & Audits loses `impeccable`, `improve-animations`, `readme-gen`
- [x] Approved AI Resources (Clever AI Humanizer, QuillBot, Perplexity) carry Writing & Copy topics via curation overrides after re-import
- [x] Featured flags remain unset everywhere (owner decision, may revisit later)
- [x] Re-running sync/import/generation keeps all suites green; e2e assertions that depended on changed memberships/topics updated

## Comments

**Close-out notes:** pruned only the named Packs (35→32, 10→7 members; pruned Skills remain in their other Packs). All three AI Resources now carry a `Writing & Copy` topics override in the Curation Manifest; re-import moved QuillBot and Perplexity off the Engineering Workflow fallback (Clever AI Humanizer already classified there, override pins it). No `featured` flags set on any Skill or Resource. Re-ran sync (81 skills; star-count drift reverted, belongs to ticket 07), import (38 resources), and generation; unit 25/25, e2e 22/22 with new assertions on Pack well-known indexes and Resource topics. Pre-existing uncommitted empty `sourceRepo` slots for Ticket 07 left untouched in the working tree.
