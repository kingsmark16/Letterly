# 0030. Workspace Favorites for Pages and Templates

**Date**: 2026-12-08
**Status**: In Progress

## Summary

Letterly will replace the final unavailable Favorites slot in the creator sidebar with a full favorites feature covering both a creator's own pages and active catalog templates. Favorites are stored per signed in creator in PostgreSQL through two small relational join tables so starring never alters page edit timestamps or version locks, and the public catalog stays unpersonalized. Creators can toggle stars from page cards, template cards, and editor headers, and manage everything in two tabs on `/dashboard/favorites`.

Decision context, options considered, and rationale live in [rationale.md](rationale.md). Verification steps live in [verify.md](verify.md).

## Requirements

**User stories**:
- As a signed in creator, I want to star my own pages from `My Pages` and from the page editor header so that I can return to my most important keepsakes quickly.
- As a signed in creator, I want to bookmark catalog templates while browsing `/templates` and `/templates/[categoryKey]` so that I can find favorite designs again without searching every category.
- As a signed in creator, I want a dedicated `/dashboard/favorites` screen with separate `Pages` and `Templates` tabs ordered by most recently favorited so that I can organize both kinds of bookmarks cleanly.
- As a signed out visitor browsing `/templates`, I want clicking a template star button to guide me to sign in and return me to the catalog so that the control behaves predictably without storing private data in browser storage.

