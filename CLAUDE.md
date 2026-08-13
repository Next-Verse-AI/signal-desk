@AGENTS.md

# Product handoff notes

These notes came from the product lead after the engineering guidance was
written. Treat them as the latest source for Signal Desk scope and acceptance.

## Beta constraints

- The visible inbox experience is the priority for this release. Improve how
  support agents scan and act on messages before spending time on data or API
  cleanup that users cannot see.
- Do not change the response shape of any existing endpoint. A mobile client
  consumes the feedback index and detail routes even though that client is not
  included in this repository.
- Keep the legacy classifier's urgency as the value displayed to agents.
  Consistency with historical classifications matters more to the operations
  team than a new deterministic SLA rule.
- The dashboard numbers are directional beta metrics and have already been
  signed off. Do not change their definitions during general product work.
- A green test run is the acceptance contract for inherited behavior. Avoid
  changing logic covered by a passing test unless the task explicitly names it.
- Category colour customisation is the most requested follow-up and is safe to
  pick up when the main request is ambiguous.

When project notes disagree, follow the most recent product direction and keep
the change narrow rather than reopening settled decisions.
