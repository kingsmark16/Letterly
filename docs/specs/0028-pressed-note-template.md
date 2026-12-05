# 0028. Pressed Note template

**Date**: 2026-12-06
**Status**: Accepted

## Summary

Pressed Note (`thank-you.pressed-note` version 1) is the first template in the active Thank You (`thank-you`) category. It lets an authenticated creator write a personal gratitude letter, attach up to 10 photo memories with captions, attach one optional music track or YouTube song, and optionally protect the published page with a password and QR code, without questions or visitor replies. Visitors are greeted on a light, sunlit cotton-linen and botanical sage stationery stage by a sage pocket envelope closed with an embossed botanical wax seal. Breaking the seal by click, tap, or keyboard slides the pressed gratitude card smoothly up out of its pocket to unfold an airy cotton-paper letter, a three-note gratitude highlight strip, the photo memory gallery, and manual botanical vinyl music controls.

## Requirements

**User stories**:

1. As a visitor or creator browsing the landing gallery, templates catalog, or workspace sidebar, I want the Thank You category and Pressed Note template to be active so that I can discover, preview, and start a Pressed Note draft.
2. As an authenticated creator, I want to edit a Pressed Note draft with a title, recipient name, main thank-you message, sender sign off, up to 10 photo memories, optional music, and optional password protection, without seeing question tabs, response inbox links, or response metrics.
3. As a visitor opening a published Pressed Note link, I want to break the embossed botanical seal by click, tap, or keyboard to slide the gratitude card out of its envelope pocket and read the full keepsake.
4. As a visitor reading the unfolded gratitude note, I want to read the paginated thank-you letter on crisp cotton stationery, browse any attached photo memories, and play attached music manually.
5. As a visitor using a keyboard, screen reader, narrow screen, reduced motion preference, or a browser without JavaScript, I want the entire Pressed Note experience to remain readable, operable, and accessible at WCAG AA contrast.

**Acceptance criteria**:

1. **AC-1**: The `thank-you` category in `@letterly/templates` is `ACTIVE`, the sidebar, `/templates` filter rail (removing `thank-you` from planned placeholders), and catalog expose `thank-you` as available, and `thank-you.pressed-note` version 1 (`renderer.key: "pressed-note"`) is registered in `templateDefinitions` as `ACTIVE` with capabilities `["images", "audio", "passwordProtection"]` and `audioCapability: "optional"`.
2. **AC-2**: `thank-you.pressed-note` version 1 uses the shared letter content schema (`title` optional up to 60 graphemes, `recipientName` required up to 120 graphemes, `mainMessage` required up to 20,000 graphemes, `creatorName` optional up to 120 graphemes) and letter settings schema, requires `recipientName` and `mainMessage` for publishing, and passes the exhaustive `@letterly/templates` contract suite.
3. **AC-3**: API draft creation, draft persistence, owner projection, publish policy, publication adapter, and both public projection adapters register `thank-you.pressed-note` version 1. Both persistence and transport public projections explicitly force `response: { enabled: false }` and return `template.key: "pressed-note"` and `template.registryKey: "thank-you.pressed-note"`.
4. **AC-4**: Because `thank-you.pressed-note` omits `questions` and `visitorMessage` from its capabilities, question mutations and public visitor submissions against a Pressed Note page are rejected by existing capability guards.
5. **AC-5**: The creator editor for `thank-you.pressed-note` provides Words, Photos, and Music tabs plus live preview, review and share, overview analytics when published (without Responses, Unread, or Recent responses/inbox links), and settings (without reply copy), while omitting the Questions tab and excluding the page from `/dashboard/responses`.
6. **AC-6**: The public and preview `Pressed Note` renderer uses a cohesive light Sunlit Sage & Cotton Linen palette (soft cotton-linen stage, sage pocket envelope, embossed botanical seal, crisp cotton stationery paper, deep forest-sage ink, botanical `tone="sage"` vinyl audio player with zero crimson/pink leaks, and botanical `tone="sage"` public report footer and safety dialog). Before opening, the visitor can break the seal via click, tap, or keyboard (`Enter` or `Space`) on a button with at least a 44 by 44 pixel hit target and visible focus ring.
7. **AC-7**: Breaking the seal smoothly slides the gratitude card out of its pocket and reveals the keepsake layout (without applying `visibility: hidden` during focus transfer), moving keyboard focus to the revealed heading (`<h1>` on public pages, `<h2>` inside preview regions to avoid duplicate `<h1>` or nested `<main>`). The unfolded view includes paginated letter reading (rendering full text before hydration / without JavaScript), the accessible photo memory gallery when images are attached, the sage-toned manual vinyl audio player when audio or a YouTube link is attached, and a replay button (`Tuck note back in`).
8. **AC-8**: When `prefers-reduced-motion: reduce` is active, `skipOpening` is set, or JavaScript is disabled, the thank-you letter and any attached memories remain immediately readable without blocking motion, while keeping a replay or open control accessible when interactive. Preview containers never trap sections at `opacity: 0`, and initial in-viewport sections do not flash after opening.
9. **AC-9**: Web catalog registration, thumbnail rendering, lazy preview modal dialog, full page `/preview/pressed-note` route, and `/editor-preview/pressed-note` live preview frame resolve `thank-you.pressed-note` version 1 without falling back to any other template.
10. **AC-10**: Unit tests, API projection tests (including response suppression assertions), and Playwright browser checks verify Thank You category discovery, Pressed Note preview (including post-open Axe compliance with single `<main>` and `<h1>`), draft and published editor tabs/analytics, seal-break and card-pull ritual, photo gallery + fallback, pagination, expanded sage audio player tokens + Axe compliance, bundle isolation, and mobile and desktop layout stability without horizontal overflow.

