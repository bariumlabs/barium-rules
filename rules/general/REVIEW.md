---
applies_to: everything
---
# General

## Always check
- **reuse-existing**: Look for a table, service or helper that already does this, and name it. Report the same rule written twice, not code that only looks similar.
- **follow-patterns**: Structure, naming, errors, validation and logging match similar features nearby.
- **access-check**: Every new way to reach data checks who is asking and that the record is theirs.
- **untrusted-input**: Input from outside is validated, and never joined into a query, command, file path or HTML.
- **private-data**: Secrets and personal data stay out of logs, errors, responses and events.
- **lost-errors**: A failure is handled or passed on, never swallowed or reported as success. The log says what failed and for which record.
- **check-then-act**: Two requests at once cannot both pass a check and then both act on it.
- **breaking-change**: Existing callers, stored data and messages already sent keep working while old and new versions run together.

## Only when it applies
- **partial-writes**: Writes that must succeed together share a transaction.
- **lock-order**: Code that locks several records takes them in the same order everywhere, so it cannot deadlock.
- **missing-index**: A new query on a table that grows can use an index.
- **outside-calls**: A call to another service has a timeout first, then retries with backoff if repeating it is safe, then a circuit breaker if failures are common.
- **slow-in-sequence**: Independent slow calls run together, with a limit when the list can grow.

## Skip
- **linter-findings**: Anything a linter or formatter would catch.
- **missing-comments**: Missing comments.
