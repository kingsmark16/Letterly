# 0029. Golden Tribute template

**Date**: 2026-12-06
**Status**: Accepted

## Summary

Golden Tribute (`appreciation.golden-tribute` version 1) is the first template in the active Appreciation (`appreciation`) category, completing activation of every planned catalog category in `categoryDefinitions`. It lets an authenticated creator write a personal appreciation tribute, attach up to 10 photo memories with captions, attach one optional music track or YouTube song, and optionally protect the published page with a password and QR code, without questions or visitor replies. Visitors are greeted on a sunlit archival cream and warm parchment stage by a clothbound espresso-bronze dedication folio clasped with an engraved antique-brass bookmark tab. Unclasping the bookmark by click, tap, or keyboard smoothly opens the folio cover to unfold an ivory bookplate letter, three interactive Pillars of Appreciation cards, the photo memory gallery, and manual gilded-amber vinyl music controls.

## Requirements

**User stories**:

1. As a visitor or creator browsing the landing gallery, templates catalog, Workspace Home, or workspace sidebar, I want the Appreciation category and Golden Tribute template to be active with a dedicated category thumbnail so that I can discover, preview, and start a Golden Tribute draft.
2. As an authenticated creator, I want to edit a Golden Tribute draft with a title, recipient name, main appreciation message, sender sign off, up to 10 photo memories, optional music, and optional password protection, without seeing question tabs, response inbox links, or response metrics.
3. As a visitor opening a published Golden Tribute link, I want to unclasp the engraved brass bookmark by click, tap, or keyboard to open the clothbound dedication folio and read the full tribute.
4. As a visitor reading the unfolded tribute, I want to read the paginated appreciation letter on crisp warm ivory stationery, highlight Pillars of Appreciation cards, stamp a golden bookmark keepsake mark, browse any attached photo memories, and play attached music manually.
5. As a visitor using a keyboard, screen reader, narrow screen, reduced motion preference, or a browser without JavaScript, I want the entire Golden Tribute experience to remain readable, operable, and accessible at WCAG AA contrast.

**Acceptance criteria**:

