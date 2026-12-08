# Scope: Letterly Confession Platform

Letterly lets an authenticated creator build and share a private or public confession page. The first release supports users of any age and contains only the Confession category.

The first release has exactly two templates, Secret Letter and Choose Your Heart. The first launch is a private beta. The main success measure is that a creator publishes and shares a first page.

**Build approach:** Tracer Bullet (prove one narrow real path through the database, API, interface, and user experience before adding breadth).
**Workflow:** GA (run `/architect`, `/develop`, `/check verify`, `/test`, `/check review`, `/document`, and `/sync` in that order for each meaningful feature).

_Every box is a suggested next action. You can skip a check when you understand the tradeoff. A load bearing design decision should still be written in a spec before coding it._

## At a glance

| #   | Feature                                            | Phase         | Status      |
| --- | -------------------------------------------------- | ------------- | ----------- |
| 1   | Stack and architecture                             | Foundation    | done        |
| 2   | Coding standards and tooling                       | Foundation    | done        |
| 3   | Data model                                         | Foundation    | done        |
| 4   | Design system and UI foundation                    | Foundation    | done        |
| 5   | Authenticated Secret Letter draft loop             | Slice 1       | done        |
| 6   | Public Secret Letter publishing                    | Slice 2       | done        |
| 7   | Secret Letter media                                | Slice 3       | done        |
| 8   | Protected links and QR sharing                     | Slice 4       | done        |
| 9   | Visitor responses and creator dashboard            | Slice 5       | done        |
| 10  | Choose Your Heart template                         | Slice 6       | done        |
| 11  | Launch hardening and administration                | Slice 7       | done        |
| 12  | Guided question builder and branching              | Slice 8       | done        |
| 13  | Linear Secret Letter question builder              | Slice 9       | done        |
| 14  | Shared page audio                                  | Slice 10      | done        |
| 15  | Romantic glass Secret Letter presentation          | Slice 10      | existing    |
| 16  | Response notifications                             | Slice 11      | dropped     |
| 17  | Email password verification and recovery           | Cross cutting | superseded  |
| 18  | Dashboard overview redesign                        | Enhancement   | done        |
| 19  | YouTube music links                                | Slice 12      | done        |
| 20  | Repository organization and template extensibility | Cross cutting | done        |
| 21  | Development, staging, and production deployment    | Cross cutting | in-progress |
| 22  | OAuth only authentication                          | Cross cutting | done        |
| 23  | Birthday Wish template                             | Slice 13      | done        |
| 24  | Admin operations console                           | Enhancement   | done        |
| 25  | Anniversary Keepsake template                      | Slice 14      | done        |
| 26  | Month by Month template                            | Slice 15      | done        |
| 27  | Pressed Note template                              | Slice 16      | done        |
| 28  | Golden Tribute template                            | Slice 17      | done        |
| 29  | Workspace Favorites                                | Slice 18      | done        |

## Foundations

### 1. Stack and architecture, done

Choose the technical structure and create a runnable project skeleton for the web application, API, shared contracts, database access, and local development.

**Done when:** the architecture is recorded in a spec, the project scaffold boots locally, and the empty web and API applications pass their first build.

- [x] Decide the stack and architecture: `/architect stack and architecture`
- [x] Scaffold from the decision: `/develop stack and architecture`
- [x] Verify it: `/check verify stack and architecture`
- [x] Test it: `/test stack and architecture`
- [x] Review it: `/check review stack and architecture`
- [x] Document it: `/document stack and architecture`
- [x] Sync it: `/sync`

Spec [0001](../specs/0001-stack-and-architecture.md) · code in `apps/`, `packages/`, `.github/workflows/ci.yml`

### 2. Coding standards and tooling, done

Capture conventions from the real scaffold and install the tools that keep later code consistent and easy to review.

**Done when:** the project guidance describes the actual codebase, and formatting, linting, type checking, tests, and the selected Git checks have clear commands.

- [x] Capture conventions and tooling: `/audit`
- [x] Establish lint, type check, test, build, and CI commands

### 3. Data model, done

Define the core relational entities and template content boundaries that support creators, categories, templates, pages, media, and responses.

**Done when:** the data model records ownership, lifecycle, template versioning, privacy boundaries, and safe deletion behavior without requiring a redesign for the two launch templates.

- [x] Design the data model (spec): `/architect data model`
- [x] Build it: `/develop data model`
  - [x] Add the shared template registry, catalog seed, creator owned pages, slug reservations, lifecycle, and safe public projection. Covers AC-1 through AC-7 and AC-13.
  - [x] Add creator owned media records, attachment rules, processing states, variants, and safe cleanup boundaries. Covers AC-2, AC-8, and AC-15.
  - [x] Add ordered branching questions, visitor submissions, answers, separate messages, response ownership, and destructive edit rules. Covers AC-9 through AC-11 and AC-14.
  - [x] Add encrypted page passwords, Redis proof contracts, rate limits, report records, and privacy boundaries for users of any age. Covers AC-12, AC-13, AC-15, and AC-16.
  - [x] Validate migrations, constraints, registry compatibility, transaction boundaries, and failure behavior against the complete model. Covers AC-1 through AC-16.
- [x] Verify it: `/check verify data model`
- [x] Test it: `/test data model`
- [x] Review it (fresh model): `/check review data model`
- [x] Document it: `/document data model`
- [x] Sync durable context: `/sync`

Spec [0002](../specs/0002-data-model/index.md) · code in `packages/database/`, `packages/templates/`, and `apps/api/src/modules/catalog/`

### 4. Design system and UI foundation, done

Define the visual language, accessible layout rules, responsive behavior, and reusable interface pieces used by the dashboard, editor, and public pages.

**Done when:** the design rules cover typography, color, spacing, focus states, keyboard use, reduced motion, empty states, errors, and the first reusable components.

- [x] Design the UI foundation (spec): `/architect design system and UI foundation`
- [x] Build it: `/develop design system and UI foundation`
  - [x] Establish the shared token stylesheet, package export, Tailwind mapping, and licensed local fonts. Covers AC-1 and AC-6.
  - [x] Build the accessible primitives, state matrix, native dialog contract, CSS Module boundary, and package tests. Covers AC-2 through AC-4.
  - [x] Migrate the landing proof while preserving catalog routes, schemas, server rendering, cache behavior, metadata, and recovery states. Covers AC-5 and AC-9.
  - [x] Add dashboard, editor, and public template compatibility checks, then complete responsive, accessibility, reduced motion, and boundary enforcement coverage. Covers AC-7, AC-8, and AC-10.
- [x] Verify it: `/check verify design system and UI foundation`
- [x] Test it: `/test design system and UI foundation`
- [x] Review it (fresh model): `/check review design system and UI foundation`
- [x] Document it: `/document design system and UI foundation`
- [x] Sync durable context: `/sync`

Spec [0009](../specs/0009-design-system-ui-foundation/index.md) · code in `packages/ui/`, `apps/web/src/app/`, and `apps/web/src/`

## Slice 1: Authenticated Secret Letter draft loop

### 5. Authenticated Secret Letter draft loop, done

Create the first thin real path through the system. A creator signs in, chooses Confession and Secret Letter, enters a small message, saves a draft, and sees that draft in the creator dashboard.

**Done when:** a real authenticated user can create, save, reopen, and delete a Secret Letter draft through the web interface, with data persisted by the API and database.

