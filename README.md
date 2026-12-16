# shanshan / toolkit

A static Next.js site for the agent skills, packs, and developer links I keep across projects.

## Running locally

You need Node.js with `npm`.

```bash
git clone https://github.com/shanshan-3/shanshan-toolkit.git
cd shanshan-toolkit
npm install
npm run dev
```

Open `http://localhost:3000/skills` in your browser. The app uses `basePath: '/skills'`, so the root `/` path is not used.

To build the static export and preview it locally:

```bash
npm run build
npm run preview
```

`npm run build` writes the `.well-known/agent-skills` discovery files and exports the site into `out/`. `npm run preview` serves `out/` at `http://127.0.0.1:4173`.

## Scripts

- `npm run dev`: start the Next.js dev server
- `npm run build`: generate discovery files and export the static site
- `npm run preview`: serve the exported `out/` folder locally
- `npm run sync-skills`: sync locally installed skills into `data/catalog.json`
- `npm run import-bookmarks`: import Chrome bookmarks into `data/resources.json`
- `npm test`: run unit tests in `test/`
- `npm run test:e2e`: run Playwright tests in `e2e/` (run `npm run build` first)

## Contributing

Pull requests are welcome, whether you want to suggest a resource link, add a skill to a pack, or fix a bug.

1. Fork the repo and create a branch from `main`.
2. Make your edits (`data/resources.json` for links, `curation.json` for packs).
3. Run the checks locally before opening a PR:

```bash
npm test
npm run build
npm run test:e2e
```

4. Open a pull request against `main` with a brief note on what changed.
