# Copilot instructions for this repo

## Project overview

- TanStack Start app with file-based routing under [src/routes](../src/routes). Example route files include [src/routes/index.tsx](../src/routes/index.tsx) and the demo routes in [src/routes/demo](../src/routes/demo).
- Global app shell and document head live in [src/routes/\_\_root.tsx](../src/routes/__root.tsx).
- React Query is wired through Convex via `ConvexQueryClient` in [src/router.tsx](../src/router.tsx).
- The route tree is generated in [src/routeTree.gen.ts](../src/routeTree.gen.ts); do not edit by hand.

## Data flow and integrations

- The router context provides a `QueryClient` used by routes via TanStack Router context.
- Convex client wiring relies on `VITE_CONVEX_URL`; see the check in [src/router.tsx](../src/router.tsx).
- If you add Convex functions under `convex/`, follow the repository Convex rules in [instructions/convex.instructions.md](instructions/convex.instructions.md).

## UI structure and styling

- The persistent header + side navigation are in [src/components/Header.tsx](../src/components/Header.tsx) and mounted by the root shell.
- Use the latest version of Shadcn to install new components, like this command to add a button component:
  ```bash
  bunx --bun shadcn@latest add button
  ```
- Tailwind v4 is loaded via [src/styles.css](../src/styles.css); most styling is className-driven in components.
- Demo routes live in [src/routes/demo](../src/routes/demo) (for example [src/routes/demo/start.server-funcs.tsx](../src/routes/demo/start.server-funcs.tsx) and [src/routes/demo/start.ssr.index.tsx](../src/routes/demo/start.ssr.index.tsx)); they are optional and can be removed.

## Commands (Bun)

- Dev server: `bun --bun run dev`
- Convex dev: `bun --bun run convex:dev`
- Build/preview: `bun --bun run build`, `bun --bun run preview`
- Tests: `bun --bun run test`
- Lint/format/check: `bun --bun run lint`, `bun --bun run format`, `bun --bun run check`

## Feature tracking docs workflow

- Keep project progress docs under `docs/` up to date on every meaningful implementation step.
- Use `docs/features/*.md` as the source of truth for feature status, TODOs, validation checks, and decision history.
- Use `docs/decisions.md` for cross-feature decisions and major trade-offs.
- When a decision changes, append a new entry; do not erase older decisions.
- When completing work:
  - mark completed checklist items in the related feature file,
  - add newly discovered TODOs to that file,
  - record decision deltas in both the feature file and `docs/decisions.md`.
- Keep Persian product terminology consistent in docs:
  - Buckets => `سبدها`
  - Assets => `دارایی‌ها`