- [x] Design the first vertical slice (spec): `/architect authenticated Secret Letter draft loop`
- [x] Build it: `/develop authenticated Secret Letter draft loop`
  - [x] Add shared contracts, private client data infrastructure, and authenticated create and save API behavior. Covers AC-1 through AC-4 and AC-8 through AC-10.
  - [x] Build safe OAuth continuation and the accessible Secret Letter editor. Covers AC-1 through AC-4, AC-6, and AC-8 through AC-10.
  - [x] Build private dashboard listing, reopening, and permanent deletion. Covers AC-5 through AC-10.
  - [x] Complete real failure, privacy, accessibility, and integration coverage. Focused HTTP, mocked browser, and the gated real-session, real-database path now cover the draft loop against an isolated Neon test branch. Covers AC-1 through AC-10.
- [x] Verify it: `/check verify authenticated Secret Letter draft loop`
- [x] Test it: `/test authenticated Secret Letter draft loop`
- [x] Review it (fresh model): `/check review authenticated Secret Letter draft loop`
- [x] Document it: `/document authenticated Secret Letter draft loop`
- [x] Sync durable context: `/sync`

Spec [0003](../specs/0003-authenticated-secret-letter-draft-loop.md) · code in `apps/api/src/modules/auth/`, `apps/api/src/modules/pages/`, and `apps/web/src/features/pages/`

## Slice 2: Public Secret Letter publishing

### 6. Public Secret Letter publishing, done

Allow a creator to preview a draft, choose a random or custom slug, publish it, and open the same Secret Letter through a public URL.

**Done when:** only a page owner can publish or unpublish a page, an active published page renders for an anonymous visitor, unavailable pages return a safe state, and public pages have correct metadata.

- [x] Design public publishing: `/architect public Secret Letter publishing`
- [x] Build it: `/develop public Secret Letter publishing`
  - [x] Add shared publish, unpublish, slug change, and public projection contracts, plus slug normalization and stable public error codes. Covers AC-1, AC-2, AC-6, AC-7, AC-8, and AC-14.
  - [x] Implement transactional owner lifecycle commands, public reads, rate limits, safe projections, and deletion reservation handling. Covers AC-1 through AC-7 and AC-12 through AC-15.
  - [x] Build the private preview, creator publish review, lifecycle controls, public server-rendered route, and safe metadata. Covers AC-1 through AC-9, AC-11, AC-12, and AC-15.
  - [x] Add the progressive GSAP Secret Letter motion layer with reduced-motion and no-JavaScript fallbacks. Covers AC-9 through AC-11.
  - [x] Complete unit, API integration, and browser journey coverage for publishing, privacy, failures, concurrency, deletion, metadata, and animation resilience. Covers AC-1 through AC-15.
- [x] Verify it: `/check verify public Secret Letter publishing`
- [x] Test it: `/test public Secret Letter publishing`
- [x] Review it (fresh model): `/check review public Secret Letter publishing`
- [x] Document it: `/document public Secret Letter publishing`
- [x] Sync durable context: `/sync`

Spec [0005](../specs/0005-public-secret-letter-publishing.md) · code in `apps/api/src/modules/pages/`, `apps/api/src/infrastructure/http/rate-limit.service.ts`, `apps/web/src/app/p/`, `apps/web/src/features/pages/`, and `packages/contracts/`

## Slice 3: Secret Letter media

### 7. Secret Letter media, done

Add optional creator owned images to Secret Letter pages. The browser uploads directly to private storage, while the API verifies, sanitizes, and controls each image before it can be saved or published.

**Done when:** an owner can upload, verify, sanitize, reorder, caption, replace, remove, save, and preview up to ten images, and an anonymous visitor can read all saved images inline on the public page without exposing private storage details.

- [x] Design Secret Letter media: `/architect Secret Letter media`
- [x] Build it: `/develop Secret Letter media`
  - [x] Add PageImage and MediaCleanup persistence, shared contracts, exact media limits, replacement rules, and safe ownership boundaries.
  - [x] Build direct private storage upload, retry and remove lifecycle, checksum verification, image sanitization, output limits, and recoverable processing failures.
  - [x] Extend page Save, owner recovery, ordering, captions, replacement, removal, and private media delivery.
  - [x] Add public inline image delivery, publication checks, rate limits, safe unavailable responses, and the creator upload editor.
  - [x] Add scheduled cleanup, concurrency protection, failure recovery, and complete API and browser coverage.
- [x] Verify it: `/check verify Secret Letter media`
- [x] Test it: `/test Secret Letter media`
- [x] Review it (fresh model): `/check review Secret Letter media`
- [x] Document it: `/document Secret Letter media`
- [x] Sync durable context: `/sync`

Spec [0006](../specs/0006-secret-letter-media.md)

## Slice 4: Protected links and QR sharing

### 8. Protected links and QR sharing, done

Let creators protect a published page with a password and share its canonical public URL through a QR code.

**Done when:** a locked page does not reveal confession content, an incorrect password is handled safely, a correct password unlocks only that page for a short time, and the QR code encodes the canonical URL without including the password.

- [x] Design protected links and QR sharing: `/architect protected links and QR sharing`
- [x] Build it: `/develop protected links and QR sharing`
  - [x] Add the owner canonical URL contract, draft only slug edits, published slug locking, production HTTPS validation, and exact public privacy headers. Covers AC-2, AC-4, AC-8, and AC-9.
  - [x] Build the responsive owner sharing panel with browser generated SVG QR, download, copy fallback, accessibility, and failure states. Covers AC-1, AC-3, AC-5, AC-10, and AC-11.
  - [x] Verify the existing password, unlock proof, revocation, visitor identity, ownership, and rate limit boundaries through the QR path. Covers AC-6, AC-7, and AC-12.
  - [x] Add unit, API integration, and Playwright coverage for QR content, lifecycle, privacy, authorization, and fallback behavior. Covers AC-1 through AC-12.
- [x] Verify it: `/check verify protected links and QR sharing`
- [x] Test it: `/test protected links and QR sharing`
- [x] Review it (fresh model): `/check review protected links and QR sharing`
- [x] Document it: `/document protected links and QR sharing`
- [x] Sync durable context: `/sync`

Spec [0007](../specs/0007-protected-links-and-qr-sharing.md) · code in `apps/api/src/modules/pages/`, `apps/web/src/features/pages/`, and `packages/contracts/`

## Slice 5: Visitor responses and creator dashboard

### 9. Visitor responses and creator dashboard, done

Add an optional private response form for supported pages and show submitted responses only to the page creator.

**Done when:** a visitor can submit a validated response, rate limits and duplicate protection work, the creator can read response status in the dashboard, and no visitor response is exposed to another creator or anonymous visitor.

- [x] Design visitor responses and the creator dashboard: `/architect visitor responses and creator dashboard`
- [x] Build it: `/develop visitor responses and creator dashboard`
  - [x] Add the response settings, public response contract, tombstone migration, and stable answer ordering. Covers AC-1, AC-2, AC-6, AC-8, AC-9, AC-11, and AC-18.
  - [x] Complete the API submission transaction, same origin proxy, unlock version check, rate limits, idempotency, ownership, and creator response operations. Covers AC-4 through AC-13 and AC-18.
  - [x] Build minimal question authoring, the visitor response form, and the responsive per page creator dashboard. Covers AC-3, AC-14, AC-15, and AC-17.
  - [x] Add unit, API integration, and Playwright coverage for lifecycle, privacy, concurrency, accessibility, and cross creator isolation. Covers AC-4 through AC-18.
- [x] Verify it: `/check verify visitor responses and creator dashboard`
- [x] Test it: `/test visitor responses and creator dashboard`
- [x] Review it (fresh model): `/check review visitor responses and creator dashboard`
- [x] Document it: `/document visitor responses and creator dashboard`
- [x] Sync durable context: `/sync`

Spec [0008](../specs/0008-visitor-responses-and-creator-dashboard.md) · code in `apps/api/src/modules/pages/`, `apps/web/src/app/p/`, `apps/web/src/features/pages/`, `packages/contracts/`, and `packages/database/`