**Acceptance criteria**:
- **AC-1**: Two PostgreSQL tables (`CreatorFavoritePage` and `CreatorFavoriteTemplate`) store per creator favorites with `@db.Uuid` primary and target keys, `String` `creatorId` (`User.id`), `TIMESTAMP(3)` `createdAt`, foreign key cascade deletes on `User`, `Page`, and `Template`, unique pairs (`(creatorId, pageId)` and `(creatorId, templateId)`), and descending `(creatorId, createdAt, id)` indexes, without modifying `Page.updatedAt` or `Page.contentVersion` on star or unstar.
- **AC-2**: A dedicated NestJS `FavoritesModule` exposes authenticated `/api/v1/favorites` endpoints (`GET /ids`, `GET /pages`, `GET /templates`, `PUT /pages/:pageId`, `DELETE /pages/:pageId`, `PUT /templates/:templateId`, `DELETE /templates/:templateId`) with `Cache-Control: no-store` on all `2xx`, `4xx`, and `5xx` responses (via `requestContextMiddleware`), Zod validation (`422 VALIDATION_FAILED` on invalid UUID or `size`), shared contracts in `packages/contracts`, and full OpenAPI registration in `openapi-document.ts` and `openapi.e2e-spec.ts`.
- **AC-3**: Favorite mutations are idempotent (`PUT` returns `200` with `{ favorited: true, ... }` even when already saved; `DELETE` returns `204` even when already absent) and never leak whether an unknown or non owned `pageId` exists (non owned, missing, or pending deletion pages return `404 PAGE_NOT_FOUND` on `PUT`; inactive or registry missing templates return `404 TEMPLATE_UNAVAILABLE` on `PUT`).
- **AC-4**: Per creator caps enforce at most 200 stored page favorites and 100 stored template favorites atomically inside a transaction locking the caller's `"user"` row (`FOR UPDATE`, re verifying active non deleting creator state and using check then insert under lock), returning `409 FAVORITES_LIMIT_REACHED` only when adding a new item beyond the limit (re starring an already saved item at the cap still succeeds with `200`); all favorite write endpoints enforce a dedicated `favoritesWrites` rate limit (60 writes per minute per creator) via required `RateLimitService` before database writes, returning `429 RATE_LIMITED` (with `Retry-After` header and `details.retryAfterSeconds`) or failing closed with `503 RATE_LIMIT_UNAVAILABLE`.
- **AC-5**: Favorite list endpoints use bounded keyset cursor pagination (`size` default 20, max 50, ordered by `createdAt DESC, id DESC`, canonical base64url cursor returning `422 INVALID_CURSOR` on tampered input), keep archived and owner moderated pages visible with their existing lifecycle status badges (`PageSummary` plus `favoritedAt`), exclude pages with `deletionRequestedAt` set, and resolve favorited template families (`Template.id`) to their current active version with `categoryName` while filtering out inactive templates or categories without deleting stored rows.
- **AC-6**: `GET /api/v1/favorites/ids` returns only live visible `pageIds` and active `templateIds` matching the exact three way template visibility and live page predicates of the list endpoints so shared `creatorId` scoped TanStack Query star state and tab counts always stay consistent, while `/api/v1/catalog` remains unpersonalized and signed out renders do not call `/api/v1/favorites/ids`.
- **AC-7**: The sidebar `Favorites` item links to `/dashboard/favorites` (removing `Coming soon` while keeping `<aside>` free of overflow at `1440x768`), `/dashboard/favorites` is allowlisted in `parseSafeReturnPath` (`?returnTo=`), signed out visits reuse `DashboardShell`'s workspace sign in prompt, and signed in visits render accessible `Pages` and `Templates` tabs synced to `?tab=pages|templates` with count badges (displaying `1` through `9` with no leading zeros), `Favorited <relative time>` metadata, and clear empty states linking to `My Pages` and `Templates`.
- **AC-8**: Accessible star toggle buttons (`aria-pressed`, 44 by 44 px minimum target, visible focus rings, keyboard activation, reduced motion support, disabled/busy while `session.isPending`, isolated in `favorite-toggle-button.module.css` with no barrel re exports) appear on every page card in `My Pages` and `Favorites` (via a non nested stretched link card structure on `PageSummaryCard`, omitted on `ResponsePagePicker`), every template card on `/templates`, `/templates/[categoryKey]`, and `Favorites` (placed inline in the title row without colliding with `.category`, routing signed out visitors via `createSignInPath` `?returnTo=` preserving `pathname + search` with no automatic starring), and editor `.editorTopline` headers (`SecretLetterDraftEditor` and `ChooseYourHeartWorkspace`).
- **AC-9**: Star toggles apply optimistic updates through `creatorId` scoped TanStack Query caches (`cancelQueries` in `onMutate`, guarded invalidation when `isMutating <= 1`, plus `DeletePageControl` invalidation) with automatic rollback of both `ids` and `InfiniteData` caches and an accessible surface error banner plus `Try again` action (or a `/dashboard/favorites` link on `409 FAVORITES_LIMIT_REACHED`); unstarring a card directly inside `/dashboard/favorites` removes it immediately (auto calling `fetchNextPage()` if the loaded list empties while `hasNextPage` is true), announces the removal to screen readers, and transfers focus only when `activeElement` was inside the removed card (next card star button, then previous card star button, then active tab panel heading).
- **AC-10**: Contract, API unit and e2e (including `openapi.e2e-spec.ts`), web unit, and Playwright browser tests (including authenticated test helper mocks for `/api/v1/favorites/ids`, `browser-catalog-fixture.ts` routes, desktop, mobile, `1440x768` sidebar height, Axe WCAG AA checks, and `ui-performance.spec.ts` CSS budgets) verify the full journey with zero regressions.

## Decision

**Chosen option**: Option 1: Dedicated relational tables and `FavoritesModule` with shared `/api/v1/favorites/ids`

Build Favorites as an isolated `FavoritesModule` backed by two foreign key enforced relational tables (`CreatorFavoritePage` and `CreatorFavoriteTemplate`), idempotent `PUT` and `DELETE` mutations, and one shared authenticated `GET /api/v1/favorites/ids` cache.

**Implementation skills**: `nestjs-best-practices` (`Kadajett/agent-nestjs-skills`, `.agents/skills/nestjs-best-practices/`) · `vercel-react-best-practices` (`vercel-labs/agent-skills`, `.agents/skills/vercel-react-best-practices/`) · `web-design-guidelines` (`vercel-labs/agent-skills`, `.agents/skills/web-design-guidelines/`)

## Feature design

**Data model sketch**:

