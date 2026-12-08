# Favorites API module

## Overview

This module owns authenticated per creator favorites for owned pages and active catalog templates under `/api/v1/favorites/*`. It keeps bookmarking isolated from `PagesModule` and `CatalogModule` so starring never touches `Page.updatedAt` or `Page.contentVersion` and public `/api/v1/catalog` reads remain unpersonalized.

## Key files

| File | Owns |
| --- | --- |
| `domain/favorites.types.ts` | Framework free favorite records, cursor values, and list/mutation result types |
| `application/favorites.errors.ts` | Typed domain errors (`FavoriteCreatorUnavailableError`, `FavoritePageNotFoundError`, `FavoriteTemplateUnavailableError`, `FavoritesLimitReachedError`) |
| `application/favorites.repository.ts` | Repository port token and interface |
| `application/favorites.service.ts` | Plain framework free use cases hydrating templates against `@letterly/templates` |
| `infrastructure/prisma-favorites.repository.ts` | Transactional `"user"` `FOR UPDATE` cap logic, live page barrier queries, shared 3 way active template SQL, and UTC `TIMESTAMP(3)` keyset cursor pagination |
| `presentation/favorite-cursor.ts` | Canonical unpadded base64url cursor encoding and strict Zod decoding (`422 INVALID_CURSOR`) |
| `presentation/favorites.controller.ts` | Authenticated `/api/v1/favorites` routes, required `RateLimitService` check, domain error mapping, and OpenAPI decorators |
| `favorites.module.ts` | NestJS wiring connecting `FavoritesController`, `FavoritesService`, `PrismaFavoritesRepository`, `AuthModule`, and `RateLimitModule` |

## Commands

```bash
pnpm --filter api test -- favorites
pnpm --filter api test:e2e -- favorites.e2e-spec.ts openapi.e2e-spec.ts
pnpm --filter api openapi:generate
```

Isolated PostgreSQL integration tests live in `apps/api/test/favorites.database.e2e-spec.ts` and run when `RUN_REAL_DB_TESTS=1` is set.

## Conventions

- Keep `domain/` and `application/` free of NestJS, Prisma, and HTTP imports (enforced by `apps/api/eslint.config.mjs`).
- Protect every route with `BetterAuthSessionGuard` and `Cache-Control: no-store` (also applied case insensitively in `requestContextMiddleware` and preserved by `ApiExceptionFilter` on `4xx` and `5xx`).
- Enforce `RateLimitService.consumeFavoritesWrite(creatorId)` (`60` writes per `60` seconds, failing closed with `503 RATE_LIMIT_UNAVAILABLE`) before opening any database transaction.
- Enforce per creator caps (`200` pages, `100` templates) by locking only the caller's `"user"` row (`FOR UPDATE`), re checking active non deleting state, checking existing membership before counting, and inserting without mutating `Page`.
- Keep `GET /api/v1/favorites/ids`, `GET /api/v1/favorites/templates`, and `PUT /api/v1/favorites/templates/:templateId` aligned on the same three way active template predicate (`Template.status = ACTIVE`, `Category.status = ACTIVE`, highest active `TemplateVersion` registered in `@letterly/templates`), and keep `/ids` and `/pages` aligned on `ownerPageBarrierWhere`.
- Prevent cross creator enumeration: non owned, missing, or pending deletion pages return `404 PAGE_NOT_FOUND` on `PUT`, and `DELETE` always scopes by `(creatorId, targetId)` and returns `204`.

## Related specs

- [Workspace Favorites for Pages and Templates](../../../../../docs/specs/0030-workspace-favorites/index.md)

_Drafted by /sync from the introducing change, worth a quick human pass._
