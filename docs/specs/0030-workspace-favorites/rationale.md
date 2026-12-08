# 0030. Workspace Favorites for Pages and Templates, rationale

## Context

The workspace sidebar currently displays `Favorites` under the `Organize` group as an unavailable placeholder marked `Coming soon`, right below `Responses`. Every catalog category is now active, leaving Favorites as the last placeholder in the creator workspace navigation.

Creators accumulate drafts, published keepsakes, and archived pages alongside a growing catalog of templates across six occasion categories. Without a bookmarking surface, returning to a frequently edited page or a preferred template requires scanning `My Pages` or re browsing `/templates`.

Several architectural constraints from the existing platform shape how Favorites must work. Public catalog endpoints under `/api/v1/catalog` must remain unpersonalized and safe for caching, while creator sessions, drafts, and dashboard data must stay private (`Cache-Control: no-store`) and never be persisted in `localStorage`. Starring a page must also stay independent of page editing state so bookmarking never bumps `Page.updatedAt` or triggers optimistic locking conflicts (`STALE_VERSION`) in open editors. Finally, the workspace must preserve strict ownership isolation, bounded SQL queries, WCAG AA keyboard and screen reader accessibility, and existing shared CSS performance budgets.

## Options considered

### Option 1: Dedicated relational tables and `FavoritesModule` with shared `/api/v1/favorites/ids`

Store page and template favorites in two dedicated relational tables (`CreatorFavoritePage` and `CreatorFavoriteTemplate`), expose them through a dedicated NestJS `FavoritesModule` under `/api/v1/favorites` using idempotent `PUT` and `DELETE` endpoints, and hydrate star state across `/templates`, `My Pages`, and editors from one authenticated `GET /api/v1/favorites/ids` query.

**Pros**:
- Full PostgreSQL foreign key integrity with automatic `onDelete: Cascade` cleanup when a page or creator account is permanently deleted.
- Zero writes to the `Page` table during bookmarking, preventing `updatedAt` drift and editor `STALE_VERSION` conflicts.
- Keeps `/api/v1/catalog` unpersonalized and cache safe, and leaves existing `PageSummary` and `OwnerPageProjection` contracts untouched.
- Separate `PUT` and `DELETE` mutations remain safe under retries, double clicks, and multiple browser tabs.

**Cons**:
- Adds two new Prisma tables, one database migration, and a new NestJS feature module.
- Signed in catalog and workspace views issue one extra lightweight `GET /api/v1/favorites/ids` request (cached in TanStack Query).

### Option 2: Nullable `favoritedAt` column on `Page` plus `CreatorFavoriteTemplate` and nested routes

Add a nullable `favoritedAt` timestamp directly on `Page`, create a separate table only for templates, add `isFavorited` onto `PageSummary` and `OwnerPageProjection`, and mount favorite routes under `/api/v1/pages/:pageId/favorite` and `/api/v1/catalog/templates/:templateId/favorite`.

**Pros**:
- Avoids a join for page favorites and eliminates the extra `GET /api/v1/favorites/ids` call on `My Pages` and the editor.
- Slightly fewer database objects than two separate join tables.

**Cons**:
- Updating `Page` risks triggering Prisma `@updatedAt` bumps and mixes bookmarking into `PagesModule` and `CatalogModule`.
- Requires updating `PageSummary` and `OwnerPageProjection` schemas and test fixtures across both apps, while still needing a separate template IDs endpoint for `/templates`.

### Option 3: Single polymorphic `Favorite` table with `POST /api/v1/favorites/toggle`

Create one `Favorite` table with `(creatorId, targetType, targetId, createdAt)` and one server side toggle endpoint.

**Pros**:
- Smallest initial table and endpoint count.

**Cons**:
- Loses native PostgreSQL foreign keys and `onDelete: Cascade`, leaving orphaned rows after page or account deletion unless manually swept.
- Non idempotent `POST` toggle can invert user intent on network retries or rapid double clicks across tabs.

## Rationale

The platform rules require strict isolation between public cacheable catalog reads and private creator data, explicit relational integrity for account and page deletion cleanup, and zero accidental edit conflicts on creator pages. Option 1 honors all three forces directly. Two dedicated tables give PostgreSQL native cascade deletes alongside Feature 24 creator deletion without ever touching `Page.updatedAt` or `Page.contentVersion`. Targeting `Template.id` rather than `TemplateVersion.id` keeps creator template bookmarks working automatically when a template upgrades to a newer version. Finally, a single `GET /api/v1/favorites/ids` query bounded to at most 200 page UUIDs and 100 template UUIDs gives TanStack Query one optimistic cache key across `/templates`, `My Pages`, editor headers, and `/dashboard/favorites` without polluting public catalog caches or churning existing page contracts.