## Slice 6: Choose Your Heart template

### 10. Choose Your Heart template, done

Build the second launch template as an independent template with its own question schema, editor, renderer, progress experience, and private response flow.

**Done when:** a creator can create and publish a Choose Your Heart page, a visitor can complete its supported question flow, and the two templates remain independently validated and rendered.

- [x] Design Choose Your Heart: `/architect Choose Your Heart template`
- [x] Build it: `/develop Choose Your Heart template`
  - [x] Data and registry foundation, immutable revisions, starter graph, and lifecycle integration, AC-1, AC-4, AC-5, AC-6, AC-10
  - [x] Graph contracts, validation, owner API, version conflicts, and authorization, AC-2, AC-4, AC-5, AC-11
  - [x] Creator editor with explicit saves, validation feedback, and accessible controls, AC-3, AC-4, AC-14
  - [x] Public projection, visitor journey, result flow, private submissions, protection, and metadata, AC-7 through AC-16
  - [x] Metrics, privacy checks, unit tests, integration tests, and browser journeys, AC-17, AC-18
- [x] Verify it: `/check verify Choose Your Heart template`
- [x] Test it: `/test Choose Your Heart template`
- [x] Review it (fresh model): `/check review Choose Your Heart template`
- [x] Document it: `/document Choose Your Heart template`
- [x] Sync durable context: `/sync`

Spec [0010](../specs/0010-choose-your-heart-template/index.md) · code in `apps/api/src/modules/pages/`, `apps/web/src/app/p/`, `apps/web/src/features/pages/`, `packages/contracts/`, `packages/templates/`, and `packages/database/`

## Slice 7: Launch hardening and administration

### 11. Launch hardening and administration, done

Prepare the private beta with moderation controls, user and page disabling, reports, audit records, security review, accessibility review, backups, policies, and production monitoring.

**Done when:** abusive or invalid content can be disabled, sensitive data is protected by documented authorization rules, critical flows have automated coverage, recovery and privacy policies are documented, and staging sign off is complete.

- [x] Design launch hardening and administration (spec): `/architect launch hardening and administration`
- [x] Build it: `/develop launch hardening and administration`
  - [x] Add moderation state, appeals, idempotency records, retention claims, audit records, migrations, and safe contracts. Covers AC-1, AC-2, AC-6, AC-9, AC-10, AC-13, and AC-16.
  - [x] Add bootstrap, Better Auth disabled session handling, administrator guard, CSRF and trusted origin checks, public availability predicate, rate limits, and protected API routes. Covers AC-1, AC-3, and AC-8 through AC-13 and AC-15.
  - [x] Build the public report form and responsive administrator queue, detail, actions, appeals, audit view, privacy states, and accessible recovery behavior. Covers AC-4, AC-5, AC-7, AC-9, AC-12, AC-14, and AC-15.
  - [x] Add Sentry redaction, safe metrics and logs, retention worker recovery, Neon restore drill, policy evidence, and complete unit, API, concurrency, and Playwright coverage. Covers AC-16 through AC-20.
- [x] Verify it: `/check verify launch hardening and administration`
- [x] Test it: `/test launch hardening and administration`
- [x] Review it (fresh model): `/check review launch hardening and administration`
- [x] Document it: `/document launch hardening and administration`
- [x] Sync durable context: `/sync`

Spec [0011](../specs/0011-launch-hardening-and-administration/index.md)

## Slice 8: Guided question builder and branching

### 12. Guided question builder and branching, done

Make question authoring understandable without exposing internal keys, numeric order, or graph ids. Simple journeys follow the question list, while creators can send an answer to a named question or finish the journey.

**Done when:** an owner can create and reorder questions with guided cards, save readable destinations, publish an explicit finish path, and a visitor reaches the private response area with existing privacy and response protections intact.

- [x] Design guided question builder and branching (spec): `/architect guided question builder and branching`
  - [x] Build it: `/develop guided question builder and branching`
  - [x] Add finish flags, safe defaults, shared contracts, and public projection fields. Covers AC-4, AC-5, and AC-11.
  - [x] Update graph validation, owner question mutations, deletion protection, and visitor submission traversal. Covers AC-3, AC-4, AC-5, AC-8, and AC-10.
  - [x] Build guided question cards, readable destinations, path preview, reorder notice, empty examples, and recoverable saves. Covers AC-1, AC-2, AC-6, AC-7, AC-9, and AC-12.
  - [x] Add visitor finish state and complete API and browser coverage. Covers AC-4, AC-10, AC-11, AC-12, and AC-13.
- [x] Verify it: `/check verify guided question builder and branching`
- [x] Test it: `/test guided question builder and branching`
- [x] Review it (fresh model): `/check review guided question builder and branching`
- [x] Document it: `/document guided question builder and branching`
- [x] Sync durable context: `/sync`

Spec [0014](../specs/0014-guided-question-builder.md) · code in `apps/api/src/modules/pages/`, `apps/web/src/features/pages/`, `packages/contracts/`, and `packages/database/`

## Slice 9: Linear Secret Letter question builder

### 13. Linear Secret Letter question builder, done

Replace the Secret Letter graph editor with a simple ordered list. Creators add, edit, delete, and reorder questions. Visitors answer the questions in that saved order. Secret Letter responses enable automatically when a question exists, and the independent response disable control is removed. Choose Your Heart keeps its independent branching journey.

**Done when:** a creator can manage a clear ordered question list with keyboard and drag controls, the order persists through the API and database, a visitor always receives the same sequential question order without branch controls, and public response availability agrees with the current question count.

- [x] Design the linear question builder (spec): `/architect linear question builder`
- [x] Build it: `/develop linear question builder`
  - [x] Replace question contracts and persistence writes with generated keys, linear ordering, and legacy branch clearing. Covers AC-2, AC-5, and AC-6.
  - [x] Add locked bulk reorder validation and the owner API and browser operation. Covers AC-3, AC-4, and AC-8.
  - [x] Replace the graph editor with an accessible ordered list and sequential visitor validation. Covers AC-1, AC-5, AC-7, and AC-8.
  - [x] Update API and desktop and mobile browser regression coverage. Covers AC-4, AC-6, AC-7, and AC-9.
- [x] Verify it: `/check verify linear question builder`
- [x] Test it: `/test linear question builder`
- [x] Review it (fresh model): `/check review linear question builder`
- [x] Document it: `/document linear question builder`
- [x] Build it: `/develop linear question builder review fixes`
  - [x] Make Secret Letter contracts canonical and preserve Choose Your Heart settings. Covers AC-2, AC-5, and AC-6.
  - [x] Derive response availability from valid questions in public reads and locked submissions, with the existing security boundaries. Covers AC-7 and AC-10.
  - [x] Update owner readiness UI and finish creator notes, explicit Continue navigation, no change reorder, and creator mutation limits. Covers AC-3, AC-4, AC-5, AC-8, and AC-9.
  - [x] Add regression coverage for final question deletion, stale forms, stored messages, compatibility, and owner and public agreement. Covers AC-1 through AC-11.
- [x] Verify it: `/check verify linear question builder review fixes`
- [x] Test it: `/test linear question builder review fixes`
- [x] Review it (fresh model): `/check review linear question builder review fixes`
- [x] Document it: `/document linear question builder review fixes`
- [x] Sync durable context: `/sync`

Spec [0015](../specs/0015-linear-question-builder.md) · code in `apps/api/src/modules/pages/`, `apps/web/src/features/pages/`, and `packages/contracts/`

## Slice 10: Shared page audio

### 14. Shared page audio, done