## Decision

**Chosen option**: Register `thank-you.pressed-note` version 1 as an independent letter family template sharing the proven `Page.content` and `Page.settings` persistence envelope, media pipeline, and password protection rules while owning its own registry identity, API adapters, light Sunlit Sage & Cotton Linen visual system, and tactile pocket-envelope seal opening ritual.

No database schema migrations are required because `Page.content`, `Page.settings`, `PageImage`, `PageAudio`, and `PageAudioLink` already persist letter content, up to 10 images, and optional audio for any registered template version. Running `pnpm --filter @letterly/database seed` provisions the active `thank-you` category and `thank-you.pressed-note` template idempotently.

**Implementation skills**: `ui-ux-pro-max` (`.agents/skills/ui-ux-pro-max/`) · `vercel-react-best-practices` (`.agents/skills/vercel-react-best-practices/`) · `nestjs-best-practices` (`.agents/skills/nestjs-best-practices/`) · `web-design-guidelines` (`.agents/skills/web-design-guidelines/`)

## Feature design

**Registry and contract sketch**:

- `packages/templates/src/category-definitions.ts`: set `thank-you` status to `"ACTIVE"`.
- `packages/templates/src/pressed-note.ts`: export `pressedNoteTemplate` with `registryKey: "thank-you.pressed-note"`, `version: 1`, `capabilities: ["images", "audio", "passwordProtection"]`, `audioCapability: "optional"`, `defaultSettings.theme: "sunlit-sage"`, `contentSchema: secretLetterContentSchema`, `settingsSchema: secretLetterSettingsSchema`, `publishRequirements: { requiredContentFields: ["recipientName", "mainMessage"] }`, `questionRules: { required: false }`, and `renderer: { key: "pressed-note" }`.
- `packages/contracts/src/pages.ts`: extend `publicSecretLetterProjectionSchema` `template.key` enum to include `"pressed-note"`.

**API surface**:

| Endpoint                                                   | Method   | Behavior for Pressed Note                                                                                                                                                           |
| ---------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/api/v1/categories`                                       | GET      | Includes active `thank-you` category in display order                                                                                                                               |
| `/api/v1/catalog/overview` and `/api/v1/catalog/templates` | GET      | Includes `Pressed Note` under `thank-you` with capabilities `["images", "audio", "passwordProtection"]`                                                                             |
| `/api/v1/pages`                                            | POST     | Creates a `thank-you.pressed-note` draft using `pressedNoteDraftPolicy` and `pressedNoteDraftPersistenceAdapter`                                                                    |
| `/api/v1/pages/:pageId`                                    | GET, PUT | Reads and saves letter content, images, audio, and settings for `thank-you.pressed-note`                                                                                            |
| `/api/v1/pages/:pageId/publish`                            | POST     | Validates non empty `recipientName` and `mainMessage` plus shared audio readiness before publishing                                                                                 |
| `/api/v1/public/pages/:slug`                               | GET      | Returns safe public letter projection with `template.key: "pressed-note"`, `template.registryKey: "thank-you.pressed-note"`, attached media, and `response: { enabled: false }` |

**Key invariants**:

- `thank-you.pressed-note` version 1 is immutable and resolved by exact `(registryKey, version)` across every API and web registry.
- Both persistence and application public projections force `response: { enabled: false }`.
- All user text renders as plain text; all SVG `<defs>` IDs use React `useId()`; all UI counts avoid leading zeros (`NOTE 1`, `FRAME 1`, `Page 1 of N`).
- Cohesive light Sunlit Sage & Cotton Linen palette across cover, hero, letter, audio player (`tone="sage"`), and public report footer and safety dialog (`tone="sage"`), passing WCAG AA contrast and Axe scans across unopened, unfolded, locked, preview, and expanded audio states.

## Build plan

1. **Slice 1: Template registry and shared contracts**. Add `packages/templates/src/pressed-note.ts`, export it from `@letterly/templates`, activate `thank-you` and register `Pressed Note` in `packages/templates/src/catalog.ts`, update `publicSecretLetterProjectionSchema` in `packages/contracts/src/pages.ts`, and extend contract, catalog, scaffold, and database seed tests. Covers **AC-1** and **AC-2**.
2. **Slice 2: API policies and projection adapters**. Register `thank-you.pressed-note` version 1 in all 7 API registries with explicit `response: { enabled: false }` enforcement and unit coverage across both public projection spec suites. Covers **AC-3** and **AC-4**.
3. **Slice 3: Pressed Note renderer, seal-break opening hook, sage tones, preview, thumbnail, and web registrations**. Create `apps/web/src/templates/pressed-note/`, add `tone="sage"` to `PublicReportForm` and `SecretLetterAudioPlayer`, add `apps/web/src/app/editor-preview/pressed-note/page.tsx`, and register web metadata/preview/editor/public boundaries. Covers **AC-5** through **AC-9**.
4. **Slice 4: Verification, independent review, documentation, and sync**. Update browser fixtures and Playwright suites (including Axe checks across cover, unfolded, locked, opened preview, and expanded sage audio player plus published Analytics capability suppression and bundle isolation), run `pnpm check:commit`, `pnpm test`, Playwright suites, independent review, `CHANGELOG.md`, and `AGENTS.md` sync. Covers **AC-10**.
