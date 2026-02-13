# Feature 02 — Assets & Transactions

## Goal

Track what is owned (`assets`) and how holdings change over time (`transactions`).

## Scope

- Asset catalog
- Buy/sell transaction ledger
- Bucket-to-asset relationship through transactions

## Current status

- [x] `assets` table exists with `name`, `category`, `unit`
- [x] `transactions` table exists with bucket/asset references and buy/sell details
- [x] Indexes added for bucket, asset, and time-based access
- [x] CRUD-like functions created for assets and transactions
- [x] Portfolio UI supports creating assets and registering buy/sell transactions
- [x] Transaction history is visible in UI by both bucket and asset
- [ ] Business rule validations (non-negative values, no oversell) not implemented

## Implementation TODOs

- [ ] Validate positive `quantity` and `price` in mutations
- [ ] Define behavior for `fees` (default `0` vs optional)
- [ ] Add mutation rule: prevent selling more than current holding per bucket+asset
- [ ] Add query that returns holdings snapshot per bucket+asset
- [ ] Add strategy for editing historical transactions (allowed/forbidden/audited)

## Checks before marking done

- [x] Every transaction links to both a bucket and an asset
- [x] Transaction history can be fetched by bucket and by asset
- [x] Data model supports same asset across multiple buckets
- [ ] Cost basis approach is documented and consistent

## Definition of Done

- [ ] All checklist items in this file are completed
- [ ] Asset and transaction mutations include required validation rules
- [ ] Oversell behavior is implemented and tested/verified manually
- [ ] Holdings derivation approach is documented and reproducible
- [ ] Any new decisions are appended here and in `docs/decisions.md`

## Decision Log

- **2026-02-12**: Selected detailed transaction model (buy/sell) instead of only simple holdings.
- **2026-02-12**: Transaction is the bridge between bucket (where) and asset (what).
- **2026-02-13**: Asset model simplified for IRT-only product assumptions.
  - Removed optional `symbol` and `currency` from assets.
  - Kept optional `unit` for quantity semantics.
- **2026-02-13**: Asset category taxonomy expanded for broader coverage.
  - Added categories: `forex`, `commodity`, `fund`, `realEstate`, `collectible`.

## Decision Changes

- **2026-02-12**: Changed from simple holdings-first approach to transaction-ledger-first approach.
  - Old: direct quantity/value per asset entry
  - New: transaction-based records with derived holdings
  - Reason: needed accurate investment/cost tracking and future P/L reliability.
- **2026-02-13**: Added integrated asset + transaction management UX in the portfolio page.
  - Includes asset creation, transaction registration, and history views by bucket/asset.
  - Uses shared TanStack form wrappers for consistent validation and Persian UX copy.
- **2026-02-13**: Refactored portfolio Convex implementation into domain modules for maintainability.
  - Moved logic from `convex/portfolio.ts` into `convex/portfolio/{buckets,assets,transactions,prices}.ts`.
  - Kept API compatibility by re-exporting all public functions from `convex/portfolio.ts`.
- **2026-02-13**: Asset input form reduced to only required fields for this product phase.
  - Removed `symbol` and `currency` inputs from create/edit dialogs.
  - Reason: avoid redundant data capture since app reporting currency is fixed to IRT.
- **2026-02-13**: Portfolio page now includes direct buy registration per `سبد` + `دارایی`.
  - Reused shared transaction form primitives and Convex transaction mutation.
  - Kept backend transaction model buy/sell-ready, while current primary UX focuses on buy flow.
  - Reason: deliver fast daily data entry now and preserve clean extension path for insights/dashboards.
