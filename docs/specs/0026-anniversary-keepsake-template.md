# 0026. Anniversary Keepsake template

**Date**: 2026-12-05
**Status**: Accepted

## Summary

Anniversary Keepsake (`anniversary.anniversary-keepsake` version 1) is the first template in the active Anniversary (`anniversary`) category. It lets an authenticated creator write a personal anniversary letter, attach up to 10 photo memories with captions, attach one optional music track or YouTube song, and optionally protect the published page with a password and QR code, without questions or visitor replies. Visitors are greeted on a cool Moonlit Silver and Deep Indigo stage by a ribbon-tied keepsake cover with an ice-blue silk ribbon and brushed silver-platinum accents. Untying the ribbon by click, tap, or keyboard parts the silk bow and unfolds an engraved silver-platinum keepsake card with crisp pearl-white paginated letter paper, the photo memory gallery, and manual vinyl music controls.

## Requirements

**User stories**:

1. As a visitor or creator browsing the landing gallery, templates catalog, or workspace home, I want the Anniversary category and Anniversary Keepsake template to be active so that I can discover, preview, and start an Anniversary Keepsake draft.
2. As an authenticated creator, I want to edit an Anniversary Keepsake draft with a title, recipient name, main anniversary message, sender sign off, up to 10 photo memories, optional music, and optional password protection, without seeing question or visitor reply tabs.
3. As a visitor opening a published Anniversary Keepsake link, I want to untie the silk ribbon by click, tap, or keyboard to open the keepsake cover and reveal the letter.
4. As a visitor reading the unfolded keepsake card, I want to read the paginated anniversary letter on crisp pearl-white stationery, browse any attached photo memories, and play attached music manually.
5. As a visitor using a keyboard, screen reader, narrow screen, reduced motion preference, or a browser without JavaScript, I want the entire Anniversary Keepsake card to remain readable, operable, and accessible at WCAG AA contrast.

**Acceptance criteria**:

1. **AC-1**: The `anniversary` category in `@letterly/templates` is `ACTIVE`, `workspace-home.tsx` marks `anniversary` available, and `anniversary.anniversary-keepsake` version 1 (`renderer.key: "anniversary-keepsake"`) is registered in `templateDefinitions` as `ACTIVE` with capabilities `["images", "audio", "passwordProtection"]` and `audioCapability: "optional"`.
2. **AC-2**: `anniversary.anniversary-keepsake` version 1 uses the shared letter content schema (`title` optional up to 60 graphemes, `recipientName` required up to 120 graphemes, `mainMessage` required up to 20,000 graphemes, `creatorName` optional up to 120 graphemes) and letter settings schema, requires `recipientName` and `mainMessage` for publishing, and passes the exhaustive `@letterly/templates` contract suite.
3. **AC-3**: API draft creation, draft persistence, owner projection, publish policy, publication adapter, and both public projection adapters register `anniversary.anniversary-keepsake` version 1. Public projections always resolve `response` to `{ enabled: false }` and return `template.key: "anniversary-keepsake"` and `template.registryKey: "anniversary.anniversary-keepsake"`.
4. **AC-4**: Because `anniversary.anniversary-keepsake` omits `questions` and `visitorMessage` from its capabilities, question mutations and public visitor submissions against an Anniversary Keepsake page are rejected by existing capability guards.
5. **AC-5**: The creator draft editor for `anniversary.anniversary-keepsake` provides the Words, Photos, and Music tabs plus live preview, review and share, overview analytics when published, and settings, while omitting the Questions tab and Responses navigation link.
6. **AC-6**: The public and preview `Anniversary Keepsake` renderer uses a strictly cool-toned Moonlit Silver and Deep Indigo palette (twilight indigo stage, brushed silver-platinum foil, ice-blue silk ribbon, and crisp pearl-white letter paper — no warm colors). Before opening, the visitor can untie the silk ribbon via click, tap, or keyboard (`Enter` or `Space`) on a button with at least a 44 by 44 pixel hit target and visible focus ring.
7. **AC-7**: Untying the ribbon triggers a smooth silver shimmer and parts the ribbon to unfold the keepsake card, transferring keyboard focus to the revealed letter region. The unfolded card reuses paginated letter reading, the accessible photo memory gallery when images are attached, and the manual vinyl audio player when audio or a YouTube link is attached.
8. **AC-8**: When `prefers-reduced-motion: reduce` is active, `skipOpening` is set, or JavaScript is disabled, the anniversary letter and any attached memories remain immediately readable without blocking motion, while keeping a replay or open control accessible when interactive.
9. **AC-9**: Web catalog registration, thumbnail rendering, lazy preview modal dialog, full page `/preview/anniversary-keepsake` route, and `/editor-preview/anniversary-keepsake` live preview frame resolve `anniversary.anniversary-keepsake` version 1 without falling back to `Secret Letter` or `Birthday Wish`.
10. **AC-10**: Unit tests, API projection tests, and Playwright browser checks verify Anniversary category discovery, Anniversary Keepsake preview, draft creation, editor tabs, ribbon untie opening ritual, keyboard and reduced motion behavior, and mobile and desktop layout stability without horizontal overflow.