1. **AC-1**: The `appreciation` category in `@letterly/templates` is `ACTIVE`, the sidebar (replacing the `Coming soon` badge with `/templates/appreciation`), `/templates` filter rail, Workspace Home, and catalog expose `appreciation` as available with its own category thumbnail asset, and `appreciation.golden-tribute` version 1 (`renderer.key: "golden-tribute"`) is registered in `templateDefinitions` as `ACTIVE` with capabilities `["images", "audio", "passwordProtection"]` and `audioCapability: "optional"`.
2. **AC-2**: `appreciation.golden-tribute` version 1 uses the shared letter content schema (`title` optional up to 60 graphemes, `recipientName` required up to 120 graphemes, `mainMessage` required up to 20,000 graphemes, `creatorName` optional up to 120 graphemes) and letter settings schema, requires `recipientName` and `mainMessage` for publishing, and passes the exhaustive `@letterly/templates` contract suite.
3. **AC-3**: API draft creation, draft persistence, owner projection, publish policy, publication adapter, and both public projection adapters register `appreciation.golden-tribute` version 1. Both persistence and transport public projections explicitly force `response: { enabled: false }` and return `template.key: "golden-tribute"` and `template.registryKey: "appreciation.golden-tribute"`.
4. **AC-4**: Because `appreciation.golden-tribute` omits `questions` and `visitorMessage` from its capabilities, question mutations and public visitor submissions against a Golden Tribute page are rejected by existing capability guards.
5. **AC-5**: The creator editor for `appreciation.golden-tribute` provides Words, Photos, and Music tabs plus live preview, review and share, overview analytics when published (without Responses, Unread, or Recent responses/inbox links), and settings (without reply copy), while omitting the Questions tab and excluding the page from `/dashboard/responses`.
6. **AC-6**: The public and preview `Golden Tribute` renderer uses a cohesive light Gilded Amber & Warm Parchment palette (sunlit cream-parchment stage, deep espresso-bronze clothbound folio, engraved antique-brass bookmark clasp, crisp ivory bookplate paper, rich espresso ink, `tone="amber"` vinyl audio player with visible 44×44px mute control and zero crimson/pink leaks, and `tone="amber"` public report footer and safety dialog). Before opening, the visitor can unclasp the folio via click, tap, or keyboard (`Enter` or `Space`) on a stationary button with at least a 44 by 44 pixel hit target and visible focus ring.
7. **AC-7**: Unclasping the bookmark smoothly opens the folio cover and reveals the tribute layout (without applying `visibility: hidden` during focus transfer), moving keyboard focus to the revealed heading (`<h1>` on public pages, `<h2>` inside preview regions to avoid duplicate `<h1>` or nested `<main>`). The unfolded view includes paginated letter reading (rendering full text before hydration / without JavaScript), the accessible photo memory gallery when images are attached, the amber-toned manual vinyl audio player when audio or a YouTube link is attached, and a replay button (`Close folio cover`).
8. **AC-8**: When `prefers-reduced-motion: reduce` is active, `skipOpening` is set, or JavaScript is disabled, the appreciation letter and any attached memories remain immediately readable without blocking motion, while keeping a replay or open control accessible when interactive. Preview containers never trap sections at `opacity: 0`, and initial in-viewport sections do not flash after opening.
9. **AC-9**: Web catalog registration, thumbnail rendering, lazy preview modal dialog, full page `/preview/golden-tribute` route, and `/editor-preview/golden-tribute` live preview frame resolve `appreciation.golden-tribute` version 1 without falling back to any other template.
10. **AC-10**: Unit tests, API projection tests (including response suppression assertions), and Playwright browser checks verify Appreciation category discovery, Golden Tribute preview (including post-open Axe compliance with single `<main>` and `<h1>`), draft and published editor tabs/analytics/settings/live-preview, bookmark-clasp folio opening and replay ritual, gratitude pillar and golden bookmark toggles, photo gallery + fallback, pagination, expanded amber audio player + mute button + Axe compliance, opened amber report dialog + Axe compliance, bundle isolation, and mobile and desktop layout stability without horizontal overflow.

## Decision

**Chosen option**: Register `appreciation.golden-tribute` version 1 as an independent letter family template sharing the proven `Page.content` and `Page.settings` persistence envelope, media pipeline, and password protection rules while owning its own registry identity, API adapters, Gilded Amber & Warm Parchment visual system, and tactile clothbound folio & brass bookmark opening ritual.

No database schema migrations are required because `Page.content`, `Page.settings`, `PageImage`, `PageAudio`, and `PageAudioLink` already persist letter content, up to 10 images, and optional audio for any registered template version. Running `pnpm --filter @letterly/database seed` provisions the active `appreciation` category and `appreciation.golden-tribute` template idempotently.

**Implementation skills**: `ui-ux-pro-max` (`.agents/skills/ui-ux-pro-max/`) · `vercel-react-best-practices` (`.agents/skills/vercel-react-best-practices/`) · `nestjs-best-practices` (`.agents/skills/nestjs-best-practices/`) · `web-design-guidelines` (`.agents/skills/web-design-guidelines/`)

## Feature design

**Registry and contract sketch**:

- `packages/templates/src/category-definitions.ts`: set `appreciation` status to `"ACTIVE"`.
- `packages/templates/src/golden-tribute.ts`: export `goldenTributeTemplate` with `registryKey: "appreciation.golden-tribute"`, `version: 1`, `capabilities: ["images", "audio", "passwordProtection"]`, `audioCapability: "optional"`, `defaultSettings.theme: "warm-amber"`, `contentSchema: secretLetterContentSchema`, `settingsSchema: secretLetterSettingsSchema`, `publishRequirements: { requiredContentFields: ["recipientName", "mainMessage"] }`, `questionRules: { required: false }`, and `renderer: { key: "golden-tribute" }`.
- `packages/contracts/src/pages.ts`: extend `publicSecretLetterProjectionSchema` `template.key` enum to include `"golden-tribute"`.

