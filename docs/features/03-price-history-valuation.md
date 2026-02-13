# Feature 03 — Price History & Valuation

## Goal

Maintain price history per asset and support manual market value updates for valuation.

## Scope

- Price history storage
- Latest price lookup
- Manual price update workflows

## Current status

- [x] `priceHistory` table created with `assetId`, `price`, `recordedAt`, `source`
- [x] Index `by_asset_and_recordedAt` added
- [x] Query for latest price exists
- [x] Query for list prices by asset exists
- [x] Mutation for recording price exists
- [x] Manual inline update flow is available from the asset performance card popover UI
- [ ] No strict duplicate-timestamp guard per asset; latest record wins by `recordedAt`

## Implementation TODOs

- [x] Enforce non-negative `price` at mutation level
- [ ] Decide whether same `recordedAt` is allowed for same asset
- [x] Use `listAssetPerformance` as one-call source for latest prices + valuation fields per asset
- [ ] Add optional note/source standards for manual entries
- [x] Add fallback behavior for missing prices (show "قیمت ثبت نشده" and hide valuation/P&L as `—`)

## Checks before marking done

- [x] Manual price updates work for any asset
- [x] Latest price query returns correct newest record
- [x] Historical prices are preserved (no overwrite)
- [x] Valuation logic can rely on this table deterministically

## UI & relation plan (implemented)

- **Entry point**: in portfolio page card "وضعیت همه دارایی‌ها", each asset row has button "ثبت/تغییر قیمت روز".
- **Interaction model**: button opens a compact popover with one numeric input (unit price in تومان) and actions `ذخیره` / `انصراف`.
- **State model (client)**:
  - `pricePopoverAssetId` controls one-open-popover-at-a-time behavior.
  - `priceDraftByAssetId` stores per-asset in-progress input to avoid losing draft while navigating the list.
  - `priceErrorByAssetId` stores validation/server errors per asset row.
- **Write flow**:
  1. User enters price in popover.
  2. Client validates required + numeric + non-negative.
  3. Client calls `api.portfolio.recordPrice` with `assetId`, `price`, `recordedAt=Date.now()`, `source="manual-popover"`.
  4. React Query/Convex refreshes `listAssetPerformance`; card reflects latest valuation and P/L.
- **Read flow**:
  - `listAssetPerformance` is the single read model for each asset: holding quantity, cost basis, latest price, current value, unrealized profit/loss, and profit/loss percentage.
  - If latest price is missing, UI status becomes "قیمت ثبت نشده" and value/P&L fields render as `—`.
- **Relation boundaries**:
  - `assets` defines identity and metadata.
  - `transactions` defines holdings and cost basis.
  - `priceHistory` defines mark-to-market input.
  - `assetPerformance` joins all three for display (no duplicated calculation in UI).

## Definition of Done

- [ ] All checklist items in this file are completed
- [ ] Price insertion rules (positivity, timestamp policy) are fully finalized (duplicate timestamp policy pending)
- [x] Latest-price and historical-price queries are stable and indexed
- [x] Behavior for missing prices is decided and documented
- [x] Any new decisions are appended here and in `docs/decisions.md`

## Decision Log

- **2026-02-12**: Chose manual updates plus full price history (not current-price-only).
- **2026-02-12**: Price records are asset-level (shared across buckets), not bucket-specific.
- **2026-02-13**: Chose inline per-asset popover for price update in the performance list (not separate page/modal).

## Decision Changes

- **2026-02-12**: Changed from "manual only current price" to "manual + history".
  - Old: update one mutable current value
  - New: append immutable price history rows
  - Reason: needed traceability and historical profit/loss analysis.
