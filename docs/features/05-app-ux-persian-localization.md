# Feature 05 — App UX & Persian Localization

## Goal

Build the app experience around Persian-first terminology and clear portfolio workflows.

## Scope

- Route/layout integration
- Persian terminology in labels
- Task flow for adding buckets, assets, transactions, and prices

## Current status

- [x] Portfolio route implemented with Buckets management flow
- [x] Sign in / sign up / sign out flow implemented (email + password)
- [x] `/portfolio` route is protected for authenticated users only
- [x] Portfolio data is scoped to the logged-in user at DB/query level
- [x] Portfolio Convex backend uses shared auth wrappers to enforce auth by default
- [x] Reusable TanStack Form foundation added for app-level form composition
- [x] Sign in / sign up forms migrated to shared TanStack Form components
- [x] Portfolio bucket create/edit forms migrated to shared TanStack Form components
- [x] Portfolio buckets/assets management moved to sidebar cards with dialog-based create/edit forms
- [x] Shared auth status/action control added to app layout header
- [x] `/portfolio` route now prefetches Convex data with TanStack Router loader + Suspense queries for SSR-ready rendering
- [ ] Persian labels dictionary not centralized yet
- [ ] Transaction and pricing form flows not implemented yet

## Implementation TODOs

- [x] Add `/portfolio` route
- [x] Add `/signin` and `/signup` pages
- [x] Protect portfolio Convex APIs from unauthenticated access
- [x] Add ownership scoping (`userId`) for portfolio records
- [x] Replace repeated per-function auth checks with shared Convex auth wrappers
- [x] Add shared TanStack Form hook + field/form components (`Input`, `Textarea`, `Select`, `Checkbox`, `Combobox`)
- [x] Add schema-validation helper utilities for repeatable form options
- [x] Add TanStack Form showcase component for composition/reactivity reference
- [x] Migrate `/signin` and `/signup` to shared `useAppForm` pattern
- [x] Migrate portfolio bucket create/edit forms to shared `useAppForm` pattern
- [x] Add reusable auth shell and shared auth schema/defaults for form reuse
- [x] Extract shared bucket fields abstraction with `withForm` to avoid duplicate field markup
- [x] Redesign portfolio page to hide forms by default and open create/edit forms in dialogs from sidebar actions
- [x] Add shared auth control in root layout header
- [x] Prefetch portfolio queries in route loader and consume with `useSuspenseQuery`
- [ ] Use Persian labels consistently (`سبدها`, `دارایی`, etc.)
- [ ] Add forms: add transaction, record price
- [ ] Add read views: transaction history, latest prices
- [ ] Add summary cards for totals and P/L

## Checks before marking done

- [ ] End-to-end user flow works without touching Convex dashboard
- [ ] Persian labels are consistent across all screens
- [ ] Navigation highlights current page correctly
- [ ] Empty states are meaningful and not broken
- [x] At least one production route is migrated to shared TanStack Form pattern

## Definition of Done

- [ ] All checklist items in this file are completed
- [ ] Portfolio route and navigation are implemented and usable
- [ ] Persian terminology is consistent (`سبدها`, `دارایی‌ها`, related labels)
- [ ] Core create/update flows are available from UI forms
- [ ] Any new decisions are appended here and in `docs/decisions.md`

## Decision Log

- **2026-02-12**: UI language direction is Persian-first.
- **2026-02-12**: Bucket term should be displayed as `سبدها`.
- **2026-02-12**: Authentication flow is email/password only for MVP (no password reset/email verification integration).
- **2026-02-12**: Portfolio Convex functions use shared auth wrappers built with `convex-helpers/server/customFunctions` to inject authenticated `userId` and avoid duplicated checks.
- **2026-02-13**: TanStack Form is the standard form state layer for new UI forms; app-level wrappers (`useAppForm` + pre-bound field/form components) are the default integration path.
- **2026-02-13**: Auth and bucket UI forms now use the shared TanStack Form layer, including `withForm` for reusable field groups.
- **2026-02-13**: Portfolio UI was modularized into feature components for maintainability.
  - Route now delegates to `src/features/portfolio/portfolio-page.tsx`.
  - Major portfolio sections are extracted into dedicated components under `src/features/portfolio/components`.
  - Shared portfolio view constants/schemas/types/helpers are colocated in the same feature folder.
- **2026-02-13**: Portfolio buckets/assets UX now defaults to list-first management in the sidebar.
  - Create forms are hidden by default and opened via dialog actions.
  - Bucket and asset edits are performed in dedicated dialogs.
  - Page-level transaction history blocks were removed from the default portfolio layout.
- **2026-02-13**: Authentication status/action UI is now centralized in a shared root-layout component.
  - `AuthStatusButton` reads session state directly and decides between sign-in and sign-out actions.
  - Portfolio feature header no longer owns sign-out state/callback props.
- **2026-02-13**: Shared combobox form fields now persist primitive option IDs in form state.
  - The shared `ComboboxField` adapter writes `option.value` (string) instead of the full option object.
  - This keeps TanStack Form state aligned with Zod schemas that validate identifier fields as strings.
- **2026-02-13**: `/portfolio` route now follows SSR-first data loading via TanStack Router + React Query suspense.
  - Auth is checked in route `beforeLoad` so unauthenticated users are redirected before page render.
  - Portfolio read queries are prefetched in route `loader` and consumed in page with `useSuspenseQuery`.
  - Portfolio page local state was consolidated into a single dialog state and grouped form-error state.

## Decision Changes

- **2026-02-12**: Terminology update to improve local UX.
  - Old: account/channel wording
  - New: bucket/سبدها wording
  - Reason: better mental model for investment grouping in Persian.
- **2026-02-12**: Access policy update for portfolio.
  - Old: portfolio queries/mutations callable without authentication
  - New: all `portfolio` Convex functions require an authenticated session
  - Reason: prevent unauthenticated data access and writes.
- **2026-02-12**: Ownership policy update for portfolio data.
  - Old: authenticated users could access non-user-scoped portfolio rows
  - New: all portfolio rows are read/written with authenticated `userId` scoping
  - Reason: isolate each user's data and prevent cross-user access.
