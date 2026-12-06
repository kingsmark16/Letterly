# Web templates

## Overview

This area owns independent public and preview template implementations. Each
template keeps its renderer, styles, entry point, and template specific motion
close together. Templates consume validated render models from
`@letterly/templates` and do not own API calls, persistence, or authorization.

## Key files

| File | Owns |
| --- | --- |
| `secret-letter/renderer.tsx` | Shared public and private Secret Letter presentation and opening interaction |
| `secret-letter/renderer.module.css` | Secret Letter envelope, paper, responsive layout, and accessible visual states |
| `secret-letter/memory-gallery.tsx` | Accessible Secret Letter memory list, lazy images, and unavailable image state |
| `secret-letter/memory-gallery.module.css` | Scoped gallery layout, image, caption, and responsive styles |
| `secret-letter/message-pagination.ts` | Deterministic message pagination and measured page fitting |
| `secret-letter/message-reader.tsx` | Message page state, measured layout, readable fallback, and scoped text animation |
| `secret-letter/use-secret-letter-opening.ts` | Secret Letter envelope and locked prompt state, GSAP lifecycles, and focus transfer |
| `secret-letter/audio-player.tsx` | Manual owner/public audio playback controls and playing-state motion |
| `secret-letter/audio-player.module.css` | Secret Letter audio player, disc, progress, focus, and reduced-motion styles |
| `registration.ts` | Plain web descriptors derived from canonical identity, exact resolution, preview copy, and public metadata |
| `implementation-registry.ts` | Exact version validation and dispatch for editor, preview, and public component bindings |
| `thumbnails.tsx` | Typed lightweight thumbnail component registrations |
| `secret-letter/preview.tsx` and `secret-letter/thumbnail.tsx` | Sample letter and first section presentations, without feature forms |
| `choose-your-heart/preview.tsx` and `choose-your-heart/thumbnail.tsx` | Sample question and first section presentations |
| `secret-letter/index.ts` | Named template export used by routes and feature previews |
| `choose-your-heart/renderer.tsx` | Visitor traversal, progress, outcomes, and message interaction through typed adapter callbacks |
| `choose-your-heart/editor.tsx` | Controlled graph authoring, receiving values, callbacks, save state, and a lifecycle presentation slot |
| `birthday-wish/renderer.tsx` | Birthday Wish keepsake presentation, candle blowout ritual, and celebration fountain |
| `birthday-wish/realistic-cake-canvas.tsx` | Interactive 3D cake canvas, flame flickering, smoke physics, and particle fireworks |
| `birthday-wish/use-birthday-wish-opening.ts` | Candle blowout interaction hook, pure timer state, and focus transfer |
| `birthday-wish/preview.tsx` and `birthday-wish/thumbnail.tsx` | Centered Midnight Patisserie cake illustration and preview presentation |
| `anniversary-keepsake/renderer.tsx` | Anniversary Keepsake Moonlit Silver and Deep Indigo presentation, silk ribbon ritual, and pearl-white paginated letter |
| `anniversary-keepsake/ribbon-keepsake-cover.tsx` and `anniversary-keepsake/first-section.tsx` | Interactive ice-blue silk ribbon cover and celestial twin-rings editorial hero |
| `anniversary-keepsake/use-anniversary-keepsake-opening.ts` | Interruptible GSAP ribbon untie and re-tie hook, locked password focus, and heading focus transfer |
| `anniversary-keepsake/preview.tsx` and `anniversary-keepsake/thumbnail.tsx` | Moonlit Silver sample keepsake preview and catalog card thumbnail |
| `month-by-month/renderer.tsx` | Month by Month Frosted Eucalyptus and Deep Pine-Teal presentation, desk calendar page-turn ritual, and porcelain paginated letter |
| `month-by-month/calendar-cover-leaf.tsx` and `month-by-month/first-section.tsx` | Interactive brushed-silver binder calendar leaf cover with curled peel corner and botanical calendar editorial hero |
| `month-by-month/use-month-by-month-opening.ts` | Interruptible GSAP calendar turn and replay hook, locked password focus, and heading focus transfer |
| `month-by-month/preview.tsx` and `month-by-month/thumbnail.tsx` | Frosted Eucalyptus sample monthsary preview and miniature calendar catalog thumbnail |
| `pressed-note/renderer.tsx` | Pressed Note Sunlit Sage and Cotton Linen presentation, embossed wax-seal pocket-envelope ritual, and cotton paginated letter |
| `pressed-note/sealed-pocket-cover.tsx` and `pressed-note/first-section.tsx` | Interactive embossed botanical seal pocket cover and pressed-cotton editorial hero |
| `pressed-note/use-pressed-note-opening.ts` | Interruptible GSAP seal-break and tuck-back hook, locked password focus, and heading focus transfer |
| `pressed-note/preview.tsx` and `pressed-note/thumbnail.tsx` | Sunlit Sage sample thank-you preview and miniature pocket-envelope catalog thumbnail |
| `golden-tribute/renderer.tsx` | Golden Tribute Gilded Amber and Warm Parchment presentation, brass bookmark clasp folio ritual, and ivory paginated letter |
| `golden-tribute/clasped-folio-cover.tsx` and `golden-tribute/first-section.tsx` | Interactive clothbound espresso-bronze folio cover with brass bookmark clasp and bookplate editorial hero |
| `golden-tribute/use-golden-tribute-opening.ts` | Interruptible GSAP clasp-open and folio-close hook, locked password focus, and heading focus transfer |
| `golden-tribute/preview.tsx` and `golden-tribute/thumbnail.tsx` | Gilded Amber sample appreciation preview and miniature dedication folio catalog thumbnail |

