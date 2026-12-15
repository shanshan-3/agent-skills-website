# 08: Ship — Push, Merge, Deploy-Ready

**What to build:** The finished site is live at `https://shanshannn.vercel.app/skills`. This app deploys as its own Vercel project (`agent-skills-website-sigma.vercel.app`) built with `basePath: '/skills'` (see ADR-0003); the portfolio project (`my-portfolio` on the same domain) rewrites `/skills/*` to it and links Skills in its navigation. `NEXT_PUBLIC_SITE_URL=https://shanshannn.vercel.app/skills` is set in the app's Vercel project env so install commands use the public subpath URL.

**Blocked by:** 07: Ticket 06 Completion and Full Verification

**Status:** ready-for-agent

- [x] `integration` pushed to origin; `main` fast-forwarded to the same tip and pushed
- [x] This app deployed as its own Vercel project with `NEXT_PUBLIC_SITE_URL=https://shanshannn.vercel.app/skills` set before the production build (verified: Pack install command shows the public subpath URL)
- [x] Portfolio project has the `/skills` rewrite to this deployment and a Skills nav link to `/skills` (committed and pushed in `my-portfolio`)
- [x] Verified live through the public domain: catalog home, Skill detail, Pack page, root/Pack/per-skill well-known indexes, tar.gz artifact with matching sha256 digest, `skills.json`, `resources.json`, `llms.txt`
- [x] Post-merge build from `main` verified locally (static export + discovery artifacts); working tree clean except the unrelated untracked `.claude/` skill folder