| Entity | Field | Type | Required | Key / Constraint | Notes |
| --- | --- | --- | --- | --- | --- |
| `CreatorFavoritePage` | `id` | `String @db.Uuid` | Yes | PK (`@default(uuid())`) | Deterministic cursor tiebreaker |
| `CreatorFavoritePage` | `creatorId` | `String` | Yes | FK -> `User.id` (`onDelete: Cascade`) | Better Auth string user ID |
| `CreatorFavoritePage` | `pageId` | `String @db.Uuid` | Yes | FK -> `Page.id` (`onDelete: Cascade`) | Owned page ID |
| `CreatorFavoritePage` | `createdAt` | `DateTime` (`TIMESTAMP(3)`) | Yes | `@default(now())` | Millisecond precision ordering timestamp (newest first) |
| `CreatorFavoriteTemplate` | `id` | `String @db.Uuid` | Yes | PK (`@default(uuid())`) | Deterministic cursor tiebreaker |
| `CreatorFavoriteTemplate` | `creatorId` | `String` | Yes | FK -> `User.id` (`onDelete: Cascade`) | Better Auth string user ID |
| `CreatorFavoriteTemplate` | `templateId` | `String @db.Uuid` | Yes | FK -> `Template.id` (`onDelete: Cascade`) | Template family ID |
| `CreatorFavoriteTemplate` | `createdAt` | `DateTime` (`TIMESTAMP(3)`) | Yes | `@default(now())` | Millisecond precision ordering timestamp (newest first) |

Constraints and indexes:
- `CreatorFavoritePage`: `@@unique([creatorId, pageId])`, `@@index([creatorId, createdAt, id])`, `@@index([pageId])`.
- `CreatorFavoriteTemplate`: `@@unique([creatorId, templateId])`, `@@index([creatorId, createdAt, id])`, `@@index([templateId])`.
- Add reverse relation fields `favoritePages CreatorFavoritePage[]` on `User` and `Page`, and `favoriteTemplates CreatorFavoriteTemplate[]` on `User` and `Template`.
- Deletion cleanup compatibility: each `Page` holds at most 1 owner `CreatorFavoritePage` row and `DeletionWorker.stepCreator` runs after pages are deleted (leaving at most 100 `CreatorFavoriteTemplate` rows), so PostgreSQL `ON DELETE CASCADE` stays bounded inside the existing 10 second deletion transaction without requiring new batch drain steps.

**API surface**:

All endpoints live in `apps/api/src/modules/favorites/` under `@Controller('api/v1/favorites')`, require `BetterAuthSessionGuard`, and carry `Cache-Control: no-store` on both `2xx` responses and thrown `4xx`/`5xx` errors (enforced in `requestContextMiddleware` and verified through `ApiExceptionFilter`). `FavoritesModule` is added to `createOpenApiDocument` `include` in `apps/api/src/infrastructure/openapi/openapi-document.ts`, list queries declare `wireSchemas: { size: { type: 'integer', minimum: 1, maximum: 50 } }`, and all 7 operations are asserted in `apps/api/test/openapi.e2e-spec.ts`.

| Endpoint | Method | Key inputs | Key outputs | Auth | Key errors |
| --- | --- | --- | --- | --- | --- |
| `/api/v1/favorites/ids` | `GET` | none | `{ pageIds: UUID[], templateIds: UUID[] }` | Better Auth session | `401`, `403 ACCOUNT_DISABLED` |
| `/api/v1/favorites/pages` | `GET` | `cursor?: string`, `size?: 1..50` (default 20) | `{ items: FavoritePageItem[], nextCursor: string \| null }` | Better Auth session | `422 INVALID_CURSOR`, `422 VALIDATION_FAILED`, `401`, `403` |
| `/api/v1/favorites/templates` | `GET` | `cursor?: string`, `size?: 1..50` (default 20) | `{ items: FavoriteTemplateItem[], nextCursor: string \| null }` | Better Auth session | `422 INVALID_CURSOR`, `422 VALIDATION_FAILED`, `401`, `403` |
| `/api/v1/favorites/pages/:pageId` | `PUT` | `pageId: UUID` (param) | `{ favorited: true, pageId: UUID, favoritedAt: ISO8601 }` | Better Auth session (owner) | `422 VALIDATION_FAILED`, `401`, `403`, `404 PAGE_NOT_FOUND`, `409 FAVORITES_LIMIT_REACHED`, `429`, `503 RATE_LIMIT_UNAVAILABLE` |
| `/api/v1/favorites/pages/:pageId` | `DELETE` | `pageId: UUID` (param) | `204 No Content` | Better Auth session | `422 VALIDATION_FAILED`, `401`, `403`, `429`, `503 RATE_LIMIT_UNAVAILABLE` |
| `/api/v1/favorites/templates/:templateId` | `PUT` | `templateId: UUID` (param) | `{ favorited: true, templateId: UUID, favoritedAt: ISO8601 }` | Better Auth session | `422 VALIDATION_FAILED`, `401`, `403`, `404 TEMPLATE_UNAVAILABLE`, `409 FAVORITES_LIMIT_REACHED`, `429`, `503 RATE_LIMIT_UNAVAILABLE` |
| `/api/v1/favorites/templates/:templateId` | `DELETE` | `templateId: UUID` (param) | `204 No Content` | Better Auth session | `422 VALIDATION_FAILED`, `401`, `403`, `429`, `503 RATE_LIMIT_UNAVAILABLE` |

