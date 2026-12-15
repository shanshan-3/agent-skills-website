# 01: Secret-strip & Glossary Compliance

**What to build:** Close the two hard Standards-axis review findings. The sync pipeline must strip every `.env*` file (including `.envrc`) so no secret-bearing file can reach the catalog, archives, or site; and all user-facing copy and test names must use the glossary vocabulary (Pack, not bundle; Resource, not link; Topic, not tag).

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] Sync strips `.env`, `.env.*`, and `.envrc` files; verified against the current live catalog with zero such entries in file lists or contents
- [x] Node tests cover `.envrc` stripping alongside existing `.git`/`.env` cases
- [x] Packs and Resources page copy uses glossary terms (no "bundles", no "links" for Resources)
- [x] Test names use glossary terms (no "tags" for Topics)
- [x] Full test suite and build stay green
