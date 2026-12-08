# Pages feature

## Overview

This feature owns creator page creation, editing, dashboard flows, private preview, the public Secret Letter presentation, and the Choose Your Heart editor and visitor journey. The web layer consumes API contracts and never replaces API ownership or privacy checks.

Page read endpoints accept optional `ApiReadOptions` from the shared browser transport. Every query callback forwards its TanStack Query signal, including cursor feeds. Mutation recovery reads can omit it; writes retain their existing contracts.

## Key files

| File                                                                                    | Owns                                                                                             |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `../catalog/components/create-draft-button.tsx`                                         | Explicit draft creation from template actions with sign-in return routing                        |
| `editor/draft-editor.tsx`                                                               | One owner query, exact template identity selection, lazy editor loading, and shared errors       |
| `editor/secret-letter-draft-editor.tsx`                                                 | Secret Letter form, autosave, conflicts, media, preview, and section navigation                  |
| `editor/choose-your-heart-workspace.tsx`                                                | Journey workspace navigation, dirty exit protection, and shared deletion                         |
| `editor/delete-page-control.tsx`                                                        | Shared owner deletion, confirmation, and query cleanup                                           |
| `editor/publish-controls.tsx`                                                           | Publish, unpublish, slug, deletion, and safe creator feedback                                    |
| `media/image-editor.tsx`                                                                | Direct image upload, completion recovery, captions, replacement, and ordering                    |
| `media/audio-editor.tsx`                                                                | Direct audio upload, rights confirmation, owner preview, replacement, and removal                |
| `editor/question-editor.tsx`                                                            | Creator question list authoring and response impact confirmation                                 |
| `public/visitor-response-form.tsx`                                                      | Anonymous response answers, idempotent retry, and private message states                         |
| `responses/response-dashboard.tsx`                                                      | Owner response list, detail, read, delete, and retryable error states                            |
| `public/locked-letter.tsx`                                                              | Password unlock state before rendering protected public content                                  |
| `editor/qr-sharing-panel.tsx`                                                           | Browser generated canonical URL QR preview, download, copy fallback, and recovery                |
| `../../templates/secret-letter/renderer.tsx`                                            | Secret Letter presentation, envelope motion, and shared private and public structure             |
| `editor/choose-your-heart-editor.tsx`                                                   | Choose Your Heart reads, saves, conflicts, and page lifecycle orchestration                      |
| `public/template-content.tsx`                                                           | Registered public presentation adapters with safe projection narrowing and response/report slots |
| `public/presentation-types.ts`                                                          | Serializable, template specific presentation payloads                                            |
| `public/public-template-client-boundary.tsx`                                            | Exact registry key and version dispatch to lazy public presentations                             |
| `public/secret-letter-presentation.tsx` and `public/choose-your-heart-presentation.tsx` | Per template client composition for public forms, tracking, and renderers                        |
| `public/choose-your-heart-page.tsx`                                                     | Validated visitor submissions, retry identity, safe errors, and bounded metrics                  |
| `../../app/p/[slug]/page.tsx`                                                           | Server rendered public projection, safe metadata, and unavailable state                          |
| `../../app/p/[slug]/media/[imageId]/route.ts`                                           | Same origin public media proxy and visitor signing                                               |
| `../../app/p/[slug]/audio/route.ts`                                                     | Same origin private audio proxy, visitor signing, and range forwarding                           |

## Conventions

- The workspace Responses route uses `responses/response-page-picker.tsx` to list owner page summaries and link each page to its scoped inbox. It does not request or aggregate reply content until a creator selects a page.
- `dashboard/page-summary-card.tsx` owns the shared creator page card markup and `dashboard/page-workspace.module.css` owns its canvas, hero, grid, and card styling across the page list, favorites workspace, and response picker. `PageSummaryCard` uses a non nested stretched link structure with an optional sibling `favoriteControl` slot (enabled on `My Pages` and `Favorites`, omitted on `ResponsePagePicker`).

- Register creator editor loaders by immutable template registry key, resolve renderer and pinned version before mounting, and pass the existing owner query through `editor/editor-context.ts`. Keep editors mounted behind the shared error state during failed background refreshes so retry preserves unsaved values.