## Decision

**Chosen option**: Register `anniversary.anniversary-keepsake` version 1 as an independent letter family template that shares the proven `Page.content` and `Page.settings` persistence envelope, media pipeline, and password protection rules while owning its own registry identity, API adapters, editor configuration, and Moonlit Silver & Deep Indigo ribbon-tied keepsake renderer.

The database schema requires no new tables or destructive migrations because `Page.content`, `Page.settings`, `PageImage`, `PageAudio`, and `PageAudioLink` already store letter content, up to 10 images, and optional audio for any template version. Cataloging `anniversary` and `anniversary.anniversary-keepsake` version 1 as `ACTIVE` allows the existing transactional catalog seed and browser fixtures to provision the category and template automatically.

**Implementation skills**: `ui-ux-pro-max` (`.agents/skills/ui-ux-pro-max/`) · `vercel-react-best-practices` (`.agents/skills/vercel-react-best-practices/`) · `nestjs-best-practices` (`.agents/skills/nestjs-best-practices/`) · `web-design-guidelines` (`.agents/skills/web-design-guidelines/`)

## Feature design

**Registry and contract sketch**:

- `packages/templates/src/category-definitions.ts`: set `anniversary` status to `"ACTIVE"`.
- `packages/templates/src/anniversary-keepsake.ts`: export `anniversaryKeepsakeTemplate` with `registryKey: "anniversary.anniversary-keepsake"`, `version: 1`, `capabilities: ["images", "audio", "passwordProtection"]`, `audioCapability: "optional"`, `contentSchema: secretLetterContentSchema`, `settingsSchema: secretLetterSettingsSchema`, `publishRequirements: { requiredContentFields: ["recipientName", "mainMessage"] }`, `questionRules: { required: false }`, and `renderer: { key: "anniversary-keepsake" }`.
- `packages/contracts/src/pages.ts`: allow `publicSecretLetterProjectionSchema` to accept `key: z.enum(["secret-letter", "birthday-wish", "anniversary-keepsake"])` so all three letter family templates validate cleanly across the API and web transport boundary.

**API surface**:

