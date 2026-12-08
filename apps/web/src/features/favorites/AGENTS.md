# Web favorites feature

## Overview

This feature owns creator favorite transport, `creatorId` scoped TanStack Query hooks, accessible star toggle controls across cards and editor headers, surface error banners, and the two tab `/dashboard/favorites` workspace route.

## Key files

| File | Owns |
| --- | --- |
| `favorites-tab.ts` | Server safe `FavoritesTab` type and `?tab=` normalization |
| `api/query-keys.ts` | `creatorId` scoped TanStack Query keys and shared toggle mutation key |
| `api/favorites-api.ts` | Zod validated Axios readers and mutations with abort signal propagation |
| `hooks/use-favorites.ts` | `useFavoriteIds`, sign out cache cleanup, optimistic `useToggleFavorite`, and pure rollback helpers |
| `components/favorite-toggle-button.tsx` | Accessible star button styled with Tailwind semantic tokens (44 by 44 px target, `aria-pressed`, `session.isPending` busy state) |
| `components/favorite-error-banner.tsx` | Accessible surface error alert with `Try again` and optional `Manage favorites` link |
| `components/favorite-surface-error-provider.tsx` | Client context wrapper routing catalog card toggle errors to an unclipped surface banner above grids |
| `components/favorites-workspace.tsx` | URL synced `Pages` and `Templates` tabs, keyboard focus transfer, live announcements, `/ids` error handling, and empty/loading states |
| `components/favorites-pages-panel.tsx` and `components/favorites-templates-panel.tsx` | Dynamically loaded paginated card grids for `/dashboard/favorites` |
| `favorites.test.ts` | Unit coverage for return paths, query keys, API transport, contracts, relative dates, and optimistic helpers |
| `../../app/dashboard/favorites/page.tsx` | Server route entry under `DashboardShell` |

## Commands

```bash
pnpm --filter web test
pnpm --filter web exec node --import tsx scripts/run-browser-fixtures.ts e2e/workspace-favorites.spec.ts
```

## Conventions

- Never persist favorite IDs, page titles, or session state in `localStorage`. Scope all TanStack Query keys by `creatorId` and clear them when `creatorId` changes or signs out.
- Gate `useFavoriteIds` on `Boolean(creatorId)` so signed out routes (including `/templates`) make zero `/api/v1/favorites/ids` requests. Signed out star clicks route through `createSignInPath(pathname + search)` without automatic starring.
- Style `FavoriteToggleButton` and `FavoriteErrorBanner` with existing Letterly Tailwind semantic token utilities (no shared `.module.css` bridge and no barrel re exports) and keep `FavoritesPagesPanel` and `FavoritesTemplatesPanel` dynamically imported in `FavoritesWorkspace` so Turbopack never merges editor or dashboard stylesheets across routes and `ui-performance.spec.ts` CSS budgets stay green.
- Guard optimistic `useToggleFavorite` updates: cancel in flight queries in `onMutate`, skip writing to `ids` when `currentIds === undefined` so a failed `/ids` query keeps its error state, guard `onSettled` invalidation with `isMutating <= 1`, and roll back both `ids` and `InfiniteData` on failure.
- Display tab counts `1` through `9` as plain digits with no leading zeros, omit unhydrated counts while `/ids` has no data, pass `fallbackFavorited` on `/dashboard/favorites` cards so unstar always sends `DELETE`, announce removals on `[data-favorite-live-region="true"]`, and transfer focus only when `activeElement` was inside the removed card.

## Related specs

- [Workspace Favorites for Pages and Templates](../../../../../docs/specs/0030-workspace-favorites/index.md)

_Drafted by /sync from the introducing change, worth a quick human pass._
