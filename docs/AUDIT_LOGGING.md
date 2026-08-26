# Admin audit logging

Website Factory keeps a read-only audit trail for the closed administrator area. The feature combines:

1. **Semantic security events** already emitted by the authentication subsystem (login, 2FA, lockouts, session revocation, admin invitations, password changes).
2. **HTTP access events** for every `/api/v1/auth/*` and `/api/v1/admin/*` request.

The audit UI is available at `/admin/audit`.

## Data recorded

An audit row can contain:

- event type, category, source, severity and outcome;
- actor administrator and target administrator when known;
- session ID;
- IP address and User-Agent;
- HTTP method, route pattern, request path without query string, response status and duration;
- Fastify request ID;
- resource type and resource ID when a route contains an ID;
- explicitly supplied safe metadata from semantic events.

## Data deliberately NOT recorded

The automatic HTTP logger does **not** persist:

- request or response bodies;
- query strings;
- Authorization headers;
- cookies;
- access or refresh tokens;
- invitation tokens;
- OTP codes;
- passwords.

This is intentional: an audit trail should improve forensic visibility without becoming a secondary secret store.

## Filtering

The admin UI supports filtering by:

- date range (interpreted as `Europe/Ljubljana` calendar dates),
- administrator,
- category,
- outcome,
- semantic vs HTTP source,
- event type,
- API route pattern,
- HTTP method,
- response status,
- free-text identifiers such as request ID, IP or resource ID.

## Categories

- `SECURITY`: authentication, 2FA, users and sensitive account operations.
- `APPLICATION`: state-changing operations in the business application.
- `ADMIN_ACCESS`: read access to protected administration endpoints.
- `SYSTEM`: background/system events reserved for infrastructure-level events.

## Operational notes

Audit records are exposed through read-only API endpoints only. No application endpoint can update or delete them.

For a public deployment, also protect the PostgreSQL account itself, restrict direct database network access, back up the database, and establish an explicit retention policy appropriate to your organisation. Database superusers can always alter database contents, so application-level read-only semantics are not a substitute for database access controls.
