# 04: Complete Bundled Files in Archives and Previews

**What to build:** Skill archives and file-tree previews carry every bundled file at full fidelity — including binary assets and files over the current 256 KB text-only cap (187 files across 10 skills are silently omitted today). The catalog stores file contents without the text/size restriction (binaries encoded), discovery archives are built from the complete contents, and the file explorer previews `SKILL.md` itself instead of reporting it unavailable.

**Blocked by:** 03: Working Per-Skill Install Endpoint (`/s/<slug>`)

**Status:** ready-for-agent

- [ ] Catalog contains contents for all bundled files except stripped `.git`/`.env*`; binaries round-trip byte-for-byte (verified on a fixture with a binary file)
- [ ] Discovery archives for root, Pack, and per-skill scopes contain the complete file sets; digests recomputed and valid
- [ ] File explorer previews `SKILL.md` and any text file; binary files are listed with an honest unavailable note
- [ ] Catalog size and build time remain acceptable (recorded in the ticket close-out); all suites green
