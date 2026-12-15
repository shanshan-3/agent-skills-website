# 04: Small Smell Cleanup

**What to build:** The judgement-call findings from the Standards axis that are cheap and behavior-preserving: a misnamed variable holds Skill slugs (not Pack slugs) and is renamed; a dead fixture field and redundant parameter threading through generation are removed; the search-input selector is defined once instead of being duplicated per component; the file explorer strips frontmatter only for `SKILL.md` previews rather than every Markdown companion doc. The sitewide `prefetch={false}` decision (kept) gets its rationale recorded — static-export soft navigation suffered segment-payload failures, so prefetch stays disabled deliberately.

**Blocked by:** 01: Binary Classification & Archive Integrity

**Status:** ready-for-agent

- [ ] Variable renamed to match what it holds; no behavior change
- [ ] Dead fixture field and redundant generation parameter threading removed; single derivation point remains
- [ ] Search-input selector defined once and shared by all components that use it
- [ ] Frontmatter stripping applies only to the `SKILL.md` preview; companion Markdown renders as-is
- [ ] Prefetch rationale recorded in tracker comments; full suites stay green
