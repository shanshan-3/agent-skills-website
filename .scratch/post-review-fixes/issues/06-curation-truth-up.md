# 06: Curation Truth-Up

**What to build:** The Curation Manifest reflects owner decisions from the code review: Pack memberships contain only on-domain skills, approved AI writing/search Resources sit under Writing & Copy instead of the Engineering Workflow fallback, and the topic policy is settled — the sync-time classifier stays (curation overrides win per skill), with no featured flags seeded for now. No code behavior changes beyond regenerated catalog/resources output.

**Blocked by:** None (can start immediately; owner decisions recorded: classifier kept, featured none)

**Status:** ready-for-agent

- [ ] Off-domain Pack members pruned — UI & Design Craft loses `improve-codebase-architecture`, `grill-me`, `supabase-postgres-best-practices`; Security & Audits loses `impeccable`, `improve-animations`, `readme-gen`
- [ ] Approved AI Resources (Clever AI Humanizer, QuillBot, Perplexity) carry Writing & Copy topics via curation overrides after re-import
- [ ] Featured flags remain unset everywhere (owner decision, may revisit later)
- [ ] Re-running sync/import/generation keeps all suites green; e2e assertions that depended on changed memberships/topics updated
