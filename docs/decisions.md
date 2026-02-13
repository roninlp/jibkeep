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
- **Assets/transactions UX integration**:
  - Extend portfolio route to include asset creation and buy/sell transaction capture in one authenticated workspace.
  - Provide transaction history exploration in two operational views: by `bucket` and by `asset`.
  - Keep all new forms on shared app form primitives (`useAppForm`, `withForm`) for consistent validation and field behavior.
- **Portfolio backend module structure**:
  - Split `convex/portfolio.ts` into focused domain modules under `convex/portfolio/` (`buckets`, `assets`, `transactions`, `prices`) with shared validators/utilities.
  - Keep the public Convex function surface stable by re-exporting through `convex/portfolio.ts` so existing `api.portfolio.*` callers are unchanged.
- **Portfolio UI module structure**:
  - Split large `/portfolio` route UI into feature components under `src/features/portfolio/components`.
  - Move portfolio page composition/state into `src/features/portfolio/portfolio-page.tsx` and keep `src/routes/portfolio.tsx` as route wiring only.
  - Extract shared portfolio UI constants, schemas, types, and format helpers under `src/features/portfolio`.
- **Portfolio page UX simplification**:
  - Use a sidebar-first layout for `سبدها` and `دارایی‌ها` management.
  - Hide create forms by default; open create/edit forms inside dialogs triggered from card actions.
  - Remove transaction-history widgets and initialization effects from the default `/portfolio` page.
- **Auth control centralization**:
  - Move sign-in/sign-out action UI to a shared root-layout auth control.
  - Keep feature-level headers (like portfolio) presentation-focused and free of auth mutation state.
  - Base action behavior on live auth session status instead of passing sign-out callbacks via props.
- **Asset model simplification**:
  - Remove asset-level `symbol` and `currency` fields from schema, forms, and Convex APIs.
  - Keep app currency fixed to IRT and avoid collecting redundant currency metadata per asset.
- **Asset category expansion**:
  - Expand asset category taxonomy with: `forex`, `commodity`, `fund`, `realEstate`, `collectible`.
  - Keep categories enum-driven across Convex schema and frontend validation for consistent filtering and labels.
- **Transaction entry UX increment**:
  - Add direct buy capture in the main portfolio page by selecting `سبد` + `دارایی` and entering quantity/price/fees/date.
  - Reuse the same shared transaction form component with configurable type field visibility to avoid duplicate UI code.
  - Keep Convex transaction schema/mutations buy/sell-capable so future dashboards and insights can rely on one ledger model.
- **Shared combobox form value contract**:
  - Store selected option identifiers as primitive strings in form state.
  - Do not persist full option objects in app form values.
  - Reason: keep shared form fields compatible with Zod schemas and Convex mutation payload validators that expect IDs as strings.
- **Asset P/L visibility and inline price edit UX**:
  - Add an all-assets status card to portfolio page showing appreciation/loss per asset.
  - Use per-asset inline popover for current price update (single numeric field + save/cancel), instead of routing to a separate screen.
  - Keep valuation read model centralized in `listAssetPerformance` so UI does not duplicate cost-basis/P&L calculations.
  - Show explicit missing-price state (`قیمت ثبت نشده`) and render value/P&L as unavailable (`—`) until a price is recorded.
- **Portfolio SSR data loading policy**:
  - Keep authentication redirect in `/portfolio` route `beforeLoad` so protection happens before rendering.
  - Prefetch portfolio Convex queries in route `loader` with `queryClient.ensureQueryData`.
  - Consume those queries in the page with `useSuspenseQuery` to keep SSR and client hydration consistent.
  - Consolidate page-level UI state into a single dialog state object plus grouped form error state to reduce local state sprawl.

## 2026-02-13 (continued)

- **Dialog component pattern (unified create/edit)**:
  - Use single dialog component per entity that handles both create and edit modes.
  - Accept optional entity data prop (e.g., `bucket`, `asset`) — if provided = edit mode, if not = create mode.
  - Wrap trigger elements as `children` using `DialogTrigger` from Base UI; each dialog manages its own `open` state internally.
  - Remove external `open`/`onOpenChange` props and complex discriminator state objects like `DialogState` with `kind` fields.
  - Unified dialogs: `BucketDialog`, `AssetDialog`, `TransactionDialog` following this pattern.
  - Rationale: simpler API, self-contained state, no prop drilling for dialog control.

## Open decisions

- Cost basis method for P/L (`weighted average` vs alternatives)
- Handling assets with missing latest price in totals
- Whether to support FX conversion in first release
