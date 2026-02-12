# Decision Timeline

This file tracks cross-feature decisions and changes over time.

## 2026-02-12

- **Product scope**: Build a personal finance management app focused on investment tracking.
- **Primary use cases**:
  - Log investments across crypto, metals, bonds/stocks, and cash accounts.
  - Track initial investment and current market value.
  - Update current prices manually.
  - See totals by channel/bucket and globally.
  - See profit/loss by channel/bucket and globally.
- **Persistence**: Use Convex as backend datastore (not local-only).
- **Domain model**:
  - Use detailed transactions (buy/sell) instead of simple static holdings.
  - Use manual price updates with history.
- **Currency**: Use Iranian toman as base reporting currency.
- **Terminology change**:
  - Old concept name: accounts/channels
  - New concept name: Buckets (`سبدها`)
- **Buckets lifecycle policy**:
  - Use archive-first deletion behavior via `isArchived`.
  - Buckets are archived/restored instead of hard deleted via public API.
- **Buckets metadata**:
  - Add optional `bucketType` with values: `exchange`, `bank`, `wallet`, `vault`.
  - Add active-only listing query for operational flows.
- **Authentication policy (MVP)**:
  - Use Better Auth email/password flows with dedicated `signin`, `signup`, and `signout` UX.
  - Protect all portfolio Convex actions/queries/mutations from unauthenticated access.
  - Exclude password reset and email verification integration in the MVP scope.
- **Authentication implementation pattern**:
  - Add reusable authenticated Convex wrappers (`authQuery`, `authMutation`, `authAction`) in `convex/auth.ts` using `convex-helpers/server/customFunctions`.
  - Inject `userId` from authenticated identity (`tokenIdentifier`) in wrapper context.
  - Remove per-function repeated auth checks in portfolio domain functions.
- **Buckets metadata simplification**:
  - Remove bucket-level `currency` (app uses IRT globally).
  - Remove `bucketType`; bucket `name` is used to describe where assets are kept.
- **Portfolio ownership policy**:
  - All portfolio domain records (`buckets`, `assets`, `transactions`, `priceHistory`) are owned by an authenticated user identifier.
  - Queries and mutations must always scope by this owner identifier.
  - Unauthorized and cross-user access returns not found/unauthorized behavior.

## 2026-02-13

- **Form architecture policy**:
  - Adopt TanStack Form as the standard client-side form state layer for new forms.
  - Use app-level wrappers from `createFormHook` for consistency (`useAppForm`, pre-bound field/form components).
  - Prefer schema-based validation (Zod) with reusable validator configuration helpers.
  - Standardize field composition on existing shadcn primitives (`Field`, `Input`, `Textarea`, `Select`, `Checkbox`, `Combobox`).
- **Delivery phasing**:
  - Implement pattern foundation first (shared hooks, reusable components, showcase reference).
  - Migrate production routes in follow-up steps to avoid coupling architecture setup with behavior changes.
- **Migration implementation choice**:
  - Migrate `signin`, `signup`, and portfolio bucket create/edit forms to shared `useAppForm`.
  - Introduce small reusable abstractions to reduce duplication: shared auth shell/layout and shared bucket field group via `withForm`.
  - Keep submission side effects in route-level handlers/mutations while delegating field UI/state to shared form components.

## Open decisions

- Cost basis method for P/L (`weighted average` vs alternatives)
- Handling assets with missing latest price in totals
- Whether to support FX conversion in first release
