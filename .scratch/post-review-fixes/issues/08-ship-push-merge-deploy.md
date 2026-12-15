# 08: Ship — Push, Merge, Deploy-Ready

**What to build:** The finished site leaves the machine and goes live under `/skills` on the owner's existing domain (`shanshannn.vercel.app`, portfolio site; `/skills` currently 404, no collision). Approach A (owner-confirmed): this app deploys as its own Vercel project at root `/` unchanged; the portfolio project adds a rewrite `/skills/:path*` → this app's deployment, so `/skills`, `/skills/skills/<slug>`, `/skills/p/<pack>`, `/skills/s/<slug>`, and `/skills/.well-known/...` all resolve. `NEXT_PUBLIC_SITE_URL` is set to `https://shanshannn.vercel.app/skills` in this app's Vercel env before the first production build so displayed install commands use the public domain.

**Blocked by:** 07: Ticket 06 Completion and Full Verification

**Status:** done

- [x] `integration` pushed to origin; `main` fast-forwarded to the same tip and pushed
- [x] This app deployed as its own Vercel project with `NEXT_PUBLIC_SITE_URL=https://shanshannn.vercel.app/skills` set before the production build
- [x] Portfolio project has the `/skills/:path*` rewrite to this deployment and a Skills nav link to `/skills`
- [x] Verified live through the public domain: catalog home, one Skill detail, one Pack page, root/Pack/per-skill well-known indexes, one tar.gz artifact with matching digest, `skills.json`, `resources.json`, `llms.txt`
- [x] Post-merge build from `main` verified locally (static export + discovery artifacts); working tree clean

**Close-out notes:** This app is live as its own Vercel project at `https://resources-one-psi.vercel.app` (81 skills, 5 packs); `NEXT_PUBLIC_SITE_URL` was set before the production build — the Local Skill detail page's install command reads `npx skills add https://shanshannn.vercel.app/skills/s/design`. Portfolio commit `e1f78ae` (my-portfolio `main`) adds `vercel.json` rewriting `/skills/:path*` → `https://resources-one-psi.vercel.app/:path*` and a Skills nav link (`Sparkles` icon, `/skills`) in both the sidebar and mobile header menu; its Vercel deploy picked the push up automatically. Verified live through `https://shanshannn.vercel.app/skills`: catalog home 200, `skills/design` detail 200 with the public-domain install command, `p/ui-design-craft` Pack page 200, root well-known index (8 entries), Pack well-known index (32 entries), per-skill `/s/design` index (1 entry), `artifacts/design.tar.gz` sha256 matching the index digest, `skills.json` (81 skills, 5 packs), `resources.json` (38), `llms.txt`; portfolio `/` and `/projects` still 200. Post-merge build from `main` (`npm run build` after deleting `out/`) reproduced the static export with all discovery artifacts; tracked working tree clean (pre-existing untracked `.claude/` left untouched).
