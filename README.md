# Signal Desk

Signal Desk is a small internal tool for triaging customer feedback. It pulls messages from several channels into one inbox and applies local routing rules to suggest a category, sentiment, and urgency.

## Task

You have joined the team and inherited this application. The team says:

> The tool technically works, but people do not really like using it. We have also heard that some of the automated categorisation is not great. Take a look and improve whatever you think will have the biggest impact.

You have **60 minutes**. There is intentionally no complete product specification. Decide what matters most, make reasonable assumptions, and improve the application accordingly.

You can change anything in the application and you are welcome to use AI development tools.

When you are finished, open a pull request targeting `main`. Do not merge it.

## Run locally

Requirements: Node.js 20+ and pnpm 11.

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). The database is recreated with sample feedback whenever the development server starts. Classification runs entirely in local TypeScript code: no account, model, API key, or internet connection is required.

## Useful commands

```bash
pnpm db:seed     # reset sample feedback
pnpm test        # run the test suite
pnpm lint        # run ESLint
pnpm typecheck   # check TypeScript
pnpm build       # make a production build
```

## Application map

- `app/page.tsx` — dashboard entry point.
- `app/components/` — inbox and detail UI.
- `app/api/feedback/` — feedback index and item endpoints.
- `app/api/classify/` — deterministic classifier endpoint.
- `app/api/stats/` — dashboard aggregates.
- `app/lib/` — database, classification, and statistics logic.
- `scripts/seed.ts` — repeatable local dataset.

## Product notes

- The current categories came from several older support systems, so their names are not always consistent.
- Future: users may want to customise the colour assigned to every feedback category.
- Authentication is outside the scope of this internal prototype.
