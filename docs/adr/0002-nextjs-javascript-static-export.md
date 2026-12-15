# Next.js JavaScript Static Export

We chose Next.js (App Router) configured for static export (`output: 'export'`) using JavaScript (`.js`/`.jsx`) and Tailwind CSS, deployed to Vercel at the root domain `/`. Using JavaScript instead of TypeScript matches the owner's preference for this codebase, while static export guarantees zero server runtime cost and clean root-level serving of `/.well-known/agent-skills/index.json`, `/llms.txt`, and `/skills.json`.

## Consequences

- All interactive filtering, search, and theme toggling must run client-side over prebuilt static data, without Next.js server actions or dynamic request-time SSR routes.
- Future contributors must author components and scripts in JavaScript (`.js`/`.jsx`) rather than adding `.ts`/`.tsx` files.
