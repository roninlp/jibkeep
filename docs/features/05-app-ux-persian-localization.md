# Feature 05 — App UX & Persian Localization

## Goal

Build the app experience around Persian-first terminology and clear portfolio workflows.

## Scope

- Route/layout integration
- Persian terminology in labels
- Task flow for adding buckets, assets, transactions, and prices

## Current status

- [x] Portfolio route implemented with Buckets management flow
- [ ] Header navigation not updated yet
- [ ] Persian labels dictionary not centralized yet
- [ ] Form flows not implemented yet

## Implementation TODOs

- [x] Add `/portfolio` route
- [ ] Add sidebar/header nav entry for portfolio
- [ ] Use Persian labels consistently (`سبدها`, `دارایی`, etc.)
- [ ] Add forms: create bucket, create asset, add transaction, record price
- [ ] Add read views: bucket list, asset list, transaction history, latest prices
- [ ] Add summary cards for totals and P/L

## Checks before marking done

- [ ] End-to-end user flow works without touching Convex dashboard
- [ ] Persian labels are consistent across all screens
- [ ] Navigation highlights current page correctly
- [ ] Empty states are meaningful and not broken

## Definition of Done

- [ ] All checklist items in this file are completed
- [ ] Portfolio route and navigation are implemented and usable
- [ ] Persian terminology is consistent (`سبدها`, `دارایی‌ها`, related labels)
- [ ] Core create/update flows are available from UI forms
- [ ] Any new decisions are appended here and in `docs/decisions.md`

## Decision Log

- **2026-02-12**: UI language direction is Persian-first.
- **2026-02-12**: Bucket term should be displayed as `سبدها`.

## Decision Changes

- **2026-02-12**: Terminology update to improve local UX.
  - Old: account/channel wording
  - New: bucket/سبدها wording
  - Reason: better mental model for investment grouping in Persian.
