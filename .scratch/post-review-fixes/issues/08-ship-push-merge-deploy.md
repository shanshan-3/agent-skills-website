# 08: Ship — Push, Merge, Deploy-Ready

**What to build:** The finished site leaves the machine: the integration branch is pushed, fast-forwarded into `main` and pushed, and the production domain decision for `NEXT_PUBLIC_SITE_URL` is recorded so Vercel builds emit correct Pack and Local Skill install commands instead of the placeholder domain.

**Blocked by:** 07: Ticket 06 Completion and Full Verification

**Status:** ready-for-agent

- [ ] `integration` pushed to origin; `main` fast-forwarded to the same tip and pushed
- [ ] Production domain decided and recorded (owner-supplied); if not yet created on Vercel, the exact env var to set is documented in the close-out
- [ ] Post-merge build from `main` verified locally (static export + discovery artifacts); working tree clean
