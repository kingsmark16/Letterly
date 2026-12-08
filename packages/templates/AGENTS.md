# Template registry package

## Overview

`@letterly/templates` is the canonical framework independent owner of template schemas, defaults, capabilities, registry metadata, grapheme limits, and Choose Your Heart graph validation. API, database, and web code consume its validated exports instead of duplicating template rules.

## Key files

| File | Owns |
| --- | --- |
| `src/index.ts` | Compatible public exports for definitions, schemas, and helpers |
| `src/capabilities.ts` | Shared capability and audio policy schemas and types |
| `src/category-definitions.ts` | Lightweight canonical category metadata, including inactive descriptors safe for client use |
| `src/catalog.ts` | Canonical catalog assembly and template metadata consumed by the seed and browser fixture |
| `src/catalog-validation.ts` | Pure catalog identity invariants checked before registry construction |
| `src/catalog-provisioning.ts` | Explicit eligibility, retained version grouping, and family metadata selection |
| `src/catalog-resolution.ts` | Exact pinned descriptor resolution, including retained inactive version metadata |
| `src/implementation-registry.ts` | Complete exact key and version bindings for application owned template implementations |
| `src/registry.ts` | Trusted registry derived from catalog definitions and exact identity/version resolution |
| `src/secret-letter.ts` | Secret Letter content, render model, settings, and private password schemas |
| `src/journey.ts` | Bounded journey schemas, graph validation, and immutable response snapshot types |
| `src/choose-your-heart.ts` | Choose Your Heart defaults and registry entry |
| `src/birthday-wish.ts` | Birthday Wish v1 definition (`birthday.birthday-wish`) |
| `src/anniversary-keepsake.ts` | Anniversary Keepsake v1 definition (`anniversary.anniversary-keepsake`) |
| `src/month-by-month.ts` | Month by Month v1 definition (`monthsary.month-by-month`) |
| `src/pressed-note.ts` | Pressed Note v1 definition (`thank-you.pressed-note`) |
| `src/golden-tribute.ts` | Golden Tribute v1 definition (`appreciation.golden-tribute`) |
| `src/graphemes.ts` | Shared Unicode grapheme counting |
| `src/template-contract.test.ts` | Exhaustive contract fixtures for registered definitions, capabilities, identities, and content boundaries |
| `package.json` | Browser safe package exports and the local type check command |
| `tools/scaffold/` | Node 24 CLI, pure planning/rendering, guarded writes, and temporary workspace tests for unregistered starters |

## Commands

```bash
pnpm --filter @letterly/templates lint
pnpm --filter @letterly/templates check-types
pnpm --filter @letterly/templates test
pnpm scaffold:template --category <key> --template <key> --version <integer> --dry-run
```

## Conventions

* Keep this package free of React, NestJS, Prisma, API calls, persistence, authorization, and provider clients.
* Resolve definitions with `resolveTemplate`; every supplied registry key or renderer key must match the requested version. An explicitly undefined identity fails closed rather than falling back to another key. Resolution also fails when multiple definitions match, so renderer-only identity cannot choose an arbitrary category.
* Treat registry entries as trusted server definitions. Never persist executable code or arbitrary HTML.
* Keep category descriptors in `src/category-definitions.ts` free of template implementation imports so client navigation can consume them without pulling in template schemas. Mark planned categories `INACTIVE` until they have templates ready for the active catalog.
* Catalog identities must have unique category keys, known category references, globally unique registry keys, and unique category/renderer/version tuples. Preserve launch keys and give each future immutable version a distinct registry key.
* Category and version descriptors declare `ACTIVE` or `INACTIVE` provisioning status. Retain inactive definitions in runtime and presentation registries for pinned pages. `createCatalogProvisioningPlan` groups families by category and renderer key, sorts retained versions, and chooses the highest active metadata, or highest retained metadata when none is active. A family is eligible only when its category and at least one version are active.
* Use `resolveCatalogTemplate` for version specific descriptor metadata. It applies the same exact and unambiguous identity rules as definition resolution, without filtering inactive entries. Shared family metadata is for catalog choices, never a replacement for a saved version's name.
* Build API policy and adapter maps with `createTemplateImplementationRegistry`. It validates complete canonical coverage and exact binding identities at construction, copies key bindings, and resolves only the requested key/version. Never substitute the newest implementation for a saved identity.
* Keep schemas, defaults, capabilities, publish requirements, and renderer metadata aligned for each immutable template version; Secret Letter's definition lives beside its schemas in `src/secret-letter.ts`.
* Keep `src/template-contract.test.ts` exhaustive over `templateDefinitions`. Every new definition or retained version needs fixtures for schema defaults, optional fields, capabilities, exact identity, and content boundaries.
* Keep template audio policy in trusted registry metadata, using `hidden`, `optional`, or `required` to control attachment and publish readiness.
* Count user visible limits in Unicode graphemes through the shared helper.
* Keep journey validation deterministic, bounded, and separate from Zod shape parsing.
* Export named schemas, types, helpers, and registry entries through the package boundary.
* Use package subpath imports inside this source exported package so Node and Next.js resolve the same TypeScript files. Contribution steps live in [template registration](../../docs/references/template-registration.md).
* Keep Node scaffold tooling outside browser exports. Generation creates only unregistered starters, never catalog entries or database activation. It rejects registered exact category/renderer/version identities, derived registry key conflicts, and occupied exact version targets while preserving sibling versions. Generated v1 keys remain category.template; later keys use category.template.vN, with renderer key template.
* The template scaffold CLI derives allowed category keys from `categoryDefinitions`; add a new category there once rather than duplicating its key in scaffold configuration.

## Gotchas

`Intl.Segmenter` is required for grapheme counting. Journey node keys must remain stable within a revision, and a valid graph must have one existing root, no cycles, no unreachable nodes, and a path to an outcome.

## Related specs

* [Flexible template data model](../../docs/specs/0002-data-model/index.md)
* [Authenticated Secret Letter draft loop](../../docs/specs/0003-authenticated-secret-letter-draft-loop.md)
* [Choose Your Heart template](../../docs/specs/0010-choose-your-heart-template/index.md)
* [Shared page audio](../../docs/specs/0017-shared-page-audio.md)
* [Birthday Wish template](../../docs/specs/0025-birthday-wish-template.md)
* [Anniversary Keepsake template](../../docs/specs/0026-anniversary-keepsake-template.md)
* [Month by Month template](../../docs/specs/0027-month-by-month-template.md)
* [Pressed Note template](../../docs/specs/0028-pressed-note-template.md)
* [Golden Tribute template](../../docs/specs/0029-golden-tribute-template.md)

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
