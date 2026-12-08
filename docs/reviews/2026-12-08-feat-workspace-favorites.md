# Review, feat/workspace-favorites, 2026-12-08

**Reviewed by**: Fresh isolated read-only reviewer subagent on pro tier (`a0e60ce4-85ae-453b-ac3b-bb6c709fee5c`; same-provider session tier, fresh context without author history)
**Scope**: 67 files, feat/workspace-favorites vs feat/staging-templates-oauth-infra (`32aa57c`)
**Verdict**: Approved after resolutions (initial `Changes requested` — all 3 majors, 5 minors, and 5 nits resolved and re-verified)

## Summary
This change introduces Workspace Favorites across PostgreSQL/Prisma, shared Zod contracts, a dedicated NestJS `FavoritesModule`, creator-scoped TanStack Query caches, `/dashboard/favorites`, and star toggle buttons across workspace cards and editor headers. Overall architecture, concurrency locking (`"user" FOR UPDATE`), ownership isolation, `no-store` caching boundaries, and multi-card optimistic race handling are solid and carefully structured. Before merge, three Major issues should be addressed: error popovers inside `CatalogTemplateCard` get clipped by `overflow: hidden` on `/templates` and `/templates/[categoryKey]`, `FavoritesWorkspace` silently renders `0` counts and unstarred buttons if `/api/v1/favorites/ids` fails while list tabs load, and several new error-handling/branching paths lack automated test coverage.

## Major

### 🟠 Template favorite error popover clipped inside `overflow: hidden` card, `apps/web/src/features/catalog/components/catalog-template-card.module.css:6`
**Problem**: On `/templates` and `/templates/[categoryKey]`, `CatalogTemplateCard` (`apps/web/src/features/catalog/components/catalog-template-card.tsx:71-78`) mounts `<FavoriteToggleButton>` without an `onError` prop. When a favorite toggle fails (e.g., `409 FAVORITES_LIMIT_REACHED`, `429 RATE_LIMITED`, or `500`), `FavoriteToggleButton` (`apps/web/src/features/favorites/components/favorite-toggle-button.tsx:148-184`) renders an inline `role="alert"` popover (`absolute right-0 top-full z-20 mt-1 w-64`) inside `.titleRow`. However, `.card` in `catalog-template-card.module.css:6` sets `overflow: hidden`. Because `.card` only has ~90–110px of vertical height below `.titleRow` (a short `<p>` and `.actions`), the `localError` popover (error text plus wrapped 44px `min-h-target` action buttons) extends past the bottom edge of `.card` and is clipped; additionally, in `/templates`'s 2-column grid between `32rem` and `36rem` (`apps/web/src/app/templates/page.module.css:351`), card widths (~224–255px) are narrower than `w-64` (256px), clipping the left edge of the popover.
**Why it matters**: Any creator hitting the 100-template limit, rate limit, or transient API error while bookmarking on `/templates` or `/templates/[categoryKey]` gets a cut-off alert where recovery actions (`Manage favorites`, `Try again`, `Dismiss`) can be clipped and unclickable, and deviates from AC-9's surface error banner behavior.
**Suggested fix**: Route catalog card favorite errors to an accessible surface `FavoriteErrorBanner` (matching `My Pages`, `Favorites`, and the editors) or avoid clipping the error UI inside `overflow: hidden` on `.card` (for example by confining `overflow: hidden` / border radius to `.artwork` and rendering error feedback outside clipped card bounds).

