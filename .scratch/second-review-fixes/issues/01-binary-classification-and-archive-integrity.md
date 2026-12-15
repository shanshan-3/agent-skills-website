# 01: Binary Classification & Archive Integrity

**What to build:** Skill files are stored byte-exact regardless of content shape. Sync currently sniff-tests only the first 8000 bytes for a NUL byte, so a binary without an early NUL is decoded as UTF-8 and corrupted; a misclassified `SKILL.md` can then be overwritten with empty content by the archive builder, emptying its archive entry and Copy/Download. Generation also silently skips binaries missing from disk (digests then validate incomplete archives) and never prunes stale scopes, so a removed Pack would keep publishing.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Sync classifies text by strict UTF-8 round-trip (decode fatal + re-encode equals original bytes); a fixture binary with no NUL in its first 8000 bytes is stored on disk byte-for-byte
- [ ] Archive builder sources `SKILL.md` from stored contents and fails generation if it is missing, instead of substituting empty content
- [ ] Generation throws a named error when a listed binary is absent from the files directory, rather than silently skipping it
- [ ] Sync never discards binaries when no files directory is explicitly configured (derived default always applies)
- [ ] Regeneration prunes stale scopes: removing a Pack or Local Skill and regenerating leaves no stale index or artifacts for it in the generated tree
- [ ] Node suite covers all of the above; full suites stay green