**API surface**:

| Endpoint                                                    | Method   | Behavior for Golden Tribute                                                                                                                                                             |
| ----------------------------------------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/api/v1/categories`                                        | GET      | Includes active `appreciation` category in display order                                                                                                                                |
| `/api/v1/catalog/overview` and `/api/v1/catalog/templates`  | GET      | Includes `Golden Tribute` under `appreciation` with capabilities `["images", "audio", "passwordProtection"]`                                                                            |
| `/api/v1/pages`                                             | POST     | Creates an `appreciation.golden-tribute` draft using `goldenTributeDraftPolicy` and `goldenTributeDraftPersistenceAdapter`                                                              |
| `/api/v1/pages/:pageId`                                     | GET, PUT | Reads and saves letter content, images, audio, and settings for `appreciation.golden-tribute`                                                                                           |
| `/api/v1/pages/:pageId/publish`                             | POST     | Validates non empty `recipientName` and `mainMessage` plus shared audio readiness before publishing                                                                                     |
| `/api/v1/public/pages/:slug`                                | GET      | Returns safe public letter projection with `template.key: "golden-tribute"`, `template.registryKey: "appreciation.golden-tribute"`, attached media, and `response: { enabled: false }` |

**Key invariants**:

- `appreciation.golden-tribute` version 1 is immutable and resolved by exact `(registryKey, version)` across every API and web registry.
- Both persistence and application public projections force `response: { enabled: false }`.
- All user text renders as plain text; all SVG `<defs>` IDs use React `useId()`; all UI counts avoid leading zeros (`PILLAR 1`..`3`, `FRAME 1`.., `Page 1 of N`).
- Cohesive Gilded Amber & Warm Parchment palette across folio cover, bookplate hero, letter paper, audio player (`tone="amber"`), and public report footer and safety dialog (`tone="amber"`), passing WCAG AA contrast and Axe scans across unopened, unfolded, locked, preview, report dialog, and expanded audio states.

## Build plan

1. **Slice 1: Template registry and shared contracts**. Add `packages/templates/src/golden-tribute.ts`, export it from `@letterly/templates`, activate `appreciation` and register `Golden Tribute` in `packages/templates/src/catalog.ts`, update `publicSecretLetterProjectionSchema` in `packages/contracts/src/pages.ts`, and extend contract, catalog, scaffold, and database seed tests. Covers **AC-1** and **AC-2**.
2. **Slice 2: API policies and projection adapters**. Register `appreciation.golden-tribute` version 1 in all 7 API registries with explicit `response: { enabled: false }` enforcement and unit coverage across both public projection spec suites. Covers **AC-3** and **AC-4**.
3. **Slice 3: Golden Tribute renderer, bookmark-clasp opening hook, amber tones, category thumbnail, preview, thumbnail, and web registrations**. Create `apps/web/src/templates/golden-tribute/`, wire the generated Appreciation category thumbnail in `apps/web/src/lib/category-thumbnails.ts` and `workspace-home.tsx`, add `tone="amber"` to `PublicReportForm` and `SecretLetterAudioPlayer`, add `apps/web/src/app/editor-preview/golden-tribute/page.tsx`, and register web metadata/preview/editor/public boundaries. Covers **AC-5** through **AC-9**.
4. **Slice 4: Verification, independent review, documentation, and sync**. Update browser fixtures and Playwright suites (including Axe checks across cover, unfolded, opened amber report dialog, locked, opened preview, and expanded amber audio player + mute button plus published Analytics/Settings capability suppression and bundle isolation), run `pnpm check:commit`, `pnpm test`, Playwright suites, independent review, `CHANGELOG.md`, and `AGENTS.md` sync. Covers **AC-10**.