### 🟠 `FavoritesWorkspace` masks `/api/v1/favorites/ids` failures as `0` count and unstarred state, `apps/web/src/features/favorites/components/favorites-workspace.tsx:68`
**Problem**: `FavoritesWorkspace` reads `pageIds` and `templateIds` from `useFavoriteIds()` (`apps/web/src/features/favorites/hooks/use-favorites.ts:214-223`), which defaults both arrays to `[]` when `query.data` is undefined (`isPending` or `isError`), without checking `useFavoriteIds().query.isError` or `isPending`. If `GET /api/v1/favorites/ids` fails while `GET /api/v1/favorites/pages` (or `/templates`) succeeds, the tab count badge at `favorites-workspace.tsx:288-309` shows `0` alongside rendered favorite cards, and `FavoriteToggleButton` (`apps/web/src/features/favorites/components/favorite-toggle-button.tsx:66-69`) evaluates `isFavorited` as `false` (`aria-pressed="false"`), causing clicks to send `PUT` (re-star) instead of `DELETE` (unstar).
**Why it matters**: A transient or partial failure on `/api/v1/favorites/ids` leaves `/dashboard/favorites` displaying contradictory counts (`0` with populated items) and prevents users from unstarring items shown in their Favorites list.
**Suggested fix**: Surface `idsQuery.isError` in `FavoritesWorkspace` with a retryable error state (or `FavoriteErrorBanner`) instead of silently treating a failed `/ids` query as an empty set, and avoid rendering `aria-pressed="false"` / `0` badges from unhydrated `/ids` state on `/dashboard/favorites`.

### 🟠 Missing automated coverage for catalog error popover, `Templates` tab unstar/list-error/load-more flows, and real-DB SQL queries, `apps/web/e2e/workspace-favorites.spec.ts:1`
**Problem**: Under `TEST_SIGNAL = configured`, several branching and error-handling paths introduced by this change are untested:
1. Failed template star toggles on `/templates` and `/templates/[categoryKey]` (`FavoriteToggleButton` `localError` branch) are never exercised in `workspace-favorites.spec.ts` (all error assertions run on `/dashboard/pages` or `/dashboard/favorites`), allowing the `CatalogTemplateCard` clipping bug to pass unnoticed.
2. `FavoritesWorkspace` behavior for unstarring cards inside `/dashboard/favorites?tab=templates` (immediate removal, focus transfer, emptied-page `fetchNextPage()`, and `500` rollback), manual `Load more pages` / `Load more templates` pagination clicks, and `GET /api/v1/favorites/pages|templates|ids` error + `Try again` recovery panels (`favorites-workspace.tsx:343-355, 421-435`) have no browser or component test coverage.
3. `PrismaFavoritesRepository`'s raw SQL (`listFavoriteTemplates`, `getFavoriteIds`, `favoriteTemplate`, including `to_char` / `AT TIME ZONE 'UTC'` cursor math and `ON DELETE CASCADE`) is tested only with mocked `$queryRawUnsafe` in `apps/api/src/modules/favorites/infrastructure/prisma-favorites.repository.spec.ts:1` rather than an opt-in `RUN_REAL_DB_TESTS=1` database suite.
**Why it matters**: Error recovery regressions on `/templates` and `/dashboard/favorites` and subtle PostgreSQL SQL/cursor edge cases will not be caught by automated test suites before merge.
**Suggested fix**: Extend `apps/web/e2e/workspace-favorites.spec.ts` to cover `/templates` favorite failure recovery (`409` and `500` on desktop and mobile), `/dashboard/favorites?tab=templates` unstar/focus-transfer/rollback, list-load `Try again` recovery, and `Load more` pagination; add a real-database integration test under `RUN_REAL_DB_TESTS=1` for `PrismaFavoritesRepository` SQL queries, `"user"` `FOR UPDATE` serialization, and cascades.

## Minor

### 🟡 Duplicate unreachable favorites handler block in browser fixture server, `apps/web/scripts/browser-catalog-fixture.ts:387`
**Problem**: Lines `387-457` are a verbatim copy-paste duplicate of lines `316-386` (all five `/api/v1/favorites/*` route branches). Because lines `316-386` return early for every matching route, lines `387-457` are completely unreachable.
**Why it matters**: Dead duplicated fixture handlers create a maintenance trap if one block is updated later while the other continues shadowing or lagging behind.
**Suggested fix**: Remove the duplicate lines `387-457` in `apps/web/scripts/browser-catalog-fixture.ts`.

