---
applies_to: backend
---
# Backend

## Folder structure
- **clear-layers**: Handling requests, business rules and storing data can be told apart. No standard sets the folders, so follow the framework or project.
- **rules-without-http**: Business rules do not depend on the request, response or status codes, so a job or command can use them too.
- **settings-outside-code**: What differs between environments comes from the environment, and is checked at startup.

## Naming
- **resource-paths**: Paths name things, in the plural, and the method is the verb: `POST /orders`, not `/createOrder`.
- **consistent-fields**: Field names, letter case, dates and paging look the same across the API.
- **event-names**: Events say what happened, in the past: `order.placed`. Commands say what to do: `send-receipt`.

## Models
- **checked-at-the-edge**: Bodies, parameters, headers and messages are checked for type, length, range and allowed fields before use.
- **chosen-fields**: Responses list the fields they return. A new database column does not appear in the API by accident.
- **server-decides**: Prices, roles, owners and statuses are worked out on the server, not accepted from the caller.
- **clear-dates**: Dates in the API use RFC 3339 with an offset: `2026-01-31T09:00:00Z`.
- **database-rules**: What must always hold is also enforced by the database, such as unique, required and foreign keys.

## Errors
- **right-status**: 400 or 422 for bad input, 401 for not signed in, 403 for not allowed, 404 for missing, 409 for a conflict and 429 for too many requests. 5xx means the server failed. A failure is never a 200.
- **one-error-shape**: Every error has the same shape: the project's, or the framework's default. An API that has none yet can use the standard one, RFC 9457.
- **field-errors**: Invalid input names each wrong field and why.
- **other-services-fail**: When another service fails, the caller gets a clear 502, 503 or 504, or a planned fallback.

## Parallel work
- **safe-methods**: `GET` and `HEAD` change nothing. `PUT` and `DELETE` have the same effect when repeated.
- **repeated-requests**: A `POST` that charges, orders or sends accepts an idempotency key, stored with its result.
- **repeated-messages**: Messages, webhooks and jobs can arrive twice or out of order. Handling them again changes nothing.
- **save-and-send**: Saving data and sending a message can fail between the two. Use an outbox, or send after the commit and recover what was missed.
- **short-transactions**: No network call happens inside a database transaction.
- **lost-updates**: When two people edit one record, the second does not silently overwrite the first. Use a version number or `ETag`.
- **one-scheduled-run**: A scheduled job runs once, even with several servers.

## Reliability
- **stateless-servers**: Sessions, uploads and shared counters are not kept in one server's memory or disk.
- **slow-work-later**: Slow work goes to a queue. The caller gets 202 and a way to check progress.
- **clean-shutdown**: On `SIGTERM`, the server stops taking work, finishes what it started, then closes connections.
- **health-checks**: "Alive" does not check other services, or their outage restarts every server. "Ready" says whether it can take requests.
- **staged-database-changes**: Add first, move the data, switch the code, and remove last, in separate releases.
- **failed-jobs**: A job that keeps failing stops retrying, and is kept where someone will see it.
- **request-id**: One id follows a request through logs, jobs and calls to other services.

## Security
- **closed-by-default**: A new route needs sign-in unless it is public on purpose. Permission is checked on the server for every request.
- **record-owner**: Queries filter by owner or tenant. An id from the caller proves nothing.
- **least-access**: Database users, keys and tokens can do only what they need.
- **fetching-given-urls**: An address from a user is checked against allowed hosts, including after redirects, so it cannot reach internal services.
- **signed-webhooks**: Incoming webhooks have their signature and age checked, using the raw body.
- **size-limits**: Bodies, uploads, page sizes and lists of ids have a maximum.
- **cookie-flags**: Session cookies use `Secure`, `HttpOnly` and `SameSite`. Changes made with cookies are protected against CSRF.
- **no-secrets-in-urls**: Tokens and personal data are not in URLs, which are logged.
- **recorded-actions**: Sign-ins, permission changes and admin actions leave a record of who and when.

## Performance
- **indexed-queries**: New filters and sorts on large tables have an index.
- **fetch-less**: Filtering, sorting and counting happen in the database, not after loading everything.
- **steady-paging**: Pages have a unique order. Long or changing lists use a cursor.
- **safe-caching**: A cache has an expiry, a plan for changed data, and a key that includes the user or tenant when the answer depends on them.

## Testing
- **through-the-api**: Tests call the route and check the status, body and what was saved, using the same kind of database as production.
- **refused-access**: Tests cover no sign-in, the wrong user and invalid input, not only success.

## Skip
- **architecture-choice**: Asking for microservices, clean architecture or another pattern the project does not use.
