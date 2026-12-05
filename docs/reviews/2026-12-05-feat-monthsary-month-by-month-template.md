# Review, feat/monthsary-month-by-month-template, 2026-12-05

**Reviewed by**: Independent read-only senior reviewer subagent (`71df11c5-5def-4e1a-a7b0-1cbeb39f4adb`)
**Scope**: `feat/monthsary-month-by-month-template` against `docs/specs/0027-month-by-month-template.md` and `AGENTS.md`
**Verdict**: Approved after resolutions (1 blocker, 2 majors, 2 minors, and all nits resolved and re-verified)

## Findings & Resolutions

### Blocker (resolved)

1. **Warm crimson/pink styling leaks and WCAG AA contrast failure in expanded `SecretLetterAudioPlayer` (`tone="eucalyptus"`)** — Resolved in `apps/web/src/templates/secret-letter/audio-player.module.css` and `audio-player.tsx` by overriding `.note` (`#0f766e` background with `#f0fdfa` text, >5.3:1 contrast, plus cool dark pine shadow), `.discMarker` (`#ccfbf1` with cool seafoam glow), `.progress` (`#5eead4` / `rgba(148, 163, 184, 0.3)` linear-gradient with `transparent` track and cool pine thumb shadow), `.compactButton:hover` / `.playButton:hover` cool pine shadows, and `.youtubeEmbed` (`#081e1c`). Verified computed styles and Axe WCAG AA compliance on the expanded eucalyptus player in Playwright.

### Majors (all resolved)

1. **Opened `preview` mode rendered nested `<main>` and duplicate `<h1>`, and `.skipLink` targeted hidden `#letter-content` before opening** — Resolved in `apps/web/src/templates/month-by-month/renderer.tsx` by rendering `<div role="region" aria-label="Month by Month keepsake preview">` + `<h2>` when `preview === true` (reserving `<main>` + `<h1>` for non-preview public routes), gating `.skipLink` to `!locked && !preview && opened`, and asserting single `<main>`, single `<h1>`, and zero Axe violations on opened `/preview/month-by-month`.
2. **E2E coverage gaps for audio (`tone="eucalyptus"`), gallery, pagination, non-reduced motion, corner peel, opened preview Axe, and `public-journey-adapter.spec.ts`** — Resolved by adding `fixture-monthsary-rich` (2 photos, YouTube `audioLink`, paginated message) in `apps/web/e2e/fixtures/public-letter.ts`, extending `apps/web/e2e/web-template-registration.spec.ts` to test opened `/preview/month-by-month` Axe, default-motion corner peel, photo gallery + fallback (`FRAME 1` / `FRAME 2`), letter pagination (`Page 1 of` -> `Page 2 of`), and expanded eucalyptus audio player styling + Axe, and adding Month by Month to `apps/web/e2e/public-journey-adapter.spec.ts` (mobile reduced-motion readability and bundle isolation).

### Minors & Nits (all resolved)

- Prevented post-reveal ScrollTrigger opacity flash in `apps/web/src/templates/month-by-month/renderer.tsx` by only attaching scroll entrance animations to sections positioned below the initial revealed viewport.
- Gated `EditorAnalytics` subtitle copy and `ActivityLoading` skeleton cards/section on `supportsResponses` in `apps/web/src/features/pages/editor/editor-analytics.tsx`.
- Extended cool Frosted Eucalyptus styling to the `<dialog>` safety modal in `apps/web/src/features/pages/public/public-report-form.tsx` when `tone="eucalyptus"`.
- Updated stale test description in `apps/web/e2e/fixtures/catalog-builder.test.ts` and `.youtubeEmbed` background in `audio-player.module.css`.

## Verification after fixes

- `pnpm check:commit` (ESLint `--max-warnings 0`, Prettier `--check`, TypeScript `tsc --noEmit` across all 7 checked packages): **passed**
- `pnpm test` across all 5 test workspaces (`api` 90 suites / 692 tests, `@letterly/templates` 126 tests, `@letterly/database` 14 tests, `web` 128 tests, `@repo/ui` 39 tests): **passed**
- Playwright production browser fixture suites (`web-template-registration`, `editor-controls`, `workspace-navigation`, `landing-foundation`, `public-journey-adapter`, desktop + mobile): **97 passed, 1 intentional skip** with **0 Axe WCAG AA violations** across cover, unfolded keepsake, locked screen, opened `/preview/month-by-month`, and expanded eucalyptus audio player.
