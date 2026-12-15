## Agent skills

### Issue tracker

Issues and specs are tracked as local markdown files under `.scratch/<feature-slug>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Uses the five default triage roles (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout (`GLOSSARY.md` and `docs/adr/` at the repo root). See `docs/agents/domain.md`.


# Always-Active Agent Skills

These skills are part of the default workflow. Use them throughout every coding session, not only when explicitly requested.

## 1. Caveman — Communication
- Keep responses concise and straightforward.
- Avoid unnecessary explanations and repetition.
- Prefer simple solutions over unnecessary complexity.
- Keep technical explanations easy to understand.
- Do not sacrifice correctness for brevity.

## 2. Ponytail — Workflow
- Follow Ponytail's installed SKILL.md instructions.
- Apply its relevant workflow whenever working on a task.
- Do not ignore its guidelines just because a task seems simple.
- Avoid duplicating work already covered by another skill.

## 3. I Have ADHD — Focus and Organization
- Break large tasks into small, manageable steps.
- Maintain a clear task checklist.
- Focus on one task at a time.
- Avoid unnecessary scope expansion.
- Track completed, ongoing, and pending work.
- Provide clear progress updates.
- When blocked, explain the blocker and the next action.

## Daily Execution Rules

At the beginning of every coding session:

1. Load and follow the three installed skills.
2. Review the project's AGENTS.md instructions.
3. Understand the current task before modifying files.
4. Create a manageable execution plan.
5. Work incrementally.
6. Test changes before declaring completion.
7. Update the task checklist.
8. Summarize completed work and remaining tasks.

## Skill Coordination

- Apply all three skills together whenever applicable.
- Follow each skill's original SKILL.md instructions.
- Do not replace or rewrite their original instructions.
- Resolve conflicting instructions by prioritizing project requirements,
  explicit user instructions, and correctness.
- Do not claim a skill was loaded if it was not actually available.
- Avoid unnecessary planning, documentation, and repetitive status updates.


<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

4. Automatic Test Cleanup — Cleanup
- Automatically clean up temporary files created during testing.
- Delete temporary test scripts once they are no longer needed.
- Remove generated test data, mock files, temporary databases, and test artifacts after testing.
- Clean up temporary screenshots, logs, and build artifacts created exclusively for debugging.
- Never delete existing permanent test files, test suites, fixtures, or user data.
- Never delete files outside the current task's scope.
- Run cleanup after tests finish, whether they pass or fail.
- Verify that cleanup does not affect application functionality.
- If a test artifact is needed for debugging or reproduction, preserve it until the issue is resolved.
Important distinction:
- Temporary test files → Automatically delete.
- Permanent unit/integration tests → Keep.
- Production data → Never delete.
- Test reports needed for verification → Keep when relevant.
