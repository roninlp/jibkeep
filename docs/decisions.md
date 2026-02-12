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

## Open decisions

- Cost basis method for P/L (`weighted average` vs alternatives)
- Handling assets with missing latest price in totals
- Whether to support FX conversion in first release