Let a creator attach one private, creator owned or properly licensed MP3 or M4A track to a page. Secret Letter is the first template to expose upload and manual playback, while future templates can use the same secure audio capability.

**Done when:** an owner can safely upload, verify, preview, replace, or remove one track, and eligible visitors can manually play it through private range delivery without bypassing page lifecycle or password protection.

- [x] Design the shared page audio capability (spec): `/architect shared page audio`
- [x] Build it: `/develop shared page audio`
  - [x] Add page audio records, lifecycle, cleanup, and migration rules. Covers AC-1, AC-3, AC-5, AC-6, and AC-11.
  - [x] Build private upload, verification, owner and public range delivery, and password protection. Covers AC-4, AC-8, AC-9, and AC-10.
  - [x] Add contracts, template capability, creator upload experience, and Secret Letter player. Covers AC-2, AC-6, AC-7, and AC-12.
  - [x] Add focused migration, API, privacy, accessibility, and browser coverage. Covers AC-13.
- [x] Verify it: `/check verify shared page audio`
- [x] Test it: `/test shared page audio`
- [x] Review it: `/check review shared page audio`
- [x] Document it: `/document shared page audio`
- [x] Sync durable context: `/sync`

Spec [0017](../specs/0017-shared-page-audio.md)

### 15. Romantic glass Secret Letter presentation, existing

The shipped Secret Letter public and preview renderer uses the accepted romantic glass presentation. Existing content, privacy, password, response, and accessibility behavior remain unchanged.

Spec [0016](../specs/0016-romantic-glass-secret-letter.md) · code in `apps/web/src/templates/secret-letter/`, `apps/web/src/features/pages/`, and `apps/web/src/app/p/`

## Slice 11: Response notifications

### 16. Response notifications, dropped · needs a decision

Let creators choose a safe way to learn that a new private response arrived without exposing response content in the notification.

**Done when:** the product has a decided email or push notification path that is safe, retryable, preference aware, and keeps response text out of notification payloads.

- [ ] Design response notifications (spec): `/architect response notifications`

## Cross cutting: Authentication

### 17. Email password verification and recovery, superseded

Extend the existing Better Auth email and password flow with email verification, email only password recovery, secure validation, route specific rate limits, safe errors, and server side Resend delivery while keeping Google and Facebook sign in unchanged.

**Done when:** a new credential account verifies its email before sign in, an eligible user can reset a password by email with every active session revoked, OAuth only users cannot enter the credential reset flow, provider and rate limit failures remain safe, and the complete lifecycle has API, browser, accessibility, and documentation coverage.

**Source:** from spec 0018

- [x] Design email password verification and recovery (spec): /architect email password verification and recovery
- [x] Build it: /develop email password verification and recovery
  - [x] Add shared six through 128 password validation, Better Auth verification and reset behavior, Resend delivery, and the credential eligibility guard. Covers AC 2 through AC 8 and AC 12.
  - [x] Add fixed callback destinations, generic public errors, HMAC backed route limits, Redis fail closed behavior, and token URL hygiene. Covers AC 6, AC 9 through AC 12.
  - [x] Extend the existing Letterly auth UI with verification, resend, forgot password, reset password, confirmation matching, accessible states, and OAuth regression protection. Covers AC 1, AC 2, AC 5 through AC 8, and AC 13.
  - [x] Complete unit, API integration, browser, provider failure, email content, rate limit, redirect, and session revocation coverage. Covers AC 1 through AC 13.
- [x] Verify it: /check verify email password verification and recovery
- [x] Test it: /test email password verification and recovery
- [x] Review it (inline fallback; no contrasting reviewer tool available): /check review email password verification and recovery
- [x] Document it: /document email password verification and recovery
- [x] Sync durable context: /sync

### 22. OAuth only authentication, done

Keep Google and Facebook sign in and account creation, and remove email and password sign in, sign up, verification, and recovery from every environment. Preserve existing account records without a database migration; password only users need an already linked OAuth provider to continue.

**Done when:** the web app and API expose OAuth only, auth email delivery and its Resend configuration are removed, and existing database records remain unchanged.

- [x] Design it (spec): `/architect OAuth only authentication` · [0024](../specs/0024-oauth-only-authentication.md)
- [x] Build it: `/develop OAuth only authentication`
  - [x] Disable credential endpoints at the API boundary and retain OAuth, sessions, sign out, cookies, and data access. Covers AC-2 through AC-4 and AC-7.
  - [x] Remove credential and recovery forms, routes, mail delivery, shared credential contracts, and reset-token handling. Covers AC-1, AC-3, and AC-5.
  - [x] Remove Resend and credential feature configuration and update current documentation and context. Covers AC-6 and AC-8.
- [x] Verify it: `/check verify OAuth only authentication` (live OAuth sign in verified on staging during Feature 24 verification; retired credential routes, Better Auth disable options, and config absence verified)
- [x] Test it: `/test OAuth only authentication` (28 API auth unit tests covering all retired credential paths, normalization, malformed paths, and `emailAndPassword.enabled = false` across all runtimes, plus 128 web unit tests and `pnpm check:commit` passing)
- [x] Review it: `/check review OAuth only authentication` (GPT-5 independent review recorded at [the 2026-10-15 findings report](../reviews/2026-10-15-codex-staging-disable-email-password-auth.md))
- [x] Document it: `/document OAuth only authentication`
- [x] Sync durable context: `/sync`

Feature 22 supersedes the credential authentication behavior delivered under feature 17. Its completed implementation history is retained above.

## Enhancement: Dashboard overview

### 18. Dashboard overview redesign, done

Refine the authenticated dashboard overview so the first viewport helps a creator continue an existing page or start a new one, while preserving the current private data flow and route behavior.

**Done when:** the overview is compact, uses the existing romantic Letterly design system, removes decorative border noise, keeps real page and response actions working, respects responsive and accessibility requirements, and passes the full quality workflow.

- [x] Design dashboard overview redesign: `/architect dashboard overview redesign`
- [x] Build it: `/develop dashboard overview redesign`
  - [x] Preserve the current session, page, response, catalog, error, and recovery contracts. Covers AC-1, AC-3, AC-4, and AC-6.
  - [x] Build the compact Tailwind and shadcn overview with selective borders, concise copy, real routes, and no fabricated metrics. Covers AC-2, AC-5, AC-7, and AC-12.
  - [x] Add scoped reduced motion GSAP enhancement and preserve responsive shell behavior without adding new dependencies or storage. Covers AC-8, AC-9, and AC-10.
  - [x] Complete browser state coverage, keyboard and contrast checks, design guideline review, and no overflow verification. Covers AC-9, AC-11, and AC-12.
- [x] Verify it: `/check verify dashboard overview redesign`
- [x] Test it: `/test dashboard overview redesign`
- [x] Review it (fresh model): `/check review dashboard overview redesign`
- [x] Document it: `/document dashboard overview redesign`
- [x] Sync durable context: `/sync`

Spec [0019](../specs/0019-dashboard-overview-redesign.md) · code in `apps/web/src/features/pages/` and `apps/web/e2e/`

## Slice 12: YouTube music links

### 19. YouTube music links, done

Let creators choose a YouTube link or an MP3 or M4A upload for a page's single music slot. Recipients use the existing vinyl controls with a hidden YouTube player preloaded when active and a disclosure beside the public opener.

**Done when:** creators can attach, retry, remove, and play one verified YouTube source or uploaded track; ownership and password gates hold; the Music editor remains responsive; and the complete GA quality workflow passes.

