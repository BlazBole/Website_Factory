# Admin audit policy v2

## What is stored

Website Factory keeps an append-only admin security trail. The goal is forensic usefulness, not a copy of every HTTP request.

Stored HTTP events:

- all state-changing admin requests (`POST`, `PATCH`, `PUT`, `DELETE`),
- all state-changing authentication requests,
- `401`, `403` and `429` responses on admin/auth endpoints,
- `5xx` responses on admin/auth endpoints.

Existing semantic security events remain enabled, including login success/failure, temporary lockout, OTP rejection/lockout, password changes, session revocation, refresh-token reuse detection and administrator lifecycle events.

Not stored as HTTP audit events:

- successful `GET`, `HEAD` and `OPTIONS` requests,
- public/demo traffic,
- health checks and Swagger traffic.

The audit record never persists request bodies, query strings, cookies, Authorization headers, passwords, OTP codes, access tokens or refresh tokens.

## Retention

All `admin_audit_events` have a fixed retention of **365 days**.

Retention is enforced in two ways:

1. migration `008_admin_audit_retention.sql` immediately removes records older than 365 days and cleans old successful read-only HTTP noise from the previous policy;
2. the API runs a bounded cleanup once at startup and then once every 24 hours.

Cleanup runs in batches of 2,500 rows. A cleanup error is written to the normal application logger and never changes an API response or prevents the service from serving traffic.

## Why successful reads are omitted

A successful request such as `GET /api/v1/admin/companies` does not normally change security state. Recording every page refresh made the audit table grow quickly and made important events harder to find. Security-relevant failed reads remain recorded.

## Database behavior

The audit UI/API stays read-only. There is no user-facing endpoint for editing or deleting individual audit events. Automatic retention is the only normal deletion path.
