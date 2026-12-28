---
applies_to: TypeScript
---
# TypeScript

## Folder structure
- **default-layout**: Without a framework or a layout of its own, a project follows this:

```text
src/
  main.ts            starts the app, holds no logic
  config/            reads and checks settings once
  shared/            used by two or more features
  features/
    orders/
      index.ts            what other features may import
      order.service.ts
      order.repository.ts
      order.types.ts
      order.errors.ts
```

- **public-entry**: Other features import from a feature's `index.ts`. Files inside the feature import each other directly, since going through `index.ts` creates import cycles.
- **tests-in-one-place**: Tests sit beside the code or in a `test/` folder that mirrors `src/`, not both.

## Naming
- **file-names**: Files are lowercase with hyphens, and named after what they export: `order-total.ts` for `calculateOrderTotal`.
- **letter-case**: Types and classes are `PascalCase`, functions and variables `camelCase`, and fixed constants `UPPER_SNAKE_CASE`.
- **no-type-prefixes**: No `IUser`, `TUser` or `UserInterface`. The type is `User`.
- **schema-names**: A schema and its type share a name: `orderSchema` and `Order`.

## Coding style
- **strict-settings**: `strict` stays on. A change does not loosen the compiler, and `@ts-expect-error` with a reason replaces `@ts-ignore`.
- **named-exports**: Modules use named exports, so a name is the same everywhere. Files a framework needs as defaults are fine.
- **exported-return-types**: Exported functions state their return type, so a change cannot alter it unnoticed.
- **await-over-then**: `async` and `await` are used rather than `.then()` chains, and not mixed with them.
- **functions-first**: A class holds state or is needed by the framework. Otherwise a function is enough.
- **falsy-values**: `||` and truthiness checks do not treat a valid `0`, `''` or `false` as missing. Use `??`.
- **shared-mutation**: A function does not change its arguments. `sort`, `reverse` and `splice` change the original, so copy first or use `toSorted`.

## Models
- **unchecked-outside-data**: JSON, API responses and environment variables are parsed with a schema or a check. `as` checks nothing.
- **no-any**: An unknown shape is `unknown`, then narrowed. `any` turns off checking for everything it touches.
- **hidden-mismatch**: When `as` or `!` hides a possible mismatch, name the value that breaks it.
- **tagged-unions**: Variants are a union with a shared `type` or `status` field, not one type with many optional fields.
- **new-cases**: A new union member is handled everywhere. A `never` check makes a missed one fail to compile, while `default` hides it.
- **unions-over-enums**: Fixed values are a string union or an `as const` object, unless the project uses `enum`.
- **derived-types**: A type that follows another is derived with `Pick`, `Omit` or the schema, not copied.
- **readonly-data**: Shared settings and lists that must not change are `readonly`.
- **null-or-undefined**: The project uses one of them for "no value", and converts at the edges.
- **missing-item**: Reading an array item or record key handles its absence, since the type often claims it is there.
- **unsafe-numbers**: Money is never a fractional `number`, and ids above 2^53 stay `string` or `bigint`.

## Errors
- **error-classes**: Expected failures are classes that extend `Error`, with a `code` callers can check. Nobody matches on message text.
- **throw-errors-only**: Only `Error` objects are thrown. Wrapping passes `{ cause: error }`.
- **narrow-the-catch**: A caught value is `unknown`. Check it with `instanceof`, handle what is expected and throw the rest again.
- **await-inside-try**: `return await` is needed inside `try`, or the `catch` never sees the failure.
- **lost-promises**: Every promise is awaited, returned or given a `catch`. An unhandled rejection stops a Node process.
- **one-error-style**: A module either throws or returns a result object, not both.

## Parallel work
- **parallel-calls**: Independent calls use `Promise.all`. It fails on the first error while the others keep running, so use `Promise.allSettled` when each result matters.
- **async-loops**: `forEach` does not wait for async callbacks. Use `for...of` in order, or a limited `map` in parallel.
- **state-across-await**: A shared variable read before an `await` can be out of date after it.
- **blocked-event-loop**: No `Sync` file or crypto call, huge `JSON.parse` or long loop runs while serving requests.
- **cancelled-work**: Long calls accept an `AbortSignal` and pass it on.

## Reliability
- **cleanup-in-finally**: Timers, listeners and connections are released in `finally`. Streams are joined with `pipeline`, which also cleans up on failure.
- **undefined-overwrites**: Spreading an `undefined` field over defaults removes the default.
- **date-parsing**: `new Date('2026-01-31')` is midnight UTC, but `new Date('2026-01-31T00:00')` is local time.
- **public-types**: Changing an exported type of a published package can break its users.

## Testing
- **typed-fakes**: Fakes are checked against the real type, not forced with `as any`.
- **awaited-assertions**: Assertions on promises, such as `rejects`, are awaited, or the test always passes.

## Skip
- **type-or-interface**: The choice between `type` and `interface`.
- **inferred-locals**: Missing types on local variables.
