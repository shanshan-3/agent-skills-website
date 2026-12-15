# Subpath Deployment Under /skills

The site is deployed under the `/skills` subpath of the owner's existing domain (`https://shanshannn.vercel.app/skills`), superseding ADR-0002's root-of-domain clause. The app builds with `basePath: '/skills'` as its own Vercel project (`agent-skills-website-sigma.vercel.app`), and the portfolio project (`my-portfolio`) rewrites `/skills/:path*` to it, so pages, static assets, and path-scoped well-known discovery all live below `/skills` on the public domain.

## Consequences

- `NEXT_PUBLIC_SITE_URL` must be `https://shanshannn.vercel.app/skills` in the production build environment; install commands shown in the UI are baked from it.
- Local development serves the app at `http://localhost:3000/skills`, not `/`.
- Discovery probing follows the subpath: `npx skills add https://shanshannn.vercel.app/skills/p/<pack>` resolves `/skills/p/<pack>/.well-known/agent-skills/index.json` through the portfolio rewrite.
- The portfolio's `/skills` rewrite must stay in step with this app's deployment domain; changing the Vercel project domain requires updating the rewrite in `my-portfolio`.
