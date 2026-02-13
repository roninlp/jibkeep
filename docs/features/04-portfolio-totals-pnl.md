# Feature 04 — Portfolio Totals & P/L

## Goal

Provide total value and profit/loss across all buckets and per bucket.

## Scope

- Holdings computation from transactions
- Current valuation from latest prices
- P/L metrics by bucket and globally

## Current status

- [ ] Global and per-bucket totals rollups are not implemented yet
- [x] Holding and cost-basis computation per asset is implemented in `listAssetPerformance`
- [x] Asset-level P/L output schema is defined (`assetPerformanceValidator`)
- [x] Asset-level P/L UI cards are implemented in portfolio page

## Implementation TODOs

- [ ] Extend holdings calculation to bucket+asset and global rollups (current: asset-level)
- [ ] Define cost basis method (weighted average recommended)
- [x] Implement invested amount, current value, absolute P/L, and P/L percentage at asset level
- [ ] Add query for per-bucket summary
- [ ] Add query for global summary across all buckets
- [x] Define behavior for assets without price history

## Checks before marking done

- [x] Asset P/L updates when new transaction is added
- [x] Asset P/L updates when new price is recorded
- [ ] Bucket totals match sum of their assets
- [ ] Global totals match sum of all buckets
- [x] P/L signs (+/-) are correct for asset-level card states

## UI & relation plan for this increment

- **Visible scope**: show all assets and each asset's appreciation/loss in one list card (`وضعیت همه دارایی‌ها`).
- **Per-item metrics**: `holdingQuantity`, `avgCostPrice`, `costBasis`, `latestPrice`, `currentValue`, `unrealizedPnl`, `unrealizedPnlPercent`.
- **Status semantics**:
  - `unrealizedPnl > 0` => "در سود"
  - `unrealizedPnl < 0` => "در زیان"
  - `latestPrice === null` => "قیمت ثبت نشده"
- **Update relationship**:
  - user writes price in item popover → `recordPrice` mutation appends history row
  - backend recomputes asset projection via `listAssetPerformance`
  - frontend re-renders item card with refreshed valuation/P&L
- **Future extension path**: bucket/global totals should aggregate from the same asset-level projection logic to avoid divergent formulas.

## Definition of Done

- [ ] All checklist items in this file are completed
- [ ] Rollup queries return per-bucket and global totals with P/L metrics
- [ ] Cost basis method is implemented and documented
- [x] Edge-case handling for asset-level view (missing prices, zero holdings) is defined
- [x] Any new decisions are appended here and in `docs/decisions.md`

## Decision Log

- **2026-02-12**: Base currency selected as Iranian toman.
- **2026-02-12**: Need totals both by bucket and overall.
- **2026-02-13**: Deliver asset-level all-assets appreciation/loss view first, before bucket/global aggregate cards.

## Decision Changes

- **2026-02-12**: Currency clarification applied.
  - Old: unclear between rial/tooman
  - New: Iranian toman explicitly
  - Reason: user requirement and reporting consistency.