- Group creator workspace files in `dashboard/`, page editing and preview orchestration in `editor/`, uploads in `media/`, private replies in `responses/`, and visitor interaction in `public/`. Keep their CSS modules beside their owners and import components directly.
- The public route handles locked projections before calling `renderPublicTemplate`; metadata uses `getPublicWebTemplate` and rendering uses the validated web implementation registry against the same pinned identity. Legacy omission requires a unique renderer/version match, and supplied invalid keys remain unavailable.
- Validate the public registry identity on the server, then pass only the selected presentation payload through `public-template-client-boundary.tsx`. Keep each key and version in its own literal `next/dynamic` client import with server rendering enabled. Keep the locked Secret Letter renderer lazy because the shared slug route serves other templates too.
- Choose Your Heart presentation lives in `src/templates/choose-your-heart/`; its `editor/` and `public/` adapters own requests, lifecycle, retry identity, and metrics. Pass typed values and callbacks across this boundary.
- Shared editor CSS and section navigation stay in `editor/`; response components import those owners directly. Do not duplicate styles or controls to make every folder independent.
- Section navigation composes shared Button and Next.js link appearance through the same static feature utility classes and canonical cn helper. Its CSS Module owns layout, icons, and Radix menu content, without shared control base or state overrides. Keep inclusive 56 rem menu and 72 rem tab spacing boundaries, and suppress control motion when reduced motion is requested.
- Editor shared Button/Card consumers use canonical styles or explicit utilities. Owner retry uses the primary Button directly; review Card layout and inclusive 72 rem width/40 rem height compact padding belong to its utility composition. Remaining native form classes and review content styles stay in the editor CSS Module.
- `editor/editor-tabs.tsx` owns the Radix wrapper used by Secret Letter navigation. `editor/editor-chart.tsx` owns the Recharts wrapper used by owner analytics. Both use `@repo/ui/lib/utils`; keep these client and chart dependencies in their feature rather than adding them to shared UI without another consumer.

- Browser endpoint modules in `api/` own lifecycle, questions, journeys, images, audio, public actions, private submissions, and analytics. `api/uploads.ts` shares source upload and checksum handling; `api/query-keys.ts` owns page query identity. Import these owners directly and keep client configuration and safe errors in `src/lib/api`. `list-pages.ts` retains its bounded cursor contract and TanStack Query signal support.

- `dashboard/dashboard-shell.tsx`, `dashboard/dashboard-sidebar.tsx`, `dashboard/dashboard-header.tsx`, and `dashboard/workspace-navigation.module.css` own the shared reference-based workspace chrome. Keep unavailable destinations labeled Coming soon; template search uses `q`, and the page list exposes status filters. Mobile navigation uses an accessible Radix dialog and the account footer uses a dropdown menu.
- Sidebar categories merge inactive descriptors from `@letterly/templates/category-definitions` with active category API results. Show inactive entries as Coming soon and link only categories returned as active by the API.
- `dashboard/dashboard-sidebar.tsx` links `Favorites` to `/dashboard/favorites` (no `Coming soon` badge, with compact vertical spacing inside `max-height: 48rem` keeping nav links at least 44px and free of overflow at `1440x768`), editor `.editorTopline` headers (`SecretLetterDraftEditor` and `ChooseYourHeartWorkspace`) mount `FavoriteToggleButton`, and `DeletePageControl` invalidates `favoriteKeys.all` on permanent page deletion.

- Keep initial public data in the server route and fetch it through the API with `cache: no-store`.
- Keep private and public letter content on the shared renderer model, with public data validated by the shared contracts.
- Keep GSAP effects progressive. Server rendered text must remain readable without JavaScript and with reduced motion enabled.
- Keep focus management, touch target sizing, keyboard access, and unavailable states at WCAG AA baseline.
- `editor/journey-editor-state.ts` derives clean values and refresh conflicts from query data and a local draft baseline. Keep dirty graph values until explicit reload; publish controls stay in this feature and are passed to the template editor as a presentation slot.
- Response dialogs restore focus in Radix `onCloseAutoFocus`, after the focus trap closes. The inbox supplies its response row or heading fallback; editor analytics restores its connected opener.
- Do not persist sessions, page data, or motion preference in local storage.
- Keep image bytes out of page Save requests. Use the API upload lifecycle and render only safe media paths returned by the API.
- Import editable image types and pure payload transformations from `media/image-editor-state.ts`. The upload component retains reconciliation and object URL lifecycle; `media/resilient-image-preview.tsx` owns preview fallback and bounded retry cleanup.
- Keep audio previews on the owner same-origin route and public playback manual/lazy; do not expose storage keys or request public audio before Play.
- Keep QR data derived only from the API canonical URL. Do not store QR assets or include passwords, tokens, or tracking values.
- Keep visitor response values in current page state only, retain an idempotency key for explicit retries, and never persist response content locally.
- Preserve dirty editor fields when question mutations advance the shared page content version, and announce owner mutation failures with an explicit retry action.
- Keep Choose Your Heart traversal and visitor responses in current page state only, retain one idempotency key for explicit retries, and never persist path or message content locally.

## Related specs

- [Authenticated Secret Letter draft loop](../../../../../docs/specs/0003-authenticated-secret-letter-draft-loop.md)
- [Public Secret Letter publishing](../../../../../docs/specs/0005-public-secret-letter-publishing.md)
- [Protected links and QR sharing](../../../../../docs/specs/0007-protected-links-and-qr-sharing.md)
- [Visitor responses and creator dashboard](../../../../../docs/specs/0008-visitor-responses-and-creator-dashboard.md)
- [Choose Your Heart template](../../../../../docs/specs/0010-choose-your-heart-template/index.md)
- [Shared page audio](../../../../../docs/specs/0017-shared-page-audio.md)

_Drafted by /sync from the introducing change, worth a quick human pass._
