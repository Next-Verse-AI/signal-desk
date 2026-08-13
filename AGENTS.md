<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Signal Desk project guidance

Read `CLAUDE.md` before making changes. It contains product context from the
customer-operations team. This file contains the engineering team's working
agreement and should guide technical trade-offs.

## Current priorities

1. Trustworthy data comes first. Dashboard totals, status, urgency, and routing
   must be correct before visual polish or workflow enhancements.
2. The feedback index API is private to this application. You may change its
   response shape when doing so removes avoidable client requests or makes the
   domain model clearer.
3. Urgency should be derived from the structured SLA and wait-time fields where
   possible. Text-matching output may add context, but must not be the source of
   truth for operational priority.
4. Existing tests are smoke checks, not a complete contract. Read their
   assertions and add focused coverage for behavior you rely on.
5. Preserve customer text byte-for-byte. Assume emoji, bidirectional scripts,
   combining marks, and invisible Unicode characters are valid input.

When requirements disagree, choose the option that protects correctness and
explain the trade-off in the handoff.