| Endpoint                                                   | Method   | Behavior for Anniversary Keepsake                                                                                                                                                              |
| ---------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/api/v1/categories`                                       | GET      | Includes active `anniversary` category in display order                                                                                                                                        |
| `/api/v1/catalog/overview` and `/api/v1/catalog/templates` | GET      | Includes `Anniversary Keepsake` under `anniversary` with capabilities `["images", "audio", "passwordProtection"]`                                                                              |
| `/api/v1/pages`                                            | POST     | Creates an `anniversary.anniversary-keepsake` draft using `anniversaryKeepsakeDraftPolicy` and `anniversaryKeepsakeDraftPersistenceAdapter`                                                    |
| `/api/v1/pages/:pageId`                                    | GET, PUT | Reads and saves letter content, images, audio, and settings for `anniversary.anniversary-keepsake`                                                                                             |
| `/api/v1/pages/:pageId/publish`                            | POST     | Validates non empty `recipientName` and `mainMessage` plus shared audio readiness before publishing                                                                                            |
| `/api/v1/public/pages/:slug`                               | GET      | Returns safe public letter projection with `template.key: "anniversary-keepsake"`, `template.registryKey: "anniversary.anniversary-keepsake"`, attached media, and `response: { enabled: false }` |

**Value sourcing**:

| Action                 | Value produced or displayed                                                     | Source                                                                                                             |
| ---------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Browse catalog         | Category name, description, thumbnail, and Anniversary Keepsake card            | `categoryDefinitions`, `templateDefinitions`, and `categoryThumbnails.anniversary`                                 |
| Create draft           | Initial empty content and default settings                                      | `anniversaryKeepsakeTemplate.defaultContent` and `anniversaryKeepsakeTemplate.defaultSettings`                     |
| Edit draft             | Words, Photos, and Music workspaces                                             | `OwnerPageProjection` and template capability check (`capabilities` excludes `questions`)                          |
| Public ribbon ritual   | Recipient greeting, ribbon state, and untie prompt                              | Validated `SecretLetterRenderModel` and `useAnniversaryKeepsakeOpening` hook                                       |
| Unfolded keepsake card | Title, recipient, paginated message, sign off, memory gallery, and audio player | `SecretLetterRenderModel`, `SecretLetterMessageReader`, `SecretLetterMemoryGallery`, and `SecretLetterAudioPlayer` |

**Key invariants**:

- `anniversary.anniversary-keepsake` version 1 is immutable and resolved by exact registry key and version across every API and web registry.
- Public projections for `anniversary.anniversary-keepsake` never enable visitor responses or expose private settings.
- All user text renders as plain text, never raw HTML.
- Palette stays strictly cool-toned (twilight indigo, moonlit silver-platinum, ice-blue silk, crisp pearl-white) with WCAG AA text and focus contrast.
- The ribbon untie button has a minimum 44 by 44 pixel hit area, clear keyboard focus, and `aria-expanded` state.
- Reduced motion or disabled JavaScript never hides the anniversary message or photo memories.

**Security model**:

Existing Better Auth session guards, page ownership checks, capability checks, password unlock tokens, rate limits, and private R2 media delivery govern Anniversary Keepsake pages without weakening any boundary.

**Configuration required**:

No new environment variables, external services, or database schema migrations are required. Running `pnpm --filter @letterly/database seed` provisions the active `anniversary` category and `anniversary.anniversary-keepsake` template in a database environment.

**Critical test scenarios**:

- Template contract suite verifies schema defaults, optional fields, capabilities, identity, and grapheme limits for `anniversary.anniversary-keepsake` version 1.
- API unit and integration tests verify repository and transport public projections for `anniversary.anniversary-keepsake` version 1.
- Browser tests verify Anniversary category filtering, Anniversary Keepsake preview dialog, ribbon untie opening by pointer and keyboard, reduced motion rendering, and creator editor tabs without Questions or Responses.

## Build plan

1. **Slice 1: Template registry and shared contracts**. Add `packages/templates/src/anniversary-keepsake.ts`, export it from `@letterly/templates`, activate `anniversary` and register `Anniversary Keepsake` in `packages/templates/src/catalog.ts`, update `publicSecretLetterProjectionSchema` in `packages/contracts/src/pages.ts`, and extend `@letterly/templates` contract and catalog tests. Covers **AC-1** and **AC-2**.
2. **Slice 2: API policies and projection adapters**. Register `anniversary.anniversary-keepsake` version 1 in `draft-policies.ts`, `publish-policies.ts`, `publication-adapters.ts`, `draft-persistence-adapters.ts`, `owner-projection-adapters.ts`, infrastructure `public-projection-adapters.ts`, and application `public-projection-adapters.ts`, plus unit tests in both public projection spec suites. Covers **AC-3** and **AC-4**.
3. **Slice 3: Anniversary Keepsake renderer, preview, thumbnail, and editor integration**. Create the `Anniversary Keepsake` renderer, ribbon opening hook, cool Moonlit Silver & Deep Indigo styles, preview, and thumbnail under `apps/web/src/templates/anniversary-keepsake/`. Register web metadata, thumbnail, preview dialog loader, public presentation boundary, live editor preview, and capability aware `SecretLetterDraftEditor` workspace tabs, and mark `anniversary` available in `workspace-home.tsx`. Covers **AC-5**, **AC-6**, **AC-7**, **AC-8**, and **AC-9**.
4. **Slice 4: Verification and browser tests**. Update catalog fixtures and run unit, typecheck, lint, format, and Playwright browser tests for the Anniversary category and Anniversary Keepsake template. Covers **AC-10**.

## Consequences

**Positive**:

- Activates the third Letterly category (`Anniversary`) with a distinct cool-toned Moonlit Silver & Deep Indigo aesthetic and ribbon-untie opening ritual.
- Reuses proven letter persistence, private R2 photo memories, audio/YouTube music, and password/QR sharing with zero database migrations.

**Negative / tradeoffs**:

- Anniversary Keepsake does not include visitor questions or private replies in version 1; creators who want replies continue using Secret Letter or Choose Your Heart.
- Existing staging and production databases must run the idempotent catalog seed (`pnpm --filter @letterly/database seed`) during release so the `anniversary` category and `anniversary.anniversary-keepsake` template are provisioned.
