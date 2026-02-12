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
- [ ] No validation yet for duplicate timestamps or invalid prices

## Implementation TODOs

- [ ] Enforce positive `price`
- [ ] Decide whether same `recordedAt` is allowed for same asset
- [ ] Add query returning latest prices for all assets in one call
- [ ] Add optional note/source standards for manual entries
- [ ] Add fallback behavior when no price exists (e.g. valuation = 0 or hidden)

## Checks before marking done

- [ ] Manual price updates work for any asset
- [ ] Latest price query returns correct newest record
- [ ] Historical prices are preserved (no overwrite)
- [ ] Valuation logic can rely on this table deterministically

## Definition of Done

- [ ] All checklist items in this file are completed
- [ ] Price insertion rules (positivity, timestamp policy) are implemented
- [ ] Latest-price and historical-price queries are stable and indexed
- [ ] Behavior for missing prices is decided and documented
- [ ] Any new decisions are appended here and in `docs/decisions.md`

## Decision Log

- **2026-02-12**: Chose manual updates plus full price history (not current-price-only).
- **2026-02-12**: Price records are asset-level (shared across buckets), not bucket-specific.

## Decision Changes

- **2026-02-12**: Changed from "manual only current price" to "manual + history".
  - Old: update one mutable current value
  - New: append immutable price history rows
  - Reason: needed traceability and historical profit/loss analysis.
