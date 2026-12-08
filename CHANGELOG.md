# Changelog

All notable changes to this project are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Added per creator Workspace Favorites for owned pages and active catalog templates, replacing the final unavailable Favorites placeholder in the creator sidebar with `/dashboard/favorites` (URL synced `Pages` and `Templates` tabs, live plain digit count badges, keyset cursor pagination, accessible keyboard focus transfer, and empty and error recovery states), accessible star toggles across `My Pages`, `/templates`, `/templates/[categoryKey]`, and both editor headers (`SecretLetterDraftEditor` and `ChooseYourHeartWorkspace`), relational PostgreSQL join tables (`CreatorFavoritePage` and `CreatorFavoriteTemplate`) with cascade deletes, and authenticated `no-store` `/api/v1/favorites/*` endpoints with transactional cap enforcement (200 pages and 100 templates), per creator write rate limits, OpenAPI registration, and unpersonalized `/api/v1/catalog` reads (see `docs/specs/0030-workspace-favorites/index.md`).
- Activated the Appreciation category (completing activation of all planned catalog categories) and added the Golden Tribute template (`appreciation.golden-tribute` v1) with a Gilded Amber and Warm Parchment bookplate stationery palette, interactive engraved brass bookmark clasp and clothbound folio opening ritual, ivory paginated letter stationery, photo memories, optional uploaded or YouTube music with amber vinyl styling, optional password protection, amber report footer and safety dialog with tone-matched keyboard focus outlines, capability-gated draft/analytics/settings/inbox UI, dedicated Appreciation category thumbnail and Workspace Home discovery, and full WCAG AA browser verification (see `docs/specs/0029-golden-tribute-template.md`).
- Activated the Thank You category and added the Pressed Note template (`thank-you.pressed-note` v1) with a light Sunlit Sage and Cotton Linen botanical stationery palette, interactive embossed wax-seal pocket-envelope opening ritual, cotton paginated letter stationery, photo memories, optional uploaded or YouTube music with sage vinyl styling, optional password protection, sage report footer and safety dialog, capability-gated draft/analytics/settings/inbox UI, Workspace Home discovery, and full WCAG AA browser verification (see `docs/specs/0028-pressed-note-template.md`).
- Activated the Monthsary category and added the Month by Month template (`monthsary.month-by-month` v1) with a strictly cool Frosted Eucalyptus and Deep Pine-Teal palette, interactive desk calendar page-turn opening ritual, porcelain paginated letter stationery, photo memories, optional uploaded or YouTube music with cool eucalyptus vinyl styling, optional password protection, cool eucalyptus report footer and modal, capability-gated draft/analytics/settings/inbox UI, and full WCAG AA browser verification (see `docs/specs/0027-month-by-month-template.md`).
- Activated the Anniversary category and added the Anniversary Keepsake template (`anniversary.anniversary-keepsake` v1) with a strictly cool Moonlit Silver and Deep Indigo palette, interactive silk ribbon untie opening ritual, pearl-white paginated letter stationery, photo memories, optional uploaded or YouTube music, optional password protection, capability-gated draft/analytics/settings/inbox UI, and full WCAG AA browser verification (see `docs/specs/0026-anniversary-keepsake-template.md`).
- Added the dedicated light administration operations console across `/admin/overview`, `/admin/creators`, `/admin/pages`, `/admin/moderation/reports`, `/admin/moderation/appeals`, `/admin/deletions`, and `/admin/moderation/audit`, with scoped admin styling, creator and page search, a dedicated appeal inbox, and accessible recovery states (see `docs/specs/_root/0001-admin-operations-console/index.md`).
- Added confirmed permanent page and creator deletion jobs gated behind `ADMIN_DELETION_ENABLED`, with immediate access barriers, tracked media processing and upload grant ledgers, bounded background cleanup, 730 day retained receipts and evidence, and operator recovery commands (`admin:recover-media-attempt`, `admin:recover-upload-grants`).
- Added transactional UTC daily platform analytics capture (`DailyAdminMetrics` and `AnalyticsCoverage`), the controlled `admin:activate-analytics` command, and the administrator overview with workload counts, current platform totals, lazy loaded trend charts, and exact daily tables.
- Added verified YouTube links as a Secret Letter music source, with the existing vinyl controls and a disclosure before the preloaded player contacts YouTube (see spec 0020).
- Added persisted Secret Letter media records, private upload processing, recovery states, cleanup tracking, owner recovery, and public inline image delivery.
- Added persisted branching questions, visitor submissions, answer snapshots, reports, and the related ownership and uniqueness constraints.
- Added a connected question flow builder with automatic question keys and server assigned creation order, readable branch destinations, explicit journey finish states, and visitor back navigation. Question reordering is disabled so the first question remains the base.
- Added protected owner sharing for published Secret Letters with canonical URLs, browser generated SVG QR codes, copy and download actions, and accessible fallback states (see spec 0007).

### Changed

- Published Secret Letter slugs are now immutable after first publication, including after archive and restore, so printed QR codes remain stable.

### Fixed

- Creator sign out now performs a full document navigation to `/` with shared sign out transition state so the workspace does not flash a sign in prompt or replay a cached authenticated redirect.
- Public image dependency failures now return a safe recoverable `503` response instead of an internal error that could be mistaken for a missing image.
- QR downloads remain available when the SVG preview cannot render, and production app origins reject embedded credentials.
