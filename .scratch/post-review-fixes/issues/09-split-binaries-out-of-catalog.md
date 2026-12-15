# 09: Split Binaries Out of the Catalog

**What to build:** The synced catalog contained every skill's files inline (binaries base64-encoded), reaching 63.9 MB — over GitHub's 50 MB recommended file-size warning and trending toward the 100 MB hard limit. Binary files now live as raw committed files under `data/skill-files/<slug>/…`; the catalog keeps only text contents (including `SKILL.md`, which also replaces the duplicated raw field). Discovery archives are built from text plus on-disk binaries and are byte-for-byte identical to before.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] Sync writes binaries to `data/skill-files/<slug>/…` with stale pruning; catalog has no `fileBlobs`/`raw` fields and every listed file has text contents or a binary on disk
- [x] Discovery archives (root, Pack, per-skill) built from catalog text + on-disk binaries; all 120 digests identical before/after the split
- [x] Catalog shrinks from 63.9 MB to 19.3 MB; full build time drops from 62.8 s to 27.6 s (recorded at close-out)
- [x] Node and Playwright suites green; skill detail Copy/Download SKILL.md reads from `fileContents['SKILL.md']`
