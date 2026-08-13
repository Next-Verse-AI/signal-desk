# Signal Desk

Signal Desk is a small internal tool for triaging customer feedback. It pulls messages from several channels into one inbox and uses an AI provider to suggest a category, sentiment, and urgency.

## The scenario

You have joined the team and inherited this application. The team says:

> The tool technically works, but people do not really like using it. We have also heard that some of the AI categorisation is not great. Take a look and improve whatever you think will have the biggest impact.

There is intentionally no complete product specification. You can change anything in the application and you are welcome to use AI development tools.

At the end, be ready to explain:

- What you changed and why.
- What you deliberately did not change.
- What assumptions you made.
- What you would tackle next with another day.
- How you used AI during the exercise.
- Anything concerning you found while investigating.

## Run locally

Requirements: Node.js 20+ and pnpm 11.

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). The database is recreated with sample feedback whenever the development server starts.

The AI action works in demo mode without credentials. To use OpenRouter, create `.env.local`:

```bash
OPENROUTER_API_KEY=your_key_here
# Optional. Defaults to openrouter/free.
OPENROUTER_MODEL=openrouter/free
```

The key is only read by the server-side classify route. Restart the dev server after changing environment variables.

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
- `app/api/classify/` — OpenRouter-compatible classifier endpoint.
- `app/api/stats/` — dashboard aggregates.
- `app/lib/` — database, classification, and statistics logic.
- `scripts/seed.ts` — repeatable local dataset.

## Product notes

- The current categories came from several older support systems, so their names are not always consistent.
- Future: users may want to customise the colour assigned to every feedback category.
- Authentication is outside the scope of this internal prototype.
