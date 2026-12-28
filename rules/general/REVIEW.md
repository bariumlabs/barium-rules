---
applies_to: everything
---
# General

## Before reporting
- **project-first**: The project's written rules and existing conventions win over every default. Look at two or three similar files before calling something wrong.
- **standard-second**: Where the project has no convention, the standard of its framework, language or database applies, then the backend or frontend rules, then these.
- **worst-first**: Lost data, security holes and outages come before conventions. A broken convention is low severity.
- **report-once**: Report a convention broken in many places once, and list the places.
- **changed-code-only**: Judge the lines the change adds or touches. Do not ask for old code to be rewritten.

## Folder structure
- **expected-place**: A new file goes where similar files already are, or where the framework's documentation or generator puts it.
- **thin-entry-points**: Code that receives a request, message or command hands over to business code, and does not hold the rules itself.
- **public-interface**: One part of the system uses another through what it offers publicly, not its internal files.
- **no-cycles**: Two parts do not depend on each other. What both need moves to a third place.
- **one-responsibility**: A file, class or function has one job. If describing it needs "and", suggest how to split it.

## Naming
- **clear-names**: A name says what something is or does without reading the body. A longer exact name beats a short vague one, such as `data`, `item`, `process`, `handleThing` or `manager`.
- **verb-first-functions**: Functions start with a verb: `calculateTotal`, not `total`, in the letter case of the language. Values and classes are nouns, and lists are plural.
- **yes-no-names**: Booleans read as a yes or no question, without a negative: `isActive`, `hasAccess`, not `notDisabled`.
- **units-in-names**: A number with a unit says so: `timeoutMs`, `amountCents`, `sizeBytes`.
- **one-word-per-idea**: One idea has one name in code, database, API and messages. `customer` is not also `client` and `user`.
- **stale-names**: A name, comment or message still matches after the behaviour changed.

## Coding style
- **reuse-existing**: Search for a table, service or helper that already does this, and name it. Report the same rule written twice, not code that only looks similar.
- **early-return**: Invalid cases return first, so the main path is not nested more than about three levels.
- **small-functions**: A function reads at one level of detail and can be understood without scrolling.
- **clear-parameters**: More than three parameters become one named object. A boolean that switches behaviour becomes two functions.
- **named-constants**: A number or text with a meaning that is not obvious has a name, such as `FIVE_MINUTES_MS`.
- **no-surprises**: A function named like a question changes nothing. One that saves or sends says so in its name.
- **simplest-design**: No layer, option or pattern serves a need that does not exist yet. The same `switch` on type repeated in several places does deserve one shared design.
- **dead-code**: The change leaves no unused parameter, unreachable branch, old flag or commented-out code.
- **useful-comments**: Comments explain why, not what the code already says.

## Models
- **closed-sets**: A value from a fixed list is an enum or union, not free text.
- **impossible-states**: The model cannot hold contradictions, such as `isPaid: true` with no payment date.
- **separate-shapes**: What the API returns, what the business code uses and what the database stores are separate shapes when they differ.
- **money-and-time**: Money is a whole number of the smallest unit or an exact decimal, with its currency. Moments are stored in UTC.
- **honest-optional**: Optional means it can really be missing, and the code handles that.
- **breaking-change**: Existing callers, stored data and messages already sent keep working while old and new versions run together.

## Errors
- **lost-errors**: A failure is handled or passed on, never swallowed or reported as success.
- **expected-or-bug**: Expected failures, such as "not found", have their own type or code. Bugs are not caught along with them.
- **keep-the-cause**: A wrapped error keeps the original as its cause.
- **useful-messages**: A message says what failed, for which record, and what to do if known. "Something went wrong" does not.
- **handle-once**: An error is logged where it is handled, not at every level it passes.
- **safe-responses**: Callers get a stable code and a safe message, never a stack trace, query or internal path.
- **fail-early**: Input and settings are checked before anything is changed.

## Parallel work
- **check-then-act**: Two requests at once cannot both pass a check and then both act. Name the moment between them.
- **partial-writes**: Writes that must succeed together share a transaction. If they span systems, a failure halfway is recovered.
- **lock-order**: Code that locks several records takes them in the same order everywhere.
- **slow-in-sequence**: Independent slow calls run together, unless they share a strict rate limit.
- **parallel-limit**: Work started for each item of a list has a limit on how much runs at once.

## Reliability
- **outside-calls**: A call to another service has a timeout.
- **safe-retries**: Only work that is safe to repeat is retried, with growing delays and a limit. Repeating a payment needs an idempotency key.
- **cleanup**: Connections, files, timers and subscriptions are released, also on failure.
- **bounded-growth**: Caches, queues and lists in memory have a limit, above all when users control the keys.
- **useful-logs**: Logs name the action and record ids, enough to follow one request.

## Security
- **access-check**: Every new way to reach data checks who is asking and that the record is theirs.
- **untrusted-input**: Outside input is validated, and never joined into a query, command, file path or HTML.
- **private-data**: Secrets and personal data stay out of code, logs, errors, responses and messages. Log ids instead.
- **safe-secrets**: Tokens come from a secure random source, are stored hashed, and are compared in constant time.
- **abuse-limits**: Sign-in, codes and anything that sends messages or costs money have a rate limit.

## Performance
- **query-in-loop**: No query or network call runs once per item when one call can fetch them all.
- **unbounded-reads**: A list that can grow is read in pages.

## Testing
- **tests-that-fail**: A test would fail if the new logic were removed. It checks results, not internal calls.
- **untested-paths**: New branches, errors and edge cases, such as empty, zero and the limit itself, have tests.
- **steady-tests**: Tests do not depend on real time, order, the network or each other.

## Skip
- **formatting**: Spacing, quotes, line length, import order and anything the project's linter checks.
- **missing-comments**: Missing comments.
