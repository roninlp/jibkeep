# Feature 01 — Buckets & Domain Model

## Goal

Provide the base Convex data model for organizing investments into user-facing Persian buckets (سبدها).

## Scope

- Convex table for buckets
- Naming and domain boundaries between bucket and asset
- Shared schema conventions

## Current status

- [x] Bucket table created as `Buckets`
- [x] Bucket fields added: `name`, `notes`, `currency`
- [x] Relationship direction decided: bucket is "where" holdings are kept
- [x] Optional metadata fields defined (`bucketType`, `isArchived`)
- [x] Soft delete strategy decided: archive-first (no hard delete API)

## Implementation TODOs

- [x] Add `bucketType` enum (exchange, bank, wallet, vault)
- [x] Add `isArchived` for safer long-term data retention
- [x] Add query for listing only active buckets (`listActiveBuckets`)
- [x] Implement archive/restore mutations instead of hard delete

## Checks before marking done

- [x] Buckets can be created, listed, updated, archived, and restored from Convex functions
- [x] Naming in UI/docs uses Persian label `سبدها`
- [x] No ambiguity remains between bucket vs asset meaning

## Definition of Done

- [x] All checklist items in this file are completed
- [x] Bucket schema and related functions are merged and type-safe
- [x] Deletion/archive behavior is explicitly decided and documented
- [x] Terminology (`Buckets` / `سبدها`) is consistent in code and docs
- [x] Any new decisions are appended here and in `docs/decisions.md`

## Decision Log

- **2026-02-12**: Use user-facing Persian name `سبدها` and backend table name `Buckets`.
- **2026-02-12**: Define bucket as "where" value is stored (exchange, account, wallet), not what is owned.
- **2026-02-12**: Use archive-first lifecycle for buckets; `removeBucket` archives and `restoreBucket` unarchives.
- **2026-02-12**: Keep `bucketType` optional for gradual adoption while supporting exchange/bank/wallet/vault.

## Decision Changes

- **2026-02-12**: Changed from generic "accounts/channels" to `Buckets` / `سبدها` for clearer product language.
  - Old: accounts/channels
  - New: Buckets (سبدها)
  - Reason: better Persian UX and conceptual clarity.
- **2026-02-12**: Changed deletion policy from undecided to archive-first.
  - Old: delete policy open (hard delete vs archive)
  - New: archive-first with `isArchived`; no hard delete API
  - Reason: safer long-term retention and lower accidental data loss risk.