Contract schemas (in `packages/contracts/src/favorites.ts` plus `FAVORITES_LIMIT_REACHED` added to `packages/contracts/src/errors.ts`):
- `favoritePageItemSchema`: extends `pageSummarySchema` verbatim with `favoritedAt: timestampSchema` (keeping `preview: { title, firstQuestion? }` and existing lifecycle `status` badges, matching `My Pages` with no body text snippet or extra moderation field).
- `favoriteTemplateItemSchema`: extends `templateCatalogSummarySchema` with `categoryName: z.string().min(1)` (populated from joined `Category.name`) and `favoritedAt: timestampSchema`.
- Validation and cursor encoding: invalid UUID params or out of range `size` return `422 VALIDATION_FAILED` via `ZodValidationPipe`; cursors use canonical unpadded base64url (`/^[A-Za-z0-9_-]+$/`) JSON `{ version: 1, createdAt: ISO8601, id: UUID }` validated by Zod and returning `422 INVALID_CURSOR` on malformed or tampered input (matching `PagesModule`).
- `DELETE` endpoints always scope deletion by `(creatorId, targetId)` and return `204 No Content` whether 0 or 1 rows were deleted, avoiding existence leaks and remaining idempotent under retries.
- `429 RATE_LIMITED` sets the `Retry-After` HTTP header alongside `details.retryAfterSeconds`; Redis outages map to `503 RATE_LIMIT_UNAVAILABLE` (matching `PagesModule`).

**Value sourcing**:

