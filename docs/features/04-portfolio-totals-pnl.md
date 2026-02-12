# Feature 04 — Portfolio Totals & P/L

## Goal

Provide total value and profit/loss across all buckets and per bucket.

## Scope

- Holdings computation from transactions
- Current valuation from latest prices
- P/L metrics by bucket and globally

## Current status

- [ ] Rollup queries not yet implemented
- [ ] Holding computation logic not yet implemented
- [ ] P/L output schema not yet defined
- [ ] UI summary cards not implemented

## Implementation TODOs

- [ ] Implement holdings calculation per bucket+asset from transaction ledger
- [ ] Define cost basis method (weighted average recommended)
- [ ] Implement total invested, current value, absolute P/L, and P/L percentage
- [ ] Add query for per-bucket summary
- [ ] Add query for global summary across all buckets
- [ ] Define behavior for assets without price history

## Checks before marking done

- [ ] Totals update when new transaction is added
- [ ] Totals update when new price is recorded
- [ ] Bucket totals match sum of their assets
- [ ] Global totals match sum of all buckets
- [ ] P/L signs (+/-) are correct in edge cases

## Definition of Done

- [ ] All checklist items in this file are completed
- [ ] Rollup queries return per-bucket and global totals with P/L metrics
- [ ] Cost basis method is implemented and documented
- [ ] Edge-case handling (missing prices, zero holdings) is defined
- [ ] Any new decisions are appended here and in `docs/decisions.md`

## Decision Log

- **2026-02-12**: Base currency selected as Iranian toman.
- **2026-02-12**: Need totals both by bucket and overall.

## Decision Changes

- **2026-02-12**: Currency clarification applied.
  - Old: unclear between rial/tooman
  - New: Iranian toman explicitly
  - Reason: user requirement and reporting consistency.
