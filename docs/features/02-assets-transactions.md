# Feature 02 — Assets & Transactions

## Goal

Track what is owned (`assets`) and how holdings change over time (`transactions`).

## Scope

- Asset catalog
- Buy/sell transaction ledger
- Bucket-to-asset relationship through transactions

## Current status

- [x] `assets` table exists with `name`, `symbol`, `category`, `currency`, `unit`
- [x] `transactions` table exists with bucket/asset references and buy/sell details
- [x] Indexes added for bucket, asset, and time-based access
- [x] CRUD-like functions created for assets and transactions
- [ ] Business rule validations (non-negative values, no oversell) not implemented

## Implementation TODOs

- [ ] Validate positive `quantity` and `price` in mutations
- [ ] Define behavior for `fees` (default `0` vs optional)
- [ ] Add mutation rule: prevent selling more than current holding per bucket+asset
- [ ] Add query that returns holdings snapshot per bucket+asset
- [ ] Add strategy for editing historical transactions (allowed/forbidden/audited)

## Checks before marking done

- [ ] Every transaction links to both a bucket and an asset
- [ ] Transaction history can be fetched by bucket and by asset
- [ ] Data model supports same asset across multiple buckets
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

## Decision Changes

- **2026-02-12**: Changed from simple holdings-first approach to transaction-ledger-first approach.
  - Old: direct quantity/value per asset entry
  - New: transaction-based records with derived holdings
  - Reason: needed accurate investment/cost tracking and future P/L reliability.