- [x] Design YouTube music links (spec): `/architect YouTube music links`
- [x] Build it: `/develop YouTube music links`
  - [x] Add the link record, exclusive source slot, metadata cache, and one verified watch link path through the owner and public player. Covers AC-1, AC-2, AC-3, AC-5, AC-6, AC-7, and AC-10.
  - [x] Complete URL validation, expiry, rate and quota failures, idempotent Retry, and source recovery after reload. Covers AC-3, AC-4, and AC-9.
  - [x] Integrate the Music editor, preview, hidden preloaded YouTube player, custom controls, responsive layout, public preload disclosure, and hidden-frame accessibility isolation. Covers AC-5, AC-6, and AC-8.
  - [x] Verify mutation races, protected projections, API key isolation, upload regression, and staged configuration and enablement. Covers AC-1 through AC-10.
- [x] Verify it: `/check verify YouTube music links` (CI browser and API end-to-end coverage passed)
- [x] Test it: `/test YouTube music links` (CI passed)
- [x] Review it (skipped at your direction): `/check review YouTube music links`
- [x] Document it: `/document YouTube music links`
- [x] Sync it: `/sync`

Spec [0020](../specs/0020-youtube-music-links.md)

## Repository maintenance

### 20. Repository organization and template extensibility, done

You can add categories and retained template versions through explicit registrations and safe scaffolding. Feature code owns its operations, shared packages own reusable contracts and controls, and the repository has consistent configuration and current contributor guidance. This is the continuing repository review and restructuring authorized for automatic implementation, including the final Next.js route tree migration required by the blueprint.

**Done when:** every requirement and original finding in spec 0022 is reconciled against current source and verification evidence, adding a template version preserves saved page behavior, category/template contribution paths are documented, shared primitives have one owner, the route tree and proxy follow the blueprint's `apps/web/src` layout without changing routes or behavior, and launch behavior passes the applicable gates. The completion audit retains all outstanding requirements rather than substituting the finished milestones for the whole objective.

- [x] Design it: repository structure, identity invariants, safe scaffolding, and retained template version decisions are recorded.
- [x] Build it: `/develop repository structure`
  - [x] Implement retained version registration, provisioning, scaffolding, and isolated API/web coexistence proofs.
  - [x] Move browser endpoint ownership into features, propagate read cancellation, and align API compiler/lint configuration with shared packages.
  - [x] Complete canonical shared UI ownership and Tailwind migration, preserving accessible contracts and performance budgets. Button/Card/Link/Container/Stack/Input/Textarea/Field/IconButton/Status/Dialog, generator configuration, and token adapters are implemented and verified. Unused application Badge/Separator and the obsolete shared CSS Module are removed; Tabs/Chart now belong to the editor and unused web cn/variant dependencies are removed. Production UI checks pass 96 cases across Chromium, Firefox, and WebKit, including canonical close controls, catalog preview and legal ownership, typed composition slots, full screen compact layouts, authentication consumers, editor navigation utility composition, published response links, canonical owner retry, and draft/published review Card composition. Generic control fallback rules use the Tailwind base layer, and all 104 desktop/mobile fixtures pass. The later surface audit covers all 54 direct shared primitive uses across 15 owners, 38 surface performance comparisons, and 288 post-fix web fixture cases with 12 intentional skips; 0009 criteria 33 and 34 are verified. The user reports passing all four manual checks across the listed 0009 surfaces; the verification checklist records the attestation and its evidence limits. Admin report and audit consoles also have rendered browser checks for responsive overflow, shared-control sizing and focus, report-detail privacy, dialog focus restoration, and URL-backed filtering; all four new desktop/mobile cases pass. See the [completion audit](../reviews/2026-10-05-repository-completion-audit.md).
  - [x] Reconcile cohesive source/style splits, contributor onboarding, commit tooling, and bounded cleanup candidates. Root and application contributor guides now describe actual ownership, setup, commands, and evidence limits; Node 24 selection is shared with CI and the development environment example has regression coverage. Local Husky hooks run lint, formatting, and types sequentially and validate conventional messages through commitlint. Three unused application presentation components were removed after repository-wide caller, route, style, test, and documentation searches. The seven starter SVGs have no in-repository URL references and remain under their public paths to avoid breaking unknown external consumers. The Secret Letter memory gallery markup and responsive styles now have separate owners. Message pagination and measured fitting now have a tested template-local owner, and envelope and locked prompt state plus GSAP lifecycles now have their own hook. GPT-6 Luna reviewed all 50 production source/style owners over 400 lines; the only actionable cohesion findings were cleanup queue ownership and exact repeated CSS, and both are resolved with preserved-source and cascade evidence. Other reviewed owners remain cohesive at their current boundaries. The gallery scroll snapping/card depth and visible Skip/Replay controls remain separately tracked product acceptance gaps in spec 0016, outside this repository-structure work. See [the cohesion review](../reviews/2026-10-05-large-owner-cohesion-luna.md), [queue ownership verification](../reviews/2026-10-05-cleanup-repository-ownership.md), and [CSS cleanup verification](../reviews/2026-10-05-exact-css-repetition.md).
  - [x] Complete the shared template contract coverage and catalog growth measurements.
  - [x] Add bounded `/ready` checks for PostgreSQL and critical Redis, with typed failure handling, shutdown draining, and an expand/contract release gate. Unit and API HTTP integration suites cover provider success/failure, privacy, timing, and draining; the migration-first release process is documented. See [readiness contract](../specs/0022-repository-structure/0022-api-readiness-contract.md).
  - [x] Publish generated OpenAPI for Letterly routes outside production and as a CI artifact, using native Zod 4 contracts and excluding Better Auth routes. See [OpenAPI contract](../specs/0022-repository-structure/0022-api-openapi-contract.md).
  - [x] Move the route tree to `apps/web/src/app` and the Next.js proxy to `apps/web/src/proxy.ts`; update relative imports, assets, Tailwind source discovery, component tooling, tests, and current documentation while preserving every existing route and response. The 34 entry route manifest matches before and after, 23 representative requests (including the reset password token redirect) match exactly between `HEAD` and the working tree, and 292 fixture browser cases pass. See [the runtime comparison](../reviews/2026-10-09-route-tree-runtime-comparison.md).
- [x] Verify it: [the 2026-10-10 completion audit](../reviews/2026-10-10-repository-completion-audit.md) reconciles all sixteen original findings and parent requirements against current source and recorded evidence. Fresh local lint, formatting, type, unit, build, and Prisma checks pass; the production web fixture suite passes 292 cases with 12 intentional skips. The [route comparison](../reviews/2026-10-09-route-tree-runtime-comparison.md) records unchanged route entries and response behavior.
- [x] Test it: `/test repository structure` (fresh workspace tests and production build).
- [x] Review it: record an independent review where the workflow requires one.
- [x] Document it: reconcile registration and contribution guidance with the completed repository structure.
- [x] Sync it: update durable context and resolve stale specifications from verified evidence.

Spec [0022](../specs/0022-repository-structure/index.md), including the shared UI design in [0009](../specs/0009-design-system-ui-foundation/index.md). API contract slices: [readiness](../specs/0022-repository-structure/0022-api-readiness-contract.md) and [OpenAPI](../specs/0022-repository-structure/0022-api-openapi-contract.md).