| Action | Value produced / displayed | Source |
| --- | --- | --- |
| Star state on `/templates`, `My Pages`, editor header | Filled vs outlined star, `aria-pressed`, and `session.isPending` disabled busy state | Shared `creatorId` scoped TanStack Query `GET /api/v1/favorites/ids` (`enabled: Boolean(session.data?.user?.id)`) plus `useAuthSession()` |
| Signed out star click on `/templates` or visit to `/dashboard/favorites` | Redirect destination `/sign-in?returnTo=...` | `createSignInPath(pathname + search)` (`apps/web/src/lib/return-path.ts`), with `/dashboard/favorites` added to `parseSafeReturnPath` allowlist (returns user to the page without automatic starring); signed out `/dashboard/favorites` reuses `DashboardShell`'s existing workspace sign in prompt |
| `/dashboard/favorites` active tab | `pages` or `templates` | URL query parameter `?tab=pages\|templates` (defaults to `pages` for omitted or unrecognized values) |
| Tab count badges on `/dashboard/favorites` | Live count of visible favorited pages and templates (plain digits, no leading zeros for `1` to `9`) | Derived from `favoriteIds.pageIds.length` and `favoriteIds.templateIds.length` (updated optimistically on star/unstar and reconciled from `/api/v1/favorites/ids`) |
| Page card fields and link in Favorites `Pages` tab | `preview` (`title`, `firstQuestion?`), `recipientLabel`, lifecycle `status` badge, template summary, `Favorited <relative time>` metadata, editor `href` (`?section=analytics` for `PUBLISHED`, else `content`) | Joined `Page` + `TemplateVersion` + `Template` + `Category` mapped through the existing trusted owner projection mapper, plus `CreatorFavoritePage.createdAt` rendered in `PageSummaryCard`'s metadata slot and non nested `favoriteControl` slot (omitted on `ResponsePagePicker`) |
| Template card fields and actions in Favorites `Templates` tab | Template `name`, `categoryKey`, `categoryName`, `description`, inline title row star button, `TemplatePreviewDialog` modal and `/preview/[key]` link, `CreateDraftButton` using `currentVersion.id`, `favoritedAt` | Joined `Template` + `Category` (`Category.name`) + highest active `TemplateVersion` filtered by trusted `@letterly/templates` registry, plus `CreatorFavoriteTemplate.createdAt` |
| Editor header star button | Accessible label (`"Favorite this letter"` / `"Remove letter from favorites"`) and toggle state in `.editorTopline` | Current `page.id` from `OwnerPageProjection` + `useFavoriteIds` / `useToggleFavorite` |
| Ordering in both Favorites tabs | Most recently favorited first | `CreatorFavoritePage.createdAt DESC, id DESC` and `CreatorFavoriteTemplate.createdAt DESC, id DESC` |
| Cap enforcement (`200` pages / `100` templates) | Whether a new favorite may be inserted | Total stored row count for `creatorId` inside a transaction locking the caller's `"user"` row (`FOR UPDATE`, re checking `deletionRequestedAt === null` and `moderationStatus === 'ACTIVE'`), checking existing membership first so already saved targets return their existing `favoritedAt` without raising unique constraint transaction aborts |
| Rate limit window and retry timing | `429 RATE_LIMITED` (`Retry-After` header + `details.retryAfterSeconds`) or `503 RATE_LIMIT_UNAVAILABLE` | Dedicated `favoritesWrites` policy on required `RateLimitService` keyed by `favorites:write:<creatorId>` (60 writes per 60 seconds, checked before opening any database transaction) |

**Key invariants**:
- A creator can only favorite pages where `Page.creatorId === session.user.id` and `Page.deletionRequestedAt === null`.
- Starring or unstarring never modifies `Page.updatedAt`, `Page.contentVersion`, or `Page.status`.
- Total stored rows per creator never exceed 200 in `CreatorFavoritePage` or 100 in `CreatorFavoriteTemplate`, serialized by locking only the caller's `"user"` row (`FOR UPDATE`, preserving the `"user"` before `"Page"` lock order shared with `lockPageBarrier`), re verifying active creator state, checking existing membership, checking count, and inserting cleanly without relying on caught `23505` errors inside the interactive transaction.
- `GET /api/v1/favorites/ids`, `GET /api/v1/favorites/templates`, and `PUT /api/v1/favorites/templates/:templateId` share the exact same three way active template predicate (`template.status === ACTIVE`, `category.status === ACTIVE`, highest active `TemplateVersion` registered in `@letterly/templates`), and `GET /api/v1/favorites/ids` shares the exact `page.deletionRequestedAt === null` predicate with `GET /api/v1/favorites/pages` so IDs, counts, and rendered lists never diverge.
- Inactive templates and categories stay stored in `CreatorFavoriteTemplate` without breaking reads; if reactivated later, they reappear automatically.
- No favorite data, page titles, or session state is ever written to `localStorage`; TanStack Query keys include `creatorId` (`favoriteKeys.ids(creatorId)`, `favoriteKeys.pages(creatorId)`, `favoriteKeys.templates(creatorId)`) and clear on sign out.
- Optimistic mutations cancel in flight favorite queries in `onMutate`, guard `onSettled` invalidation with `queryClient.isMutating(...) <= 1` so rapid toggles across adjacent items never overwrite each other, roll back both `ids` and `InfiniteData` caches on failure, and invalidate favorites inside `DeletePageControl` on page deletion.
- `FavoriteToggleButton` imports only its own small standalone `favorite-toggle-button.module.css` with no barrel re exports pulling `/dashboard/favorites` page layout styles into editor, catalog, or dashboard bundles, keeping `ui-performance.spec.ts` comfortably under its CSS budgets.
- Upgrading `Favorites` in `dashboard-sidebar.tsx` from `.comingSoon` (24px) to `.navLink` (44px) preserves `aside.scrollHeight <= aside.clientHeight` at `1440x768` (`max-height: 48rem`) by checking and compacting sidebar vertical spacing if needed without shrinking targets below 44px.

