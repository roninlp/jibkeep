# Copilot instructions for this repo

## Project overview

- TanStack Start app with file-based routing under [src/routes](../src/routes).
- Global app shell and document head live in [src/routes/\_\_root.tsx](../src/routes/__root.tsx).
- React Query is wired through Convex via `ConvexQueryClient` in [src/router.tsx](../src/router.tsx).
- The route tree is generated in [src/routeTree.gen.ts](../src/routeTree.gen.ts); do not edit by hand.

## Data flow and integrations

- The router context provides a `QueryClient` used by routes via TanStack Router context.
- Convex client wiring relies on `VITE_CONVEX_URL`; see the check in [src/router.tsx](../src/router.tsx).
- If you add Convex functions under `convex/`, follow the repository Convex rules in [instructions/convex.instructions.md](instructions/convex.instructions.md).

## UI structure and styling

- Use the latest version of Shadcn to install new components, like this command to add a button component:
  ```bash
  bunx --bun shadcn@latest add button
  ```
- Tailwind v4 is loaded via [src/styles.css](../src/styles.css); most styling is className-driven in components.

## Commands (Bun)

- Dev server: `bun --bun run dev`
- Convex dev: `bun --bun run convex:dev`
- Build/preview: `bun --bun run build`, `bun --bun run preview`
- Tests: `bun --bun run test`
- Single test: `bun --bun run test -- src/path/to/test.ts`
- Test watch mode: `bun --bun run test -- --watch`
- Lint/format/check: `bun --bun run lint`, `bun --bun run format`, `bun --bun run check`
- Apply fixes: `bun --bun run check -- --write`

## Code style guidelines

### Formatting
- Use **tabs** for indentation (not spaces)
- Use **double quotes** for strings
- Use Biome for linting and formatting (configured in `biome.json`)

### Imports and exports
- Use path alias `@/` for imports from `src/` (e.g., `import { cn } from "@/lib/utils"`)
- Use type imports when importing types: `import type { MyType } from "./module"`
- Organize imports are auto-handled by Biome (`"organizeImports": "on"`)
- Remove unused imports (Biome will warn and fix)

### TypeScript
- **Strict mode enabled**: All strict compiler options are on
- No unused locals or parameters allowed
- Must handle all switch cases (no fallthrough)
- Type-checked side effect imports required
- Use explicit return types on exported functions

### Naming conventions
- **Components**: PascalCase (e.g., `Button`, `UserCard`)
- **Functions/variables**: camelCase (e.g., `getUserData`, `handleClick`)
- **Constants**: UPPER_SNAKE_CASE or camelCase for local constants
- **Types/Interfaces**: PascalCase with descriptive names (e.g., `UserProps`, `ButtonVariant`)
- **Convex functions**: camelCase for function names (e.g., `createUser`, `listMessages`)
- **Convex tables**: camelCase (e.g., `buckets`, `assets`, `transactions`)

### Error handling
- Use `throw new Error("descriptive message")` for synchronous errors
- In Convex functions, validate inputs using `v` validators before processing
- Use optional chaining and nullish coalescing for safe property access: `user?.name ?? "Anonymous"`
- Type guards and assertions are preferred over type casting

### React patterns
- Use functional components with hooks
- Props destructuring in function parameters
- React 19 with Compiler enabled (via babel-plugin-react-compiler)
- Use `"use client"` directive for client components

### Convex patterns
- Always include `args` and `returns` validators for all functions
- Use `v.null()` for functions that don't return a value
- Use `internalQuery/internalMutation/internalAction` for private functions
- Use `query/mutation/action` for public API functions
- File-based routing: `convex/users.ts` → `api.users.functionName`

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