Shared Link consumer composition now uses explicit preview, footer, and auth utilities with canonical legal triggers and anchor refs. The [focused verification](../reviews/2026-10-05-shared-link-composition.md) records passing browser, ref, fallback, and landing performance checks, plus initial test failures and their limits. Landing announcement, header, hero, prompt, and recovery Link ownership now uses a plain feature utility module. The [landing verification](../reviews/2026-10-05-landing-link-composition.md) records retained CSS, computed properties across five widths and three engines, interaction states, and performance checks. Landing empty/error Status panels now use local caller utilities, retaining feature child styles. The [status verification](../reviews/2026-10-05-catalog-status-composition.md) records five width property checks and the shared UI suite in three engines. The direct interactive Chromium review on 2026-10-06 and the user's later four-check attestation across the listed surfaces close 0009 criterion 41; the attestation and its limits are recorded in the [verification checklist](../specs/0009-design-system-ui-foundation/verify.md). The route tree migration is verified at runtime in the [2026-10-09 comparison](../reviews/2026-10-09-route-tree-runtime-comparison.md), and the [2026-10-10 completion audit](../reviews/2026-10-10-repository-completion-audit.md) reconciles Feature 20. PR #27's M10 head passed full hosted CI in [run 38360771124](https://github.com/kingsmark16/Letterly/actions/runs/38360771124); this does not establish live production provider behavior.

## Cross cutting: Delivery

### 21. Development, staging, and production deployment, in-progress

Keep local development simple and provide isolated staging and production web and API deployments with controlled releases through GitHub Actions.

**Done when:** development, staging, and production settings and data resources are isolated; CI gates deployment; staging validates migrations and health before promotion; production releases require approval and follow the documented rollback process.

- [x] Design the environment and deployment workflow (spec): [0023](../specs/0023-environment-and-deployment-workflow.md)
- [x] Review it: [independent staging Express review](../reviews/2026-10-14-feat-express-staging-aca.md) approved the Linux image check, Bicep templates, and app-scoped OIDC role.
- [ ] Build it: `/develop development, staging, and production deployment`
  - [x] Add local PostgreSQL and a Node 24 API container image for GHCR.
  - [ ] Provision staging with Container Apps Express and app-level secrets; retain standard Container Apps and Key Vault for production, with environment-scoped identities and role assignments in Bicep.
  - [x] Extend CI and add staging and production release jobs with migration, readiness, smoke, and promotion gates.
  - [x] Document branch, environment, provider, secret, cost, and rollback setup.
  - Staging is live as of 2026-11-21 (`https://letterly-staging.vercel.app` and `letterly-api-staging` on Azure Container Apps Express `express-southeastasia-5shm2e8`, with workspace packages in the GHCR image, app secrets configured, and `/health` and `/ready` returning HTTP 200). Staging Express Bicep reconciliation (`managedEnvironmentName` parameter and `CONTAINER_APP_NAME`) is complete; provisioning standard Container Apps and Key Vault for production and promoting `staging` to `main` remain open.
- [x] Review it (fresh model): `/check review deployment feature 21 M12 landing timing test fix` (test only timing stabilization slice).

## Slice 13: Birthday Wish template

### 23. Birthday Wish template, done

Activate the Birthday category and build the Birthday Wish keepsake card template (`birthday.birthday-wish` version 1) with a candle wish opening ritual, paginated pink letter stationery, photo memories, optional music, and optional password protection, without questions or visitor replies.

**Done when:** the Birthday category and Birthday Wish template are active in the catalog, creators can edit and publish Birthday Wish drafts with Words, Photos, and Music tabs, visitors can blow out the birthday candle by pointer or keyboard to unfold the keepsake card, and contract, API, and browser suites pass.

- [x] Design the Birthday Wish template (spec): `/architect Birthday Wish template` · [0025](../specs/0025-birthday-wish-template.md)
- [x] Build it: `/develop Birthday Wish template`
  - [x] Slice 1: Add `birthdayWishTemplate` in `@letterly/templates`, activate `birthday` in the catalog, update shared contracts, and extend contract and catalog tests. Covers AC-1 and AC-2.
  - [x] Slice 2: Register `birthday.birthday-wish` version 1 across API draft, publish, publication, persistence, owner projection, and public projection adapters with unit coverage. Covers AC-3 and AC-4.
  - [x] Slice 3: Build the `Birthday Wish` renderer, candle opening hook, preview, thumbnail, capability aware draft editor tabs, and web registrations. Covers AC-5 through AC-9.
  - [x] Slice 4: Update browser catalog fixtures and verify unit, API, and Playwright browser coverage. Covers AC-10.
- [x] Verify it: `/check verify Birthday Wish template`
- [x] Test it: `/test Birthday Wish template`
- [x] Review it: `/check review Birthday Wish template`
- [x] Document it: `/document Birthday Wish template`
- [x] Sync it: `/sync`

Spec [0025](../specs/0025-birthday-wish-template.md)

## Enhancement: Admin operations console

### 24. Admin operations console, done

Give administrators a dedicated light workspace for creator and page management, reports, an appeal inbox, deletion progress, audit history, and platform activity. Use a fresh Tailwind and shadcn/ui design with graphite navigation, separate from the current Letterly interface. Preserve existing API authorization and private content boundaries.

**Done when:** administrators can find and manage safe creator/page records, resolve moderation work, request confirmed permanent deletion and follow recoverable cleanup, and inspect accurate UTC activity trends without exposing private writing. Existing public and creator experiences retain their behavior and styling, and the GA checks have recorded evidence.

**Approach:** Tracer Bullet. Spec content ratified on 2026-11-17 after a fresh critique using the same model and approval of all six resolutions. Processor recovery and source upload settlement clarification ratified on 2026-11-18 after a fresh review using the same model and approval of all five corrections. Creator grant ownership clarification ratified on 2026-11-19 after a fresh review using the same model and approval of all six corrections. All five build milestones and staging verification gates are complete.

- [x] Design it (spec): `/architect admin operations console`.
- [x] Build it: `/develop admin operations console`.
  - [x] Prove protected creator lookup and detail through the database, API, and fresh responsive shell. Covers AC-1, AC-2, AC-9, AC-10, and AC-11.
  - [x] Complete bounded creator/page search, safe details, disable/restore, reports, dedicated appeals, and linked audit history. Covers AC-1 through AC-4 and AC-9 through AC-11.
  - [x] Prove confirmed page deletion with immediate blocking, background cleanup, progress, and retry. Covers AC-5, AC-6, and AC-9 through AC-11.
  - [x] Extend deletion to creator accounts with retained grants from removed pages, child recovery, processing barriers, retained receipts, monitoring, and retention. Covers AC-4 through AC-6 and AC-9 through AC-11.
  - [x] Capture daily aggregates through the controlled activation boundary, complete the overview, and verify the integrated journeys and theme isolation. Covers AC-7 through AC-11, with final regression evidence for AC-1 through AC-6.
- [x] Verify it: `/check verify admin operations console` (verified on live staging in [verify.md](../specs/_root/0001-admin-operations-console/verify.md): migrations, live OAuth `/admin` auth, `PageUploadGrant.creatorId NOT NULL`, Express hosted identity + `ADMIN_DELETION_ENABLED=true`, real R2 upload/completion, live page & creator deletion completions with `SafeMonitoring` metrics, and analytics activation + concurrency/lock-wait rehearsal).
- [x] Test it: `/test admin operations console`.
- [x] Review it (fresh model): `/check review admin operations console` (completed independent full-branch review in [the 2026-11-21 findings report](../reviews/2026-11-21-feat-admin-operations-console.md), with all blockers and majors resolved and verified).
- [x] Document it: `/document admin operations console` (recorded in `CHANGELOG.md` and PR summary).
- [x] Sync durable context: `/sync`.

Spec [Admin operations console](../specs/_root/0001-admin-operations-console/index.md), code in `apps/api/src/modules/admin/`, `apps/web/src/features/admin/`, `apps/web/src/app/admin/`, `packages/contracts/src/`, and `packages/database/prisma/`. Existing feature 11 remains done. Node 24 verification, OAuth verification, and staging provisioning remain separate release prerequisites recorded elsewhere.

## Slice 14: Anniversary Keepsake template

### 25. Anniversary Keepsake template, done

Activate the Anniversary category and build the Anniversary Keepsake template (`anniversary.anniversary-keepsake` version 1) with a cool Moonlit Silver and Deep Indigo palette, a silk ribbon untie opening ritual, paginated pearl white letter stationery, photo memories, optional music, and optional password protection, without questions or visitor replies.

**Done when:** the Anniversary category and Anniversary Keepsake template are active in the catalog, creators can edit and publish Anniversary Keepsake drafts with Words, Photos, and Music tabs, visitors can untie the silk ribbon by pointer or keyboard to unfold the keepsake card, and contract, API, and browser suites pass.

- [x] Design the Anniversary Keepsake template (spec): `/architect Anniversary Keepsake template` · [0026](../specs/0026-anniversary-keepsake-template.md)
- [x] Build it: `/develop Anniversary Keepsake template`
  - [x] Slice 1: Add `anniversaryKeepsakeTemplate` in `@letterly/templates`, activate `anniversary` in the catalog, update shared contracts, and extend contract and catalog tests. Covers AC-1 and AC-2.
  - [x] Slice 2: Register `anniversary.anniversary-keepsake` version 1 across API draft, publish, publication, persistence, owner projection, and public projection adapters with unit coverage. Covers AC-3 and AC-4.
  - [x] Slice 3: Build the `Anniversary Keepsake` renderer, ribbon opening hook, preview, thumbnail, capability aware draft editor tabs, and web registrations. Covers AC-5 through AC-9.
  - [x] Slice 4: Update browser catalog fixtures and verify unit, API, and Playwright browser coverage. Covers AC-10.
- [x] Verify it: `/check verify Anniversary Keepsake template` (desktop and mobile Playwright checks pass across `web-template-registration`, `editor-controls`, `workspace-navigation`, and `landing-foundation`, with 0 Axe WCAG AA violations across cover, unfolded, and locked states)
- [x] Test it: `/test Anniversary Keepsake template`
- [x] Review it: `/check review Anniversary Keepsake template` (independent read only review recorded at [the 2026-12-05 findings report](../reviews/2026-12-05-feat-anniversary-keepsake-template.md); all blockers, majors, and minors resolved and re-verified)
- [x] Document it: `/document Anniversary Keepsake template` (recorded in `CHANGELOG.md`)
- [x] Sync it: `/sync` (updated template, pages API, and web template `AGENTS.md` context files)

Spec [0026](../specs/0026-anniversary-keepsake-template.md)

## Slice 15: Month by Month template

### 26. Month by Month template, done

Activate the Monthsary category and build the Month by Month template (`monthsary.month-by-month` version 1) with a cool Frosted Eucalyptus and Deep Pine-Teal palette, a tactile calendar page turn opening ritual, paginated porcelain letter stationery, photo memories, optional music, and optional password protection, without questions or visitor replies.

**Done when:** the Monthsary category and Month by Month template are active in the catalog, creators can edit and publish Month by Month drafts with Words, Photos, and Music tabs (and published Analytics without Responses or inbox links), visitors can turn the calendar leaf by pointer or keyboard to unfold the keepsake, and contract, API, and browser suites pass with zero Axe violations.

- [x] Design the Month by Month template (spec): `/architect Month by Month template` · [0027](../specs/0027-month-by-month-template.md)
- [x] Build it: `/develop Month by Month template`
  - [x] Slice 1: Add `monthByMonthTemplate` in `@letterly/templates`, activate `monthsary` in the catalog, update shared contracts, and extend contract and catalog tests. Covers AC-1 and AC-2.
  - [x] Slice 2: Register `monthsary.month-by-month` version 1 across API draft, publish, publication, persistence, owner projection, and public projection adapters with explicit response suppression and unit coverage. Covers AC-3 and AC-4.
  - [x] Slice 3: Build the `Month by Month` renderer, calendar page turn hook, cool Frosted Eucalyptus tones, preview, thumbnail, and web registrations. Covers AC-5 through AC-9.
  - [x] Slice 4: Update browser catalog fixtures and verify unit, API, and Playwright browser coverage with Axe checks across cover, unfolded, and locked states. Covers AC-10.
- [x] Verify it: `/check verify Month by Month template` (desktop and mobile Playwright checks pass 97/97 across `web-template-registration`, `editor-controls`, `workspace-navigation`, `landing-foundation`, and `public-journey-adapter`, with 0 Axe WCAG AA violations across cover, unfolded keepsake, locked screen, opened preview, and expanded eucalyptus audio player)
- [x] Test it: `/test Month by Month template`
- [x] Review it: `/check review Month by Month template` (independent read only review recorded at [the 2026-12-05 findings report](../reviews/2026-12-05-feat-monthsary-month-by-month-template.md); blocker, majors, minors, and nits resolved and re-verified)
- [x] Document it: `/document Month by Month template` (recorded in `CHANGELOG.md`)
- [x] Sync it: `/sync` (updated template, pages API, and web template `AGENTS.md` context files)

Spec [0027](../specs/0027-month-by-month-template.md)

## Slice 16: Pressed Note template

### 27. Pressed Note template, done

Activate the Thank You category and build the Pressed Note template (`thank-you.pressed-note` version 1) with a light Sunlit Sage and Cotton Linen stationery palette, an embossed botanical seal and pocket-envelope card-slide opening ritual, paginated cotton letter stationery, photo memories, optional music, and optional password protection, without questions or visitor replies.

**Done when:** the Thank You category and Pressed Note template are active in the catalog, creators can edit and publish Pressed Note drafts with Words, Photos, and Music tabs (and published Analytics without Responses or inbox links), visitors can break the embossed seal by pointer or keyboard to slide open the gratitude card, and contract, API, and browser suites pass with zero Axe violations.

- [x] Design the Pressed Note template (spec): `/architect Pressed Note template` · [0028](../specs/0028-pressed-note-template.md)
- [x] Build it: `/develop Pressed Note template`
  - [x] Slice 1: Add `pressedNoteTemplate` in `@letterly/templates`, activate `thank-you` in the catalog, update shared contracts, and extend contract and catalog tests. Covers AC-1 and AC-2.
  - [x] Slice 2: Register `thank-you.pressed-note` version 1 across API draft, publish, publication, persistence, owner projection, and public projection adapters with explicit response suppression and unit coverage. Covers AC-3 and AC-4.
  - [x] Slice 3: Build the `Pressed Note` renderer, seal-break opening hook, Sunlit Sage tones, preview, thumbnail, and web registrations. Covers AC-5 through AC-9.
  - [x] Slice 4: Update browser catalog fixtures and verify unit, API, and Playwright browser coverage with Axe checks across cover, unfolded, locked, preview, and audio states. Covers AC-10.
- [x] Verify it: `/check verify Pressed Note template` (desktop and mobile Playwright checks pass 105/105 with 1 intentional skip across `web-template-registration`, `editor-controls`, `workspace-navigation`, `landing-foundation`, and `public-journey-adapter`, with 0 Axe WCAG AA violations across cover, unfolded keepsake, opened sage report dialog, locked screen, opened preview, and expanded sage audio player)
- [x] Test it: `/test Pressed Note template`
- [x] Review it: `/check review Pressed Note template` (independent read only review recorded at [the 2026-12-06 findings report](../reviews/2026-12-06-feat-thank-you-pressed-note-template.md); major, minor, and nits resolved and re-verified)
- [x] Document it: `/document Pressed Note template` (recorded in `CHANGELOG.md`)
- [x] Sync it: `/sync` (updated template, pages API, and web template `AGENTS.md` context files)

Spec [0028](../specs/0028-pressed-note-template.md)

## Slice 17: Golden Tribute template

### 28. Golden Tribute template, done

Activate the Appreciation category and build the Golden Tribute template (`appreciation.golden-tribute` version 1) with a Gilded Amber and Warm Parchment bookplate stationery palette, an engraved brass bookmark clasp and clothbound dedication folio opening ritual, paginated ivory letter stationery, photo memories, optional music, and optional password protection, without questions or visitor replies.

**Done when:** the Appreciation category and Golden Tribute template are active in the catalog, creators can edit and publish Golden Tribute drafts with Words, Photos, and Music tabs (and published Analytics without Responses or inbox links), visitors can unclasp the brass bookmark by pointer or keyboard to open the folio tribute, and contract, API, and browser suites pass with zero Axe violations.

- [x] Design the Golden Tribute template (spec): `/architect Golden Tribute template` · [0029](../specs/0029-golden-tribute-template.md)
- [x] Build it: `/develop Golden Tribute template`
  - [x] Slice 1: Add `goldenTributeTemplate` in `@letterly/templates`, activate `appreciation` in the catalog, update shared contracts, and extend contract and catalog tests. Covers AC-1 and AC-2.
  - [x] Slice 2: Register `appreciation.golden-tribute` version 1 across API draft, publish, publication, persistence, owner projection, and public projection adapters with explicit response suppression and unit coverage. Covers AC-3 and AC-4.
  - [x] Slice 3: Build the `Golden Tribute` renderer, bookmark-clasp opening hook, Gilded Amber tones, category thumbnail, preview, thumbnail, and web registrations. Covers AC-5 through AC-9.
  - [x] Slice 4: Update browser catalog fixtures and verify unit, API, and Playwright browser coverage with Axe checks across cover, unfolded, report dialog, locked, preview, and audio states. Covers AC-10.
- [x] Verify it: `/check verify Golden Tribute template` (desktop and mobile Playwright checks pass 113/113 with 1 intentional skip across `web-template-registration`, `editor-controls`, `workspace-navigation`, `landing-foundation`, and `public-journey-adapter`, with 0 Axe WCAG AA violations across cover, unfolded folio, opened amber report dialog, locked screen, opened preview, and expanded amber audio player)
- [x] Test it: `/test Golden Tribute template`
- [x] Review it: `/check review Golden Tribute template` (independent read only review recorded at [the 2026-12-06 findings report](../reviews/2026-12-06-feat-appreciation-golden-tribute-template.md); minors and nit resolved and re-verified)
- [x] Document it: `/document Golden Tribute template` (recorded in `CHANGELOG.md`)
- [x] Sync it: `/sync` (updated template, pages API, and web template `AGENTS.md` context files)

Spec [0029](../specs/0029-golden-tribute-template.md)

## Slice 18: Workspace Favorites

### 29. Workspace Favorites, done

Replace the final `Coming soon` placeholder in the creator sidebar with per creator favorites covering both owned pages and active catalog templates, backed by two relational PostgreSQL tables, an isolated NestJS `FavoritesModule`, a shared `creatorId` scoped IDs cache, accessible star toggles across workspace cards and editor headers, and a two tab `/dashboard/favorites` workspace route.

**Done when:** signed in creators can star and unstar their own pages and active catalog templates idempotently within bounded limits, `/dashboard/favorites` lists both in URL synced `Pages` and `Templates` tabs with live count badges and keyboard focus management, public `/api/v1/catalog` remains unpersonalized, and contract, API, OpenAPI, unit, and Playwright browser checks (including `ui-performance.spec.ts` budgets and 0 Axe WCAG AA violations) pass.

- [x] Design Workspace Favorites (spec): `/architect Workspace Favorites` · [0030](../specs/0030-workspace-favorites/index.md)
- [x] Build it: `/develop Workspace Favorites`
  - [x] Slice 1: Add `CreatorFavoritePage` and `CreatorFavoriteTemplate` Prisma models, migration, cascade tests, and shared Zod contracts (`packages/contracts/src/favorites.ts` and `FAVORITES_LIMIT_REACHED`). Covers AC-1, AC-2, AC-4, and AC-5.
  - [x] Slice 2: Build NestJS `FavoritesModule` (`/api/v1/favorites/*`), `favoritesWrites` rate limit policy, `no-store` middleware coverage, OpenAPI registration, and API unit and e2e tests. Covers AC-1 through AC-6.
  - [x] Slice 3: Add web favorites transport, `creatorId` scoped TanStack Query hooks, `parseSafeReturnPath` allowlist, sidebar link activation, `/dashboard/favorites` tabbed screen, and `FavoriteToggleButton` across `PageSummaryCard`, `CatalogTemplateCard`, and editor headers. Covers AC-6 through AC-9.
  - [x] Slice 4: Wire Playwright favorites fixtures and authenticated helper mocks, update `workspace-navigation.spec.ts`, add dedicated Favorites browser and accessibility tests, and verify full unit, API, OpenAPI, and `ui-performance.spec.ts` suites. Covers AC-10.
- [x] Verify it: `/check verify Workspace Favorites` (live Neon PostgreSQL schema verified, live NestJS API and OpenAPI verified, `pnpm check:commit` and `pnpm test` pass across 5 workspaces, live Chromium UI flows pass with 0 Axe WCAG AA violations across desktop and mobile, and `pnpm --filter web test:e2e:fixtures` passes 407/407 with 3 intentional skips and 0 failures including `ui-performance.spec.ts` CSS budgets)
- [x] Test it: `/test Workspace Favorites`
- [x] Review it (fresh model): `/check review Workspace Favorites` (independent read only review recorded at [the 2026-12-08 findings report](../reviews/2026-12-08-feat-workspace-favorites.md); majors, minors, and nits resolved and re-verified)
- [x] Document it: `/document Workspace Favorites` (recorded in `CHANGELOG.md`)
- [x] Sync it: `/sync` (created API and web favorites `AGENTS.md` context files and updated root, HTTP, catalog, pages, contracts, and database `AGENTS.md` files)

Spec [0030](../specs/0030-workspace-favorites/index.md) · code in `packages/database/prisma/schema.prisma`, `packages/contracts/src/favorites.ts`, `apps/api/src/modules/favorites/`, `apps/web/src/features/favorites/`, `apps/web/src/app/dashboard/favorites/`

## Deferred

The following remain outside the first release:

1. Additional occasion categories beyond the six active catalog categories (Birthday, Anniversary, Monthsary, Thank You, and Appreciation were activated in Features 23 and 25 through 28).
2. Additional confession templates.
3. Payments, subscriptions, page credits, and paid feature gates.
4. Custom domains.
5. Custom HTML, JavaScript, or unrestricted CSS.
6. AI generated page layouts.
7. Native mobile applications.
8. Scheduled reveal dates until the core page lifecycle is stable.
9. Public search and indexing of confession pages. Public pages should be marked `noindex` by default because their content is sensitive.
10. Commercial music catalog and licensing service. Uploaded audio remains limited to creator owned or properly licensed files.
11. Database backed draft creation idempotency until real usage shows duplicate drafts or creation gains external side effects.

## Launch assumptions

The first release is English only. It is free to use and supports users of any age. Safety, reporting, privacy, moderation, and legal review are required before public launch. The initial beta uses privacy focused product analytics and error monitoring, avoids storing sensitive confession content in analytics events, and keeps creator dashboards, sessions, drafts, locked content, and visitor responses private.

## Legend

**Needs a decision** means `/architect` should create a spec before implementation. A feature without that tag can use existing project decisions and proceed through `/develop`.

**Build approach** means each slice should be real through every layer. Do not complete all interface work before connecting the database and API.

**Workflow** is the recommended quality path after development. The first working lesson may be lighter while you learn, but authentication, privacy, media ownership, and public access should receive the full quality path.
