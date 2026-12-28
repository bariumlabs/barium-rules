---
applies_to: TypeScript
---
# TypeScript

## Always check
- **unchecked-outside-data**: JSON, API responses and environment variables are checked at runtime. `as` checks nothing.
- **hidden-mismatch**: When `as`, `any` or `!` hides a possible mismatch, name the value that breaks it.
- **falsy-values**: `||` and truthiness checks do not treat a valid `0`, `''` or `false` as missing.
- **new-cases**: A new union or enum member is handled everywhere. A `default` branch can hide a missed one.
- **shared-mutation**: A function does not change an argument or shared object that others still use. `sort`, `reverse` and `splice` change the original.
- **missing-item**: Reading an array item or record key handles its absence. Its type often claims it is always there.
- **unsafe-numbers**: Money is not kept as a decimal `number`, and ids above 2^53 stay strings or `bigint`.

## Only when it applies
- **partial-parallel**: `Promise.all` fails on the first error while the other calls keep running. Check that this is safe, or use `Promise.allSettled`.
- **undefined-overwrites**: Spreading an object with an `undefined` field over defaults removes the default.
- **date-parsing**: `new Date('2026-01-31')` is midnight UTC, but `new Date('2026-01-31T00:00')` is local time.
- **cleanup-on-failure**: Timers, listeners, streams and connections are released when the work fails too.
- **public-types**: Changing an exported type of a published package can break its users.

## Skip
- **type-style**: `interface` or `type`, and missing return types.