## Conventions

- Keep the YouTube browser interfaces and shared SDK script lifecycle in `secret-letter/youtube-iframe-api.ts`. The player owns when the loader runs, playback state, and presentation. Importing the loader module performs no provider request; its caller still governs activation.

- Keep public content server rendered and readable without JavaScript, GSAP,
  music, video, or 3D.
- Keep Secret Letter memory markup and gallery-only styles in
  `secret-letter/memory-gallery.tsx` and
  `secret-letter/memory-gallery.module.css`. The renderer maps validated
  content, owns failed-image state, and coordinates gallery reveal motion.
- Keep page splitting and measured fitting algorithms in
  `secret-letter/message-pagination.ts`; the utility receives the DOM
  measurement element. `SecretLetterMessageReader` owns the ResizeObserver
  lifecycle, page state, accessible pagination, and text animation, with its
  GSAP lifecycle scoped to the reader element.
- Keep envelope opening and locked prompt state, transitions, and focus handling
  in `secret-letter/use-secret-letter-opening.ts`. The renderer owns the
  corresponding semantic controls and content composition.
- Keep template specific motion inside the template folder. Scope GSAP to the
  renderer root, clean it up on unmount, and respect reduced motion.
- Keep audio optional and playback user initiated. Uploaded audio loads only
  after Play. An active saved YouTube source preloads its hidden player before
  Play, so show the provider contact disclosure beside the public opener and
  keep the iframe `aria-hidden` and `inert`. Keep vinyl controls keyboard
  accessible and playing-state decoration safe under reduced motion.
- Render user content as text. Use only safe media paths and preserve explicit
  image dimensions, lazy loading, captions, and unavailable states.
- Keep template code independent from generic page feature components. Update
  the template entry point and its owning route or feature import together.
- Template editors receive typed values and callbacks; keep API clients, query state, version conflicts, and publishing in the owning pages adapter. The Choose Your Heart editor has no persistence or query imports.
- Public template renderers receive submission state and callbacks. Keep validation, retry keys, query mutations, and metrics transport in the owning public pages adapter.
- Resolve web presentations with category, template, and immutable version whenever available. Legacy key or key/version inputs are accepted only when uniquely resolvable; never render an unknown identity as Secret Letter. Add metadata and typed preview, thumbnail, and public adapter registrations together.
- Editor, preview, and public bindings declare their own registry key, version, and implementation. `createWebTemplateImplementationRegistry` validates complete canonical coverage through the shared exact registry helper and resolves metadata plus implementation together. Keep literal dynamic imports at their call sites. Known ambiguous preview families must remain unavailable instead of entering catalog fallback.
- Web ESLint rejects template imports from features, browser API clients, TanStack Query, and the database package.
- Follow `apps/web/design.md`, the relevant template spec, WCAG AA, and the
  shared `SecretLetterRenderModel` contract.

## Related specs

- [Secret Letter cinematic presentation redesign](../../../../docs/specs/0013-secret-letter-cinematic-redesign.md)
- [Public Secret Letter publishing](../../../../docs/specs/0005-public-secret-letter-publishing.md)
- [Shared page audio](../../../../docs/specs/0017-shared-page-audio.md)
- [YouTube music links](../../../../docs/specs/0020-youtube-music-links.md)
- [Birthday Wish template](../../../../docs/specs/0025-birthday-wish-template.md)
- [Anniversary Keepsake template](../../../../docs/specs/0026-anniversary-keepsake-template.md)
- [Month by Month template](../../../../docs/specs/0027-month-by-month-template.md)
- [Pressed Note template](../../../../docs/specs/0028-pressed-note-template.md)
- [Golden Tribute template](../../../../docs/specs/0029-golden-tribute-template.md)

_Drafted by /sync from the introducing change, worth a quick human pass._
