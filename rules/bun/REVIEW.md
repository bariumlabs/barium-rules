---
applies_to: Bun
---
# Bun

## Folder structure
- **project-layout**: Bun sets no folders. Follow the project or its framework.
- **split-routes**: Large `routes` objects are split by area, as plain objects joined in `Bun.serve`.
- **one-lock-file**: `bun.lock` is committed. No `package-lock.json`, `yarn.lock` or `pnpm-lock.yaml` sits beside it.

## Naming
- **test-names**: Test files end in `.test`, `.spec`, `_test` or `_spec` before the extension, in the project's one style. `bun test` does not find others.

## Coding style
- **bun-apis**: In a project that runs only on Bun, built-in features come before new packages, such as `Bun.file`, `Bun.password`, `bun:sqlite`, `bun:test` and `.env` loading.
- **shared-code**: Code that must also run in Node.js or a browser does not use `Bun` or `bun:` imports.
- **node-differences**: Some Node.js modules are only partly supported. A package that depends on native code or Node.js internals is tested on Bun.
- **recommended-settings**: `tsconfig.json` follows Bun's recommended options, with `@types/bun` installed.

## Models
- **settings-are-text**: Values in `Bun.env` are text or missing. They are checked and converted once, at startup.
- **large-integers**: `bun:sqlite` returns numbers, which lose accuracy above 2^53. Use `safeIntegers: true` for large ids.
- **strict-parameters**: `bun:sqlite` ignores a missing or misspelt parameter unless the database is opened with `strict: true`.

## Errors
- **type-checks-run**: Bun runs TypeScript without checking types. A separate step, `bun check` or `tsc --noEmit`, runs in CI.
- **server-errors**: `Bun.serve` has an `error` handler that logs the failure and returns the API's error shape.
- **development-mode**: Production does not use `development: true`, `--hot` or `--watch`. In that mode, errors show source code and file paths to the caller.
- **checked-commands**: `$` throws when a command fails, but not after `.nothrow()`. `Bun.spawn` does not throw for a failed command. Check the exit code.
- **missing-files**: `Bun.file` does not read the file or fail when it is missing. The error comes later, when it is read.

## Parallel work
- **blocking-calls**: Request handlers do not use `Bun.spawnSync`, `hashSync`, `verifySync` or long `bun:sqlite` queries, which stop every other request.
- **sql-transactions**: Queries in `sql.begin` use the `tx` it provides. Using `sql` runs them outside the transaction.
- **hot-reload-state**: With `--hot`, `globalThis` survives a reload, so timers and connections can be created twice.

## Reliability
- **idle-timeout**: `Bun.serve` closes a connection after 10 quiet seconds, even while a handler is still working. Slow routes and streams set `idleTimeout` or `server.timeout(req, seconds)`.
- **behind-a-proxy**: `idleTimeout` is longer than the proxy's keep-alive time, or some requests fail at random.
- **graceful-stop**: On `SIGTERM`, the server awaits `server.stop()`, then closes its database.
- **fetch-timeout**: Calls to other services pass `signal: AbortSignal.timeout(...)`.
- **exact-installs**: CI and images use `bun ci` or `bun install --frozen-lockfile`. Bun does not do this by itself in CI.
- **fixed-bun-version**: Images and CI use a fixed Bun version, not `latest`, and the same one as development.
- **sqlite-wal**: A `bun:sqlite` file used by a server has WAL mode on.

## Security
- **sql-templates**: Queries use the `sql` template, which keeps values separate. `sql.unsafe` never receives outside input.
- **column-names**: `sql(name)` quotes a name but does not limit it. Names from users are checked against a list.
- **shell-input**: `$` escapes values, but not for a new shell such as `bash -c`. A value that starts with `-` can still act as an option.
- **not-for-secrets**: `Bun.hash` is not for passwords, tokens or signatures. Use `Bun.password` or `Bun.CryptoHasher`.
- **trusted-dependencies**: Each package added to `trustedDependencies` can run code during install, so it needs a reason.
- **body-size**: `maxRequestBodySize` fits what the API expects. The default is 128 MB.
- **websocket-origin**: WebSocket upgrades check `Origin` and who is asking. Browsers do not protect them as they do other requests.
- **cookie-flags**: `Bun.Cookie` and `req.cookies` do not set `secure` or `httpOnly` by default.

## Testing
- **module-mocks**: `mock.restore()` does not undo `mock.module()`. Tests do not depend on it, or on the order of files.
- **shared-process**: Test files share one process by default, so changes to globals or settings are undone.

## Skip
- **runtime-choice**: Suggestions to move to or from Node.js.
- **formatting**: Anything `bun lint` or `bun fmt` handles.
