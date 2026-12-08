# API HTTP infrastructure

## Overview

This area owns transport concerns shared by the NestJS API, including stable error envelopes, request context, validation, timing, browser tokens, visitor identity, unlock cookies, and rate limits. Feature use cases remain responsible for authorization and business rules.

## Key files

| File | Owns |
| --- | --- |
| `api-exception.filter.ts` and `api-error-writer.ts` | Safe error responses with request IDs and retry information |
| `request-context.ts` and `request-timing.interceptor.ts` | Request identifiers and bounded timing metadata |
| `visitor-identity.ts` | Verification of signed internal visitor identity headers |
| `browser-token.ts` and `unlock-cookie.ts` | Anonymous browser and page scoped unlock cookie contracts |
| `rate-limit.service.ts` | Configuration driven Redis or Valkey rate limit windows and the Better Auth storage adapter |

## Conventions

- Unlock cookie parsing, names, bounds, and options stay here. Token creation and hashing belong to `modules/pages/application/unlock-token.ts`. Controllers pass parsed tokens or a page scoped reader to application services, never raw cookie headers.

- Keep error codes and messages safe and stable. Never include secrets, cookies, raw IP addresses, credentials, or confession content in responses or logs.
- Accept signed visitor identity headers only after validating their HMAC and expiry. Unsigned or invalid identity input falls back to the API boundary policy.
- Use the configured policy duration when deriving rate limit windows. Protected operations fail closed when the shared Redis or Valkey store is unavailable.
- Better Auth authentication counters use the same atomic store and HMAC namespace with `BETTER_AUTH_SECRET`; never persist raw client addresses in those keys.
- Canonicalize client addresses through the configured Express trusted proxy list before using them for authentication limits; never trust arbitrary forwarding headers.
- Production authentication limits require an authenticated TLS Redis or Valkey URL. Reject insecure or unauthenticated configuration at startup.
- Keep browser token creation at a browser facing boundary and store only hashes in visitor records.
- Health request paths set `Cache-Control: no-store` in request context before body parsing or routing, and bypass the JSON parser. The exception filter repeats the cache header for health errors and skips Sentry only for the typed readiness-unavailable exception; keep unrelated 5xx monitoring enabled.
- Private `/api/v1/favorites` paths set `Cache-Control: no-store` case insensitively in request context before auth guards run and preserve it in `ApiExceptionFilter` on `4xx` and `5xx`; `rate-limit.service.ts` defines the dedicated `favoritesWrites` policy (60 writes per 60 seconds per creator, failing closed with `503`).

## Agent skills

- [redis-security](../../../../../.agents/skills/redis-security/): `redis/agent-skills`, TLS, authentication, ACL, least privilege, and safe Redis exposure guidance

## Related specs

- [API error envelopes and request context](../../../../../docs/specs/0004-api-errors-request-context.md)
- [Flexible template data model](../../../../../docs/specs/0002-data-model/index.md)

_Drafted by /sync from the introducing change, worth a quick human pass._