**Security model**:
- Every `/api/v1/favorites/*` route is protected by `BetterAuthSessionGuard`, which verifies active OAuth sessions and rejects disabled or deleting accounts (`403 ACCOUNT_DISABLED`).
- Ownership checks run inside the NestJS repository and service layer, never in the browser. Attempting `PUT /api/v1/favorites/pages/:pageId` on another creator's page or a nonexistent UUID locks only the caller's `"user"` row and returns `404 PAGE_NOT_FOUND` with identical error shape and timing profile.
- `DELETE` mutations execute `deleteMany({ where: { creatorId, pageId } })` and return `204` regardless of row presence, preventing cross creator enumeration.
- All responses (including `4xx` and `5xx` errors via `requestContextMiddleware`) carry `Cache-Control: no-store` so personalized bookmark lists never enter shared caches.
- Write routes enforce per creator rate limiting (60 writes per minute via a dedicated `favoritesWrites` policy on required `RateLimitService`) before opening any database transaction and fail closed with `503 RATE_LIMIT_UNAVAILABLE` if the configured Redis store is unreachable.
- Structured logs record only safe operational metadata (`requestId`, `errorCode`, target type) and never log page titles, messages, or personal content.

**Critical test scenarios**:
- Happy path (pages): creator stars a draft or published page from `My Pages`, sees the star active in the editor `.editorTopline` header and listed first under `/dashboard/favorites?tab=pages` with `Favorited <relative time>` and no nested interactive elements inside `<Link>`, reloads, and unstars it from Favorites with immediate removal, live announcement, and deterministic focus transfer (next card star button -> previous card star button -> tab panel heading), verifies **AC-1**, **AC-2**, **AC-7**, **AC-8**, **AC-9**.
- Happy path (templates): signed in creator bookmarks a template from `/templates/confession` (star inline in card title row, clear of `.category` on desktop and mobile), sees it listed under `/dashboard/favorites?tab=templates` with `categoryName`, working Preview dialog, and Use template action, and confirms `/api/v1/catalog` remains unpersonalized, verifies **AC-2**, **AC-5**, **AC-6**, **AC-8**.
- Signed out boundary: signed out visitor sees `DashboardShell`'s sign in prompt on `/dashboard/favorites` (with `returnTo=/dashboard/favorites` allowed by `parseSafeReturnPath`), triggers zero `/api/v1/favorites/ids` requests on `/templates`, and clicking a star on `/templates?category=confession` routes to `/sign-in?returnTo=%2Ftemplates%3Fcategory%3Dconfession` without auto starring, verifies **AC-6**, **AC-7**, **AC-8**.
- Idempotency, concurrency, and rate limiting: concurrent double `PUT` requests on the same page or template succeed with `200` and create one row; re starring an already saved item when at the 200 or 100 cap succeeds with `200`; adding item 201 or 101 returns `409 FAVORITES_LIMIT_REACHED`; repeated `DELETE` returns `204`; exceeding 60 writes per minute returns `429 RATE_LIMITED` with `Retry-After` and `details.retryAfterSeconds`; Redis outage returns `503 RATE_LIMIT_UNAVAILABLE`; invalid UUID/cursor returns `422`, verifies **AC-2**, **AC-3**, **AC-4**, **AC-5**.
- Ownership and lifecycle isolation: creator B calling `PUT /api/v1/favorites/pages/:pageId` for creator A's page receives `404 PAGE_NOT_FOUND`; archived and owner moderated pages remain visible to their owner in Favorites with lifecycle status badges; pages pending deletion are excluded; permanently deleted pages cascade delete their favorite rows and invalidate `favoriteKeys` via `DeletePageControl`; inactive or registry missing templates are hidden without deleting stored rows and rejected with `404 TEMPLATE_UNAVAILABLE` on `PUT`, verifies **AC-1**, **AC-3**, **AC-5**, **AC-6**, **AC-9**.
- Optimistic rollback, multi item races, and emptied pages: simulated `500`, `409 FAVORITES_LIMIT_REACHED` (showing `/dashboard/favorites` link), or `429 RATE_LIMITED` rolls back both `ids` and `InfiniteData` caches and announces an accessible error with retry; rapid toggling of two distinct cards preserves both states; unstarring the last loaded card while `hasNextPage` is true triggers `fetchNextPage()`, verifies **AC-4**, **AC-9**.
- OpenAPI, accessibility, layout, and performance: `openapi.e2e-spec.ts` validates all 7 favorites operations; desktop and mobile Playwright checks confirm 0 Axe WCAG AA violations across `/dashboard/favorites` (both tabs and empty states), 44 by 44 px star targets, `aside.scrollHeight <= aside.clientHeight` at `1440x768`, no star buttons on `ResponsePagePicker`, no leading zeros on counts 1 to 9, and passing `ui-performance.spec.ts` CSS budgets across all surfaces, verifies **AC-2**, **AC-7**, **AC-8**, **AC-9**, **AC-10**.

