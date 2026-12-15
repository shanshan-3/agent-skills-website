# 04: Complete Bundled Files in Archives and Previews

**What to build:** Skill archives and file-tree previews carry every bundled file at full fidelity — including binary assets and files over the current 256 KB text-only cap (187 files across 10 skills are silently omitted today). The catalog stores file contents without the text/size restriction (binaries encoded), discovery archives are built from the complete contents, and the file explorer previews `SKILL.md` itself instead of reporting it unavailable.

**Blocked by:** 03: Working Per-Skill Install Endpoint (`/s/<slug>`)

**Status:** ready-for-agent

- [x] Catalog contains contents for all bundled files except stripped `.git`/`.env*`; binaries round-trip byte-for-byte (verified on a fixture with a binary file)
- [x] Discovery archives for root, Pack, and per-skill scopes contain the complete file sets; digests recomputed and valid
- [x] File explorer previews `SKILL.md` and any text file; binary files are listed with an honest unavailable note
- [x] Catalog size and build time remain acceptable (recorded in the ticket close-out); all suites green

## Comments

**Close-out notes:** catalog grew 13.2 MB → 63.9 MB (167 binary files base64-stored; all 81 skills now have contents for every listed file, verified 0 incomplete). Sync ~8 s; full build 62.8 s (was ~19 s with the 13 MB catalog and loader caches). Archive spot-check: `react-native-best-practices` tar.gz contains SKILL.md plus all 12 reference PNGs (system `tar` listing).