### 🟡 Case-sensitive `/api/v1/favorites` check misses `no-store` on mixed-case requests rejected before controller execution, `apps/api/src/infrastructure/http/request-context.ts:23`
**Problem**: `isHealthRequest` (`request-context.ts:15-17`) normalizes `request.path.toLowerCase()`, whereas `isFavoritesRequest` (`request-context.ts:23-28`) compares `request.path` without `.toLowerCase()`. Because Express routing is case-insensitive by default, a request such as `/API/v1/favorites/ids` rejected by `BetterAuthSessionGuard` (401/403) bypasses the controller `@Header('Cache-Control', 'no-store')` decorator and fails `isFavoritesRequest` in both `requestContextMiddleware` and `ApiExceptionFilter`.
**Why it matters**: Mixed-case error responses on private favorites endpoints would omit `Cache-Control: no-store`, violating AC-2.
**Suggested fix**: Lowercase `request.path` inside `isFavoritesRequest` (matching `isHealthRequest`) and add a mixed-case case to `apps/api/src/infrastructure/http/request-context.spec.ts`.

### 🟡 Spec AC-8 and build plan still mandate `favorite-toggle-button.module.css` after switching to Tailwind utility classes, `docs/specs/0030-workspace-favorites/index.md:28`
**Problem**: `docs/specs/0030-workspace-favorites/index.md` (`AC-8` at line 28, Key invariants at line 105, and Build plan step 6 at line 134) requires isolating button styles in `favorite-toggle-button.module.css`, while `apps/web/src/features/favorites/components/favorite-toggle-button.tsx:16-28` uses inline Tailwind semantic classes instead (intentionally avoiding Turbopack cross-route CSS module merging regressions in `ui-performance.spec.ts`).
**Why it matters**: Leaving the spec out of sync with the implemented CSS isolation strategy violates project spec-adherence conventions and risks future contributors re-introducing a CSS module that regresses CSS budgets.
**Suggested fix**: Update `docs/specs/0030-workspace-favorites/index.md` (AC-8, Key invariants, and Build plan step 6) to document the accepted Tailwind semantic utility approach and its `ui-performance.spec.ts` rationale.

### 🟡 Brief empty-state flash while auto-fetching replacement page after unstarring last loaded card, `apps/web/src/features/favorites/components/favorites-workspace.tsx:356`
**Problem**: When the last loaded item on `/dashboard/favorites` is unstarred while `hasNextPage` is true, `pageItems.length` drops to `0` immediately and `useEffect` (`favorites-workspace.tsx:114-133` and `135-154`) calls `fetchNextPage()`. Because `pagesQuery.isPending` (and `templatesQuery.isPending`) is `false` once page 1 has resolved, lines `356` and `436` render `"No favorite pages yet."` / `"No favorite templates yet."` until the next page request finishes.
**Why it matters**: Produces an abrupt empty-state flash and layout shift when clearing the final item on a paginated favorites view.
**Suggested fix**: Treat `items.length === 0 && (query.hasNextPage || query.isFetchingNextPage)` as loading (`<LoadingState variant="section" ... />`) rather than rendering the empty state.