## Build plan

Ordered by **Tracer Bullet** (prove one complete vertical path for page favorites through database, contracts, API, and `/dashboard/favorites` first, then extend to templates, toggles across all surfaces, optimistic UX, and full verification):

1. **Database schema and migration**: Add `CreatorFavoritePage` and `CreatorFavoriteTemplate` models (`@db.Uuid` IDs, `String` `creatorId`, `TIMESTAMP(3)` `createdAt`, relations, unique constraints, and `(creatorId, createdAt, id)` indexes) in `packages/database/prisma/schema.prisma`, generate the Prisma migration, and add database migration and cascade tests. Satisfies **AC-1**.
2. **Shared Zod contracts and error code**: Add `FAVORITES_LIMIT_REACHED` in `packages/contracts/src/errors.ts` and create `packages/contracts/src/favorites.ts` (exported via `packages/contracts/package.json`) with `favoriteIdsResponseSchema`, `favoritePageItemSchema` (extending `pageSummarySchema` verbatim with `favoritedAt`), `favoriteTemplateItemSchema` (extending `templateCatalogSummarySchema` with `categoryName` and `favoritedAt`), mutation response schemas, and canonical base64url cursor/size query schemas. Satisfies **AC-2**, **AC-4**, **AC-5**.
3. **API `FavoritesModule`, rate limit policy, middleware, and OpenAPI**: Add `favoritesWrites` (60 per 60s) to `RateLimitService`, add `/api/v1/favorites` to `requestContextMiddleware` for `Cache-Control: no-store` on all responses including errors, implement `FavoritesRepository` port, `PrismaFavoritesRepository` (with `"user"` `FOR UPDATE` transactional check then insert cap logic, shared three way active template predicate, and keyset cursor queries), `FavoritesService` (plain framework free application service), and `FavoritesController` (`/api/v1/favorites/*` with `BetterAuthSessionGuard`, required `RateLimitService`, `422`/`404`/`409`/`429`/`503` mapping with `Retry-After`, and OpenAPI decorators with `wireSchemas`), register `FavoritesModule` in `AppModule` and `openapi-document.ts`, update `openapi.e2e-spec.ts`, and add API unit and composition/e2e tests. Satisfies **AC-1**, **AC-2**, **AC-3**, **AC-4**, **AC-5**, **AC-6**.
4. **Web favorites transport, `creatorId` scoped query keys, return path, and optimistic hook**: Add `/dashboard/favorites` to `parseSafeReturnPath` in `apps/web/src/lib/return-path.ts`, build `apps/web/src/features/favorites/` browser API functions, `creatorId` scoped TanStack Query key factory (cleared on sign out), `useFavoriteIds` (`enabled: Boolean(session.data?.user?.id)`), and `useToggleFavorite` (`cancelQueries`, `isMutating <= 1` invalidation guard, dual cache rollback of `ids` and `InfiniteData`, and accessible error callback), wire `DeletePageControl` to invalidate favorites, and add web unit tests. Satisfies **AC-6**, **AC-7**, **AC-9**.
5. **`/dashboard/favorites` route and sidebar activation**: Update `dashboard-sidebar.tsx` to link `Favorites` to `/dashboard/favorites` (removing `Coming soon` and verifying `1440x768` sidebar height stays non overflowing), build `/dashboard/favorites` reusing `DashboardShell`'s signed out prompt, `?tab=pages|templates` URL synced accessible tabs, live count badges (no leading zeros for 1 to 9), paginated `PageSummaryCard` (`Favorited <relative time>`, `?section=analytics` for published else `content`) and `CatalogTemplateCard` (`categoryName`, Preview dialog, `CreateDraftButton`) grids, empty states, emptied page `fetchNextPage()`, surface error banner with retry or cap link, and immediate removal with `activeElement` guarded focus transfer and live announcements. Satisfies **AC-7**, **AC-9**.
6. **Star toggle buttons across workspace surfaces**: Create standalone `FavoriteToggleButton` with its own `favorite-toggle-button.module.css` (no barrel re exports, 44 by 44 px target, `aria-pressed`, `session.isPending` busy state, reduced motion safe), refactor `PageSummaryCard` to a non nested stretched link container with optional `favoriteControl` slot (enabled on `My Pages` and `Favorites`, omitted on `ResponsePagePicker`), mount `FavoriteToggleButton` inline in `CatalogTemplateCard`'s title row (routing signed out clicks via `createSignInPath(pathname + search)` with no auto starring), and mount it in `.editorTopline` on `SecretLetterDraftEditor` and `ChooseYourHeartWorkspace`. Satisfies **AC-8**, **AC-9**.
7. **Browser fixtures, verification, and OpenAPI check**: Add deterministic favorites endpoints to `apps/web/scripts/browser-catalog-fixture.ts`, add explicit `**/api/v1/favorites/ids` mocks to authenticated E2E helpers (`owner-editor.ts`, `ui-performance-surfaces.ts`, `page-list-transport.spec.ts`, `authenticated-draft-loop.spec.ts`), update `workspace-navigation.spec.ts` (sidebar `Coming soon` count drops from 1 to 0 while keeping `1440x768` overflow check), add dedicated Playwright tests covering desktop, mobile, Axe WCAG AA, focus transfer, rollback, and run `pnpm check:commit`, `pnpm test`, API e2e, `openapi:generate`, and `ui-performance.spec.ts`. Satisfies **AC-10**.

