# Contracts package

## Overview

`@letterly/contracts` contains framework independent Zod schemas, inferred types, and provider interfaces shared across the web application and API.

## Key files

| File                              | Owns                                                         |
| --------------------------------- | ------------------------------------------------------------ |
| `packages/contracts/src/index.ts`         | Public exports for shared schemas and provider interfaces      |
| `packages/contracts/src/catalog.ts`       | Category, grouped overview, bounded page, and focused lookup contracts |
| `packages/contracts/src/pages.ts`         | Page, publish, image/audio media, and public projection contracts |
| `packages/contracts/src/questions.ts`     | Question authoring and safe question graph contracts           |
| `packages/contracts/src/reports.ts`       | Anonymous report contracts                                     |
| `packages/contracts/src/submissions.ts`   | Visitor submission and owner response contracts                |
| `packages/contracts/src/page-journeys.ts` | Choose Your Heart graph, public projection, and submission contracts |
| `packages/contracts/src/metrics.ts`       | Bounded page journey metric event contracts                    |
| `packages/contracts/src/visitor-identity.ts` | Signed visitor identity contracts                            |
| `packages/contracts/src/moderation.ts`       | Administrator report, moderation, appeal, audit, and creator identity contracts |
| `packages/contracts/src/admin-operations.ts` | Bounded creator, page, and appeal directory and search contracts |
| `packages/contracts/src/admin-deletions.ts`  | Permanent page and creator deletion preview, acceptance, job, and retry contracts |
| `packages/contracts/src/admin-overview.ts`   | Administrator overview workload, platform totals, and decimal UTC trend contracts |
| `packages/contracts/src/favorites.ts`        | Creator favorites IDs, keyset pagination, mutation contracts, and cap constants (`FAVORITES_LIMIT_REACHED`) |
| `packages/contracts/package.json`         | Package exports and Zod dependency                             |

## Commands

```bash
pnpm --filter @letterly/contracts lint
pnpm --filter @letterly/contracts check-types
```

## Conventions

- Do not import application, framework, database, or provider client code.
- Public locked and unlocked template identities accept optional `registryKey` for older deployments. New API responses emit the canonical key; callers must validate every supplied identity field and allow omission only for unique renderer/version matches.
- Keep schemas at transport boundaries and keep interfaces provider independent.
- Authentication is OAuth only. Do not reintroduce email/password schemas or mail-provider interfaces here without a new product decision and superseding spec.
- Export named schemas, types, and interfaces.
- Keep journey contracts bounded, template specific, and safe for public projections; private snapshots must not enter public response shapes.

_Drafted by /sync from the introducing change, worth a quick human pass._
