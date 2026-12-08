# Review, feat/anniversary-keepsake-template, 2026-12-05

**Reviewed by**: Independent read-only senior reviewer subagent (`49608828-e15f-455b-ac43-b15533da8c71`)
**Scope**: `feat/anniversary-keepsake-template` against `docs/specs/0026-anniversary-keepsake-template.md` and `AGENTS.md`
**Verdict**: Approved after resolutions (all 5 blockers, 4 majors, and minors resolved and re-verified)

## Findings & Resolutions

### Blockers (all resolved)

1. **`PublicReportForm` WCAG AA contrast & warm token leakage on dark indigo stage** — Resolved by adding `tone?: "default" | "moonlit"` to `apps/web/src/features/pages/public/public-report-form.tsx` with cool Moonlit Silver/Sky contrast-compliant tokens (`text-slate-50`, `text-sky-200`, `text-slate-300`, `outline-sky-300`) and passing `tone="moonlit"` from `AnniversaryKeepsakePresentation`.
2. **`SecretLetterAudioPlayer` warm crimson/blush/gold leakage & disclosure contrast** — Resolved by adding `tone?: "default" | "moonlit"` (`data-tone="moonlit"`) to `apps/web/src/templates/secret-letter/audio-player.tsx` and scoped `[data-tone="moonlit"]` rules in `audio-player.module.css` using deep indigo glass, cool ice-blue/platinum buttons, `#cbd5e1` disclosure text, obsidian/ice-blue vinyl styling, and cool silver/ice-blue confetti.
3. **`ScrollTrigger` trapping preview sections at `opacity: 0`** — Resolved in `apps/web/src/templates/anniversary-keepsake/renderer.tsx` by bypassing ScrollTrigger when `preview` is true without an explicit `previewScrollContainerRef`.
4. **Application-layer public projection omitted explicit `response: { enabled: false }`** — Resolved in `apps/api/src/modules/pages/application/projections/anniversary-keepsake-public-projection.ts` by explicitly setting `response: { enabled: false as const }` and adding regression unit tests in both `application/projections/public-projection-adapters.spec.ts` and `infrastructure/templates/public-projection-adapters.spec.ts`.
5. **Published `EditorAnalytics` exposed `Responses` / `Unread` / `Recent responses` / inbox links for non-question templates** — Resolved by adding `supportsResponses` to `EditorAnalytics` and `EditorSettings`, passing `supportsQuestions` from `SecretLetterDraftEditor`, gating `listSubmissions`, omitting response tiles/series/inbox section, and adding an E2E test in `apps/web/e2e/editor-controls.spec.ts`.

### Majors (all resolved)

1. **Focus transfer race against `autoAlpha: 0` & interrupted `opening` state** — Resolved in `apps/web/src/templates/anniversary-keepsake/use-anniversary-keepsake-opening.ts` by animating `opacity` (`0.01` → `1`, preserving `visibility: visible`), skipping entrance fade when `initialOpened` is true, and resetting `setOpening(false)` on effect cleanup/interrupt.
2. **No-JS / pre-hydration message truncation beyond 640 characters** — Resolved in `apps/web/src/templates/anniversary-keepsake/renderer.tsx` by rendering full `message` before hydration and showing pagination controls only when `hydrated && totalPages > 1`.
3. **Fail-closed capability default & `ResponsePagePicker` filtering** — Resolved by defaulting `supportsQuestions` to `false` in `secret-letter-draft-editor.tsx` when registration is missing and filtering non-question templates out of `response-page-picker.tsx`.
4. **Unopened ribbon overlay landmark & heading semantics (`aria-prohibited-attr`, `landmark-one-main`, `page-has-heading-one`)** — Resolved by setting `role={locked ? undefined : preview ? "region" : "main"}` on `.ribbonOverlay`, rendering `coverRecipient` as `<h1>` when `!preview`, and adding Axe WCAG AA scans across unopened cover, unfolded keepsake, and locked states in `web-template-registration.spec.ts`.

### Minors (resolved)

- Replaced static SVG gradient IDs with React `useId()` in `ribbon-keepsake-cover.tsx` and `first-section.tsx`.
- Removed dead empty `useEffect` in `anniversary-keepsake/renderer.tsx`.
- Updated `EditorSettings` unpublish copy to omit "replies" when `!supportsResponses`.
- Removed `"anniversary"` from `plannedCategoryFilters` in `apps/web/src/app/templates/page.tsx`.
- Expanded Playwright coverage across cover/unfolded/locked Axe checks and published Analytics capability suppression.

## Verification after fixes

- `pnpm check:commit` (lint, Prettier format check, TypeScript typecheck across all 7 packages): **passed**
- `pnpm test` across all 5 test workspaces (`api` 90 suites / 680 tests, `@letterly/templates` 121 tests, `@letterly/database` 14 tests, `web` 128 tests, `@repo/ui`): **passed**
- Playwright production browser fixture suites (`web-template-registration`, `editor-controls`, `workspace-navigation`, desktop + mobile): **54/54 passed** with **0 Axe WCAG AA violations** across unopened cover, unfolded keepsake, and locked screen.
