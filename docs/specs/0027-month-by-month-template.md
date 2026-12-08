# 0027. Month by Month template

**Date**: 2026-12-05
**Status**: Accepted

## Summary

Month by Month (`monthsary.month-by-month` version 1) is the first template in the active Monthsary (`monthsary`) category. It lets an authenticated creator write a personal monthsary letter, attach up to 10 photo memories with captions, attach one optional music track or YouTube song, and optionally protect the published page with a password and QR code, without questions or visitor replies. Visitors are greeted on a cool Frosted Eucalyptus and Deep Pine-Teal stage by a tactile desk calendar leaf bound with twin brushed-silver rings. Turning the calendar page by click, tap, or keyboard peels the leaf smoothly aside to unfold a botanical keepsake letter on crisp porcelain-mint stationery, accompanied by a three-moment monthly reflection strip, the photo memory gallery, and manual vinyl music controls.

## Requirements

**User stories**:

1. As a visitor or creator browsing the landing gallery, templates catalog, or workspace home, I want the Monthsary category and Month by Month template to be active so that I can discover, preview, and start a Month by Month draft.
2. As an authenticated creator, I want to edit a Month by Month draft with a title, recipient name, main monthsary message, sender sign off, up to 10 photo memories, optional music, and optional password protection, without seeing question tabs, response inbox links, or response metrics.
3. As a visitor opening a published Month by Month link, I want to turn the tactile calendar page by click, tap, or keyboard to reveal the monthsary keepsake.
4. As a visitor reading the unfolded keepsake card, I want to read the paginated monthsary letter on crisp porcelain stationery, browse any attached photo memories, and play attached music manually.
5. As a visitor using a keyboard, screen reader, narrow screen, reduced motion preference, or a browser without JavaScript, I want the entire Month by Month experience to remain readable, operable, and accessible at WCAG AA contrast.

**Acceptance criteria**:

1. **AC-1**: The `monthsary` category in `@letterly/templates` is `ACTIVE`, `workspace-home.tsx` and the catalog expose `monthsary` as available, and `monthsary.month-by-month` version 1 (`renderer.key: "month-by-month"`) is registered in `templateDefinitions` as `ACTIVE` with capabilities `["images", "audio", "passwordProtection"]` and `audioCapability: "optional"`.
2. **AC-2**: `monthsary.month-by-month` version 1 uses the shared letter content schema (`title` optional up to 60 graphemes, `recipientName` required up to 120 graphemes, `mainMessage` required up to 20,000 graphemes, `creatorName` optional up to 120 graphemes) and letter settings schema, requires `recipientName` and `mainMessage` for publishing, and passes the exhaustive `@letterly/templates` contract suite.
3. **AC-3**: API draft creation, draft persistence, owner projection, publish policy, publication adapter, and both public projection adapters register `monthsary.month-by-month` version 1. Both persistence and transport public projections explicitly force `response: { enabled: false }` and return `template.key: "month-by-month"` and `template.registryKey: "monthsary.month-by-month"`.
4. **AC-4**: Because `monthsary.month-by-month` omits `questions` and `visitorMessage` from its capabilities, question mutations and public visitor submissions against a Month by Month page are rejected by existing capability guards.
5. **AC-5**: The creator editor for `monthsary.month-by-month` provides Words, Photos, and Music tabs plus live preview, review and share, overview analytics when published (without Responses, Unread, or Recent responses/inbox links), and settings (without reply copy), while omitting the Questions tab and excluding the page from `/dashboard/responses`.
6. **AC-6**: The public and preview `Month by Month` renderer uses a strictly cool-toned Frosted Eucalyptus and Deep Pine-Teal palette (deep pine-teal stage, frosted pine glass, seafoam-silver accents, and crisp porcelain letter paper — no warm colors, including cool-toned audio player and public report footer). Before opening, the visitor can turn the calendar leaf via click, tap, or keyboard (`Enter` or `Space`) on a button with at least a 44 by 44 pixel hit target and visible focus ring.
7. **AC-7**: Turning the calendar leaf smoothly peels the sheet aside and reveals the keepsake layout (without applying `visibility: hidden` during focus transfer), moving keyboard focus to the revealed `<h1>` heading. The unfolded view includes paginated letter reading (rendering full text before hydration / without JavaScript), the accessible photo memory gallery when images are attached, the cool-toned manual vinyl audio player when audio or a YouTube link is attached, and a replay button (`Turn back calendar`).
8. **AC-8**: When `prefers-reduced-motion: reduce` is active, `skipOpening` is set, or JavaScript is disabled, the monthsary letter and any attached memories remain immediately readable without blocking motion, while keeping a replay or open control accessible when interactive. Preview containers never trap sections at `opacity: 0`.
9. **AC-9**: Web catalog registration, thumbnail rendering, lazy preview modal dialog, full page `/preview/month-by-month` route, and `/editor-preview/month-by-month` live preview frame resolve `monthsary.month-by-month` version 1 without falling back to any other template.
10. **AC-10**: Unit tests, API projection tests (including response suppression assertions), and Playwright browser checks verify Monthsary category discovery, Month by Month preview, draft and published editor tabs/analytics, calendar page turn ritual, Axe WCAG AA compliance across cover, unfolded, and locked states, and mobile and desktop layout stability without horizontal overflow.

