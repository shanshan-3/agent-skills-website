# 08: Ship — Push, Merge, Deploy-Ready

**What to build:** The finished site leaves the machine and goes live under `/skills` on the owner's existing domain (`shanshannn.vercel.app`, portfolio site; `/skills` currently 404, no collision). Approach A (owner-confirmed): this app deploys as its own Vercel project at root `/` unchanged; the portfolio project adds a rewrite `/skills/:path*` → this app's deployment, so `/skills`, `/skills/skills/<slug>`, `/skills/p/<pack>`, `/skills/s/<slug>`, and `/skills/.well-known/...` all resolve. `NEXT_PUBLIC_SITE_URL` is set to `https://shanshannn.vercel.app/skills` in this app's Vercel env before the first production build so displayed install commands use the public domain.

**Blocked by:** 07: Ticket 06 Completion and Full Verification

**Status:** ready-for-agent

- [ ] `integration` pushed to origin; `main` fast-forwarded to the same tip and pushed
- [ ] This app deployed as its own Vercel project with `NEXT_PUBLIC_SITE_URL=https://shanshannn.vercel.app/skills` set before the production build
- [ ] Portfolio project has the `/skills/:path*` rewrite to this deployment and a Skills nav link to `/skills`
- [ ] Verified live through the public domain: catalog home, one Skill detail, one Pack page, root/Pack/per-skill well-known indexes, one tar.gz artifact with matching digest, `skills.json`, `resources.json`, `llms.txt`
- [ ] Post-merge build from `main` verified locally (static export + discovery artifacts); working tree clean
