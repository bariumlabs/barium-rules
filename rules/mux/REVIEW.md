---
applies_to: gorilla/mux
---
# gorilla/mux

## Folder structure
- **project-layout**: mux sets no folders. Follow the project, or Go's own layout.
- **routes-together**: Each area registers its routes on a subrouter in one place, not across the code.

## Naming
- **path-variables**: Path variables have clear names, `{orderID}`, and `mux.Vars` reads exactly the same name. A wrong name gives an empty string, not an error.
- **named-routes**: Addresses built in code use a named route and `URL()`, and check its error.

## Coding style
- **methods-set**: Every route sets `.Methods(...)`. Without it, a route answers every method.
- **route-order**: The first matching route wins. `/users/me` comes before `/users/{id}`, and a `PathPrefix("/")` comes last.
- **subrouters**: Shared prefixes, hosts and middleware use `PathPrefix(...).Subrouter()`.
- **limited-patterns**: Variables with a known form have a pattern, such as `{id:[0-9]+}`, so wrong addresses give a 404.
- **standard-handlers**: Handlers and middleware keep the `net/http` types, so they work with other packages.

## Models
- **converted-variables**: Path variables are text. They are converted and checked, with a 400 for bad ones, even when a pattern is set.

## Errors
- **middleware-on-errors**: Middleware from `Use` runs only when a route matches. To log or add headers to 404 and 405 answers, wrap the whole router or set their handlers.
- **own-error-shape**: `NotFoundHandler` and `MethodNotAllowedHandler` are set when the API has its own error shape. The defaults do not follow it.
- **stopped-requests**: Middleware that stops a request writes a response. One that calls `next.ServeHTTP` does not write its own as well.
- **recovered-panics**: mux does not catch panics. `net/http` closes the connection without an answer, so use recovery middleware.

## Reliability
- **server-timeouts**: The router runs in an `http.Server` with timeouts and `Shutdown`, not `http.ListenAndServe(":8080", r)`.
- **redirected-posts**: mux redirects paths such as `//orders` with a 301, and so does `StrictSlash(true)`. Most clients then repeat a `POST` as a `GET` and lose the body.

## Security
- **protected-subrouter**: Protected routes are on a subrouter with the sign-in middleware. A route added to the parent router skips it.
- **middleware-order**: Middleware runs in the order it is added, so sign-in comes before permission checks.
- **preflight-requests**: `CORSMethodMiddleware` sets only the allowed methods, and needs `OPTIONS` on the route. Allowed origins are set separately.
- **served-files**: `http.FileServer` lists folders without an `index.html`, and serves every file in its folder. It points to a folder with only public files.
- **encoded-paths**: With `UseEncodedPath`, variables are still encoded and can hold `%2F`. Decode and check them before use.

## Testing
- **through-the-router**: Tests send requests to the router with `httptest`, so methods, variables and middleware are covered. Calling a handler directly needs `mux.SetURLVars`.

## Skip
- **router-choice**: Moving to the standard `http.ServeMux` or another router, unless the change is about that.
