---
applies_to: Fiber
---
# Fiber

## Folder structure
- **project-layout**: Fiber sets no folders. Follow the project, or Go's own layout.
- **grouped-routes**: Related routes share an `app.Group` with its prefix and middleware.
- **thin-handlers**: Business code does not receive `fiber.Ctx`. Handlers read what they need and pass plain values.

## Naming
- **handler-names**: Handlers say what they do, `createOrder`, and follow Go's naming.

## Coding style
- **one-version**: Code matches the version in `go.mod`. Version 3 uses `c fiber.Ctx` and `c.Bind().Body()`. Version 2 uses `c *fiber.Ctx` and `c.BodyParser()`.
- **route-order**: The first matching route wins, so `/users/me` comes before `/users/:id`.
- **middleware-order**: Middleware covers only what is registered after it. Recovery, request ids and sign-in come before the routes.
- **next-called**: Middleware returns `c.Next()`. Without it, the request stops there.
- **typed-locals**: Values in `c.Locals` use one shared key, and a missing or wrong type is handled.

## Models
- **bound-input**: Bodies, queries and parameters are bound to a struct, and the error is returned.
- **validator-set**: Fiber has no validator of its own. In version 3, `validate` tags do nothing until `StructValidator` is set. In version 2, the code calls the validator.
- **bind-all-sources**: In version 3, `Bind().All()` also fills empty fields from the query, headers and cookies. Do not use it where the source matters.

## Errors
- **returned-errors**: Handlers return errors, and one `ErrorHandler` turns them into responses.
- **leaked-messages**: The default handler sends `err.Error()` to the caller, even for a 500. A custom one hides unexpected errors and logs them.
- **status-errors**: Expected failures use `fiber.NewError` with the right status.
- **recover-middleware**: Fiber does not catch panics by default. Use the `recover` middleware. It does not cover goroutines a handler starts.

## Parallel work
- **values-after-handler**: Strings and bytes from `c.Params`, `c.Query`, `c.Body` and similar are reused by the next request. Copy them, such as with `strings.Clone`, before storing them, caching them or passing them to a goroutine.
- **bound-strings**: In version 3, the same is true for text bound into a struct, even with `Immutable` on.
- **context-in-goroutine**: `c` is never used in a goroutine or after the handler returns.
- **no-cancel-from-ctx**: In version 3, `c` works as a `context.Context` but is never cancelled. For timeouts, pass `c.Context()`. In version 2, pass `c.UserContext()`.
- **prefork-memory**: With prefork, each process has its own memory, so caches, limits and scheduled jobs are not shared.

## Reliability
- **server-timeouts**: `ReadTimeout`, `WriteTimeout` and `IdleTimeout` are set. By default there is no limit.
- **timeouts-need-help**: The version 3 `timeout` middleware answers the caller, but the handler keeps running unless it watches `c.Context()`.
- **graceful-shutdown**: The app stops with `ShutdownWithTimeout` or `ShutdownWithContext`, so open requests can finish. In version 3, `GracefulContext` also works.

## Security
- **shared-storage**: The limiter and sessions use memory by default. With several servers, they need shared `Storage`.
- **trusted-proxies**: `ProxyHeader` is used only with a list of trusted proxies. Otherwise callers can fake their address and avoid limits.
- **session-cookies**: Sessions set `CookieHTTPOnly` and `CookieSecure`, which are off by default. The session id changes at sign-in.
- **cors-origins**: `cors.New()` allows every site. Sites that send credentials are listed by name, and `AllowOriginsFunc` never allows all.
- **body-limit**: `BodyLimit` fits the largest expected upload. Larger limits are only where needed.

## Performance
- **net-http-adapters**: Fiber is built on fasthttp. Wrapping `net/http` handlers with `adaptor` costs speed, so prefer Fiber's own middleware.

## Testing
- **app-test**: Routes are tested with `app.Test`, which stops after one second by default.

## Skip
- **framework-choice**: Suggestions to use `net/http` or another framework.
- **immutable-setting**: Turning on `Immutable` everywhere. Copying the few values that are kept is enough.