## Consequences

**Positive**:
- Removes the final `Coming soon` placeholder from the creator workspace sidebar and completes the `Organize` navigation group.
- Keeps public catalog endpoints 100 percent unpersonalized and cache safe while sharing one lightweight TanStack Query cache for star state across every authenticated screen.
- Protects page editing from accidental version conflicts or timestamp churn and inherits automatic cascade cleanup on page and creator deletion.

**Negative / tradeoffs**:
- Signed in users browsing `/templates` or `My Pages` issue one extra authenticated `GET /api/v1/favorites/ids` request (mitigated by TanStack Query caching and the strict 300 UUID upper bound).
- Introduces one forward PostgreSQL migration creating two new tables and four new indexes that must run before deploying the updated API.
- Maintaining two separate favorite tables adds minor parallel code paths in the repository and service compared to a single polymorphic table, in exchange for relational foreign key integrity.

**Neutral**:
- Existing `PageSummary` and `OwnerPageProjection` response schemas remain unchanged, avoiding churn across unrelated page tests and fixtures.
- Existing `workspace-navigation.spec.ts` assertions expecting 1 `Coming soon` badge in the sidebar will update to 0 once `Favorites` becomes an active link.

## Follow-up

- [x] Enroll Workspace Favorites as the next feature row in `docs/scope/scope.md` linking to `docs/specs/0030-workspace-favorites.md` once this spec is confirmed.
- [ ] Run `pnpm --filter @letterly/database exec prisma migrate deploy` on staging during release after the PR merges.
