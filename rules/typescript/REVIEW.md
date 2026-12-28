---
applies_to: TypeScript
---
# TypeScript

## Folder structure
- **source-and-output**: Source is in `src/` and compiled files in a separate `outDir`, such as `dist/`, which is not committed. TypeScript sets no other layout, so follow the framework or the project.
- **modules-not-namespaces**: Code is shared with `import` and `export`, not `namespace`.

## Naming
- **letter-case**: Types, classes, interfaces and enums are `PascalCase`. Variables, functions and properties are `camelCase`. Fixed module-level constants are `CONSTANT_CASE`.
- **no-prefixes**: No `IUser` for interfaces and no `_` before private members.
- **no-type-in-name**: A name does not repeat its type, such as `nameString` or `userInterface`.
- **type-parameters**: A type parameter is one capital letter or a `PascalCase` name: `T` or `TItem`.
- **file-names**: File names follow one style across the project. TypeScript does not set one.

## Coding style
- **strict-settings**: `strict` stays on. A change does not loosen the compiler, and `@ts-expect-error` with a reason replaces `@ts-ignore`.
- **named-exports**: Named exports are preferred, so a name is the same everywhere. Files a framework needs as defaults are fine.
- **no-container-classes**: A class with only static members is replaced by exported functions and constants.
- **primitive-types**: Types are `string`, `number` and `boolean`, never `String`, `Number`, `Boolean` or `Object`.
- **simple-signatures**: Optional parameters or a union are used instead of overloads that differ in one argument. Where overloads are needed, the most specific comes first.
- **await-over-then**: `async` and `await` are used rather than long `.then()` chains.
- **falsy-values**: `||` and truthiness checks do not treat a valid `0`, `''` or `false` as missing. Use `??`.
- **shared-mutation**: A function does not change its arguments. `sort`, `reverse` and `splice` change the original, so copy first or use `toSorted`.

## Models
- **unchecked-outside-data**: JSON, API responses and environment variables are parsed with a schema or a check. `as` checks nothing.
- **no-any**: An unknown shape is `unknown`, then narrowed. `any` turns off checking for everything it touches.
- **hidden-mismatch**: When `as` or `!` hides a possible mismatch, name the value that breaks it.
- **tagged-unions**: Variants are a union with a shared `type` or `status` field, not one type with many optional fields.
- **new-cases**: A new union member is handled everywhere. A `never` check makes a missed one fail to compile, while `default` hides it.
- **no-const-enums**: A shared or published module does not export a `const enum`, which breaks under `isolatedModules`.
- **derived-types**: A type that follows another is derived with `Pick`, `Omit` or the schema, not copied.
- **readonly-data**: Shared settings and lists that must not change are `readonly`.
- **missing-item**: Reading an array item or record key handles its absence, since the type often claims it is there.
- **unsafe-numbers**: Money is never a fractional `number`, and ids above 2^53 stay `string` or `bigint`.

## Errors
- **error-classes**: A failure callers must recognise is a class that extends `Error`. Nobody matches on message text.
- **throw-errors-only**: Only `Error` objects are thrown. Wrapping passes `{ cause: error }`.
- **narrow-the-catch**: A caught value is `unknown`. Check it with `instanceof`, handle what is expected and throw the rest again.
- **await-inside-try**: `return await` is needed inside `try`, or the `catch` never sees the failure.
- **lost-promises**: Every promise is awaited, returned or given a `catch`. An unhandled rejection stops a Node process.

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
- **type-or-interface**: The choice between `type` and `interface`, or between `enum`, a union and an `as const` object. All are standard.
- **inferred-locals**: Missing types on local variables.