## Decision

**Chosen option**: Register `monthsary.month-by-month` version 1 as an independent letter family template sharing the proven `Page.content` and `Page.settings` persistence envelope, media pipeline, and password protection rules while owning its own registry identity, API adapters, Frosted Eucalyptus & Deep Pine-Teal visual system, and tactile calendar page-turn ritual.

No database schema migrations are required because `Page.content`, `Page.settings`, `PageImage`, `PageAudio`, and `PageAudioLink` already persist letter content, up to 10 images, and optional audio for any registered template version. Running `pnpm --filter @letterly/database seed` provisions the active `monthsary` category and `monthsary.month-by-month` template idempotently.

**Implementation skills**: `ui-ux-pro-max` (`.agents/skills/ui-ux-pro-max/`) · `vercel-react-best-practices` (`.agents/skills/vercel-react-best-practices/`) · `nestjs-best-practices` (`.agents/skills/nestjs-best-practices/`) · `web-design-guidelines` (`.agents/skills/web-design-guidelines/`)

## Feature design

**Registry and contract sketch**:

- `packages/templates/src/category-definitions.ts`: set `monthsary` status to `"ACTIVE"`.
- `packages/templates/src/month-by-month.ts`: export `monthByMonthTemplate` with `registryKey: "monthsary.month-by-month"`, `version: 1`, `capabilities: ["images", "audio", "passwordProtection"]`, `audioCapability: "optional"`, `defaultSettings.theme: "frosted-eucalyptus"`, `contentSchema: secretLetterContentSchema`, `settingsSchema: secretLetterSettingsSchema`, `publishRequirements: { requiredContentFields: ["recipientName", "mainMessage"] }`, `questionRules: { required: false }`, and `renderer: { key: "month-by-month" }`.
- `packages/contracts/src/pages.ts`: extend `publicSecretLetterProjectionSchema` `template.key` enum to include `"month-by-month"`.

**API surface**:

| Endpoint                                                   | Method   | Behavior for Month by Month                                                                                                                                                              |
| ---------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/api/v1/categories`                                       | GET      | Includes active `monthsary` category in display order                                                                                                                                    |
| `/api/v1/catalog/overview` and `/api/v1/catalog/templates` | GET      | Includes `Month by Month` under `monthsary` with capabilities `["images", "audio", "passwordProtection"]`                                                                                |
| `/api/v1/pages`                                            | POST     | Creates a `monthsary.month-by-month` draft using `monthByMonthDraftPolicy` and `monthByMonthDraftPersistenceAdapter`                                                                     |
| `/api/v1/pages/:pageId`                                    | GET, PUT | Reads and saves letter content, images, audio, and settings for `monthsary.month-by-month`                                                                                               |
| `/api/v1/pages/:pageId/publish`                            | POST     | Validates non empty `recipientName` and `mainMessage` plus shared audio readiness before publishing                                                                                      |
| `/api/v1/public/pages/:slug`                               | GET      | Returns safe public letter projection with `template.key: "month-by-month"`, `template.registryKey: "monthsary.month-by-month"`, attached media, and `response: { enabled: false }` |

**Key invariants**:

- `monthsary.month-by-month` version 1 is immutable and resolved by exact `(registryKey, version)` across every API and web registry.
- Both persistence and application public projections force `response: { enabled: false }`.
- All user text renders as plain text; all SVG `<defs>` IDs use React `useId()`; all UI counts avoid leading zeros (`MOMENT 1`, `FRAME 1`, `Page 1 of N`).
- Strictly cool Frosted Eucalyptus and Deep Pine-Teal palette across cover, hero, letter, audio player (`tone="eucalyptus"`), and public report footer (`tone="eucalyptus"`), passing WCAG AA contrast and Axe scans across unopened, unfolded, and locked states.

## Build plan

1. **Slice 1: Template registry and shared contracts**. Add `packages/templates/src/month-by-month.ts`, export it from `@letterly/templates`, activate `monthsary` and register `Month by Month` in `packages/templates/src/catalog.ts`, update `publicSecretLetterProjectionSchema` in `packages/contracts/src/pages.ts`, and extend contract, catalog, scaffold, and database seed tests. Covers **AC-1** and **AC-2**.
2. **Slice 2: API policies and projection adapters**. Register `monthsary.month-by-month` version 1 in all 7 API registries with explicit `response: { enabled: false }` enforcement and unit coverage across both public projection spec suites. Covers **AC-3** and **AC-4**.
3. **Slice 3: Month by Month renderer, calendar page-turn hook, cool eucalyptus tones, preview, thumbnail, and web registrations**. Create `apps/web/src/templates/month-by-month/`, add `tone="eucalyptus"` to `PublicReportForm` and `SecretLetterAudioPlayer`, add `apps/web/src/app/editor-preview/month-by-month/page.tsx`, register `monthsary` thumbnail and web metadata/preview/editor/public boundaries. Covers **AC-5** through **AC-9**.
4. **Slice 4: Verification, independent review, documentation, and sync**. Update browser fixtures and Playwright suites (including Axe checks across cover, unfolded, and locked states plus published Analytics capability suppression), run `pnpm check:commit`, `pnpm test`, Playwright suites, independent review, `CHANGELOG.md`, and `AGENTS.md` sync. Covers **AC-10**.