### 🟡 `FavoritesController.listTemplates` OpenAPI decorator omits `404` error response reachable from `FavoritesService.listTemplates`, `apps/api/src/modules/favorites/presentation/favorites.controller.ts:139`
**Problem**: `FavoritesService.listTemplates` (`apps/api/src/modules/favorites/application/favorites.service.ts:75-77`) throws `FavoriteTemplateUnavailableError` when `resolveTemplate` fails, which `mapFavoritesError` (`favorites.controller.ts:302-308`) maps to `404 TEMPLATE_UNAVAILABLE`, yet `@ApiZodErrorResponses(401, 403, 422, 500)` on `GET /api/v1/favorites/templates` omits `404`.
**Why it matters**: Minor OpenAPI contract drift if a non-Prisma repository or future query change triggers `FavoriteTemplateUnavailableError`.
**Suggested fix**: Include `404` in `@ApiZodErrorResponses` on `listTemplates` (or document/remove the unreachable throw if `PrismaFavoritesRepository`'s SQL join guarantees registry presence).

## Nits
- ⚪ `apps/web/src/features/pages/dashboard/draft-dashboard.tsx:164`: `FavoriteErrorBanner` lacks `margin-inline: var(--spacing-5)` to align horizontally with `.filterBar` and `.pageGrid` (unlike `favorites-workspace.tsx:315`).
- ⚪ `apps/web/src/features/favorites/components/favorite-toggle-button.tsx:23`: `hover:border-wine hover:bg-surface-muted hover:text-wine` still activates on disabled buttons during `session.isPending`; prefixing with `enabled:hover:` keeps disabled buttons visually inert.
- ⚪ `apps/web/src/features/favorites/components/favorites-workspace.tsx:114`: Passing the entire `pagesQuery` / `templatesQuery` object in the auto-fetch `useEffect` dependency arrays re-evaluates the effect on every render instead of depending only on `fetchNextPage` and the boolean/length flags.
- ⚪ `apps/web/src/features/favorites/components/favorites-workspace.tsx:327`: `pagesPanelHeadingRef` and `templatesPanelHeadingRef` use `sr-only` without `focus:not-sr-only`, so when the final card is unstarred via keyboard and focus transfers to the heading, sighted keyboard users see no focus ring.
- ⚪ `apps/web/e2e/workspace-favorites.spec.ts:788`: Querying `page.locator('[role="status"]').last()` is fragile if another status region mounts later; targeting a dedicated attribute on the favorites live region would be more resilient.

## Strengths
- **Atomic cap enforcement and relational integrity** (`packages/database/prisma/schema.prisma:939-963`, `apps/api/src/modules/favorites/infrastructure/prisma-favorites.repository.ts:272-432`): Dedicated foreign-key-enforced join tables avoid touching `Page.updatedAt` or `Page.contentVersion`, preserve cascade deletes, acquire `"user" FOR UPDATE` ahead of checks (matching `lockPageBarrier`), and check existing membership before counting so re-starring at the 200/100 cap succeeds cleanly (`200`) without `23505` transaction aborts.
- **Clean inward layer boundaries and security posture** (`apps/api/eslint.config.mjs:69-90`, `apps/api/src/modules/favorites/`): `FavoritesService` and domain types stay framework-free under ESLint enforcement, `FavoritesController` enforces required `RateLimitService` (`60/min`) before database transactions, `DELETE` routes always return `204` to prevent cross-creator enumeration, and `/api/v1/catalog` remains completely unpersonalized.
- **Resilient multi-mutation optimistic cache and accessible card structure** (`apps/web/src/features/favorites/hooks/use-favorites.ts:244-382`, `apps/web/src/features/pages/dashboard/page-summary-card.tsx:89-148`): `creatorId`-scoped keys, `isMutating <= 1` invalidation guarding across concurrent adjacent toggles, dual cache (`ids` + `InfiniteData`) rollback, `DeletePageControl` cache invalidation, and non-nested `<Link>` + sibling star button markup in `PageSummaryCard` are cleanly implemented.

## Test coverage
Contract schemas, migration/schema invariants, cursor encoding, `FavoritesService`, `FavoritesController` e2e routes (with mocked repository/guard), OpenAPI operation enumeration, pure optimistic/tab/relative-date web helpers, and core Playwright flows (`My Pages`, `SecretLetterDraftEditor`, `ChooseYourHeartWorkspace`, `/templates/confession` badge clearance, `ResponsePagePicker`, `409`/`429`/`500` page/favorites-banner rollbacks, concurrent toggles, `DeletePageControl`, `1440x768` sidebar height, and Axe WCAG AA) are well covered. However, error recovery on `/templates` (`CatalogTemplateCard` `localError`), `Templates` tab unstar/focus-transfer/auto-fetch, `FavoritesWorkspace` list/ids load error recovery and `Load more` pagination, and real PostgreSQL execution of `PrismaFavoritesRepository` raw SQL remain uncovered.

## Resolutions and re-verification

### Majors resolved
1. **Unclipped catalog favorite error banner**: Added `FavoriteSurfaceErrorProvider` (`apps/web/src/features/favorites/components/favorite-surface-error-provider.tsx`) wired around the template grids on `/templates` and `/templates/[categoryKey]`, routed `FavoriteToggleButton` errors through the context when `onError` is omitted, and confined `overflow: hidden` + top corner radius to `.artwork` in `catalog-template-card.module.css`.
2. **`/api/v1/favorites/ids` error and hydration handling**: Updated `FavoritesWorkspace` to surface `idsQuery.isError` with a retryable `FavoriteErrorBanner`, omit unhydrated tab count pills while `!idsQuery.data`, pass `fallbackFavorited` on Favorites list cards so unstarring always sends `DELETE`, and guarded `useToggleFavorite` `onMutate` so unstarring while `/ids` failed never replaces `isError` with an empty `{ pageIds: [], templateIds: [] }` cache entry.
3. **Expanded automated coverage**: Extended `apps/web/e2e/workspace-favorites.spec.ts` (now 16 passing desktop + mobile tests) to cover unclipped `/templates` and `/templates/confession` `409`/`500` error recovery, `/dashboard/favorites?tab=templates` unstar/focus-transfer/rollback, `Load more pages`/`Load more templates` pagination, list-load `Try again` recovery, and `/ids` failure recovery; added opt-in real PostgreSQL integration coverage in `apps/api/test/favorites.database.e2e-spec.ts` (`RUN_REAL_DB_TESTS=1`).

### Minors and nits resolved
- Removed duplicate unreachable favorites route block (`387-457`) from `apps/web/scripts/browser-catalog-fixture.ts`.
- Normalized `request.path.toLowerCase()` inside `isFavoritesRequest` in `apps/api/src/infrastructure/http/request-context.ts` and added mixed-case cases to `request-context.spec.ts`.
- Synced `docs/specs/0030-workspace-favorites/index.md` (`AC-8`, Key invariants, Build plan step 6) with the Tailwind semantic utility approach and dynamic tab panel loading.
- Treated emptied paginated tabs (`items.length === 0 && (hasNextPage || isFetchingNextPage)`) as loading in `FavoritesWorkspace` to eliminate the brief empty-state flash.
- Added `404` to `@ApiZodErrorResponses` on `GET /api/v1/favorites/templates` in `favorites.controller.ts` and re-verified `openapi.e2e-spec.ts` + `openapi:generate`.
- Aligned `FavoriteErrorBanner` horizontally in `draft-dashboard.tsx`, prefixed hover states with `enabled:hover:` in `favorite-toggle-button.tsx`, narrowed `useEffect` dependencies in `favorites-workspace.tsx`, added `focus:not-sr-only` focus rings to tabpanel headings, and added `data-favorite-live-region="true"` for resilient Playwright assertions.

### Verification after fixes
- `pnpm check:commit` (ESLint `--max-warnings 0` 7/7, Prettier 100%, TypeScript 7/7): **passed**
- `pnpm test` across all 5 workspaces (`api` 93 suites / 768 tests, `web` 139 tests, `@letterly/database` 16 tests, `@letterly/templates`, `@repo/ui` 39 tests): **passed**
- `pnpm --filter api test:e2e -- favorites.e2e-spec.ts favorites.database.e2e-spec.ts openapi.e2e-spec.ts` + `pnpm --filter api openapi:generate`: **passed** (13 passed; `favorites.database.e2e-spec.ts` skips unless `RUN_REAL_DB_TESTS=1`)
- Playwright production browser fixture suites:
  - `e2e/ui-performance.spec.ts`: **36 passed, 0 failed** (all CSS budgets green)
  - `e2e/workspace-favorites.spec.ts`: **16 passed, 0 failed** (desktop + mobile)
