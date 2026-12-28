---
applies_to: Go
---
# Go

## Folder structure
- **official-layout**: A server follows the layout in Go's documentation. A small program can stay in one folder:

```text
go.mod
cmd/
  api/main.go        one folder per program
internal/            packages other modules cannot import
  orders/
    orders.go
    orders_test.go
```

- **internal-first**: Packages not meant for other modules are in `internal/`. Go does not ask for a `pkg/` folder.
- **packages-by-purpose**: A package is named after what it provides, not `util`, `common`, `helpers` or `models`.
- **small-main**: `main` reads settings, connects the parts and starts them. The work is in packages.
- **no-init-work**: `init` does not connect, read files or start goroutines.

## Naming
- **mixed-caps**: Names use `MixedCaps` or `mixedCaps`, never underscores, also for constants: `MaxRetries`, not `MAX_RETRIES`.
- **package-names**: Packages are short, lowercase single words. Their names are not repeated inside: `orders.Service`, not `orders.OrdersService`.
- **initialisms**: Short forms keep one case: `userID`, `ServeHTTP`, `parseURL`, not `userId` or `Url`.
- **no-get-prefix**: A getter is `Owner()`, not `GetOwner()`. A setter is `SetOwner()`.
- **interface-names**: An interface with one method ends in `-er`: `Reader`, `Notifier`.
- **receiver-names**: A receiver is one or two letters, the same on every method, never `this` or `self`.
- **error-names**: Error values start with `Err`, and error types end in `Error`: `ErrNotFound`, `ParseError`.
- **short-local-names**: Short names suit small scopes. The further from its declaration a name is used, the more it says.

## Coding style
- **small-interfaces**: An interface is small and defined where it is used, not beside its only implementation. Functions return concrete types.
- **exported-on-purpose**: Only what other packages need is exported, with a comment that starts with its name.
- **context-first**: `ctx context.Context` is the first parameter, is passed on, and is not stored in a struct. `context.Background()` does not replace a request's context.
- **receiver-type**: Methods that change the value, or hold a lock, use a pointer receiver. One type does not mix both kinds.
- **shared-slices**: `append` to part of a slice can overwrite the original. Copy it first with `slices.Clone`.
- **defer-in-loops**: `defer` runs when the function ends, not each time round a loop. Move the body to a function.
- **shadowed-variables**: `:=` in an inner block does not create a second `err` or `ctx` by mistake.

## Models
- **useful-zero-value**: The zero value works or is rejected. Where zero and missing differ, use a pointer or a separate flag.
- **nil-maps-and-slices**: Writing to a nil map panics. A nil slice becomes `null` in JSON, and an empty one `[]`.
- **json-fields**: Only exported fields reach JSON, with tags for their names. Unknown fields are ignored unless `DisallowUnknownFields` is set.
- **typed-constants**: Fixed values have their own type and constants. Go accepts any other value of that type, so outside input is checked.

## Errors
- **checked-errors**: Every error is handled. `_` for an error needs a reason, including from `Close` on a written file.
- **wrapped-errors**: Added context uses `%w`: `fmt.Errorf("load order %s: %w", id, err)`. `%v` loses the original.
- **compared-errors**: Errors are compared with `errors.Is` and `errors.As`, not `==` or their text.
- **error-text**: Messages start in lowercase, without a full stop.
- **typed-nil-error**: Functions return the `error` type. A nil pointer of a custom error type is not equal to `nil`.
- **no-panic**: `panic` is not for expected failures. `log.Fatal` and `os.Exit` skip deferred calls, so they belong in `main`.
- **return-after-error**: With `net/http`, `http.Error` does not stop the handler. A `return` follows it. Headers are set before `WriteHeader`.

## Parallel work
- **goroutine-end**: Every goroutine has a clear way to stop, such as `ctx.Done()`, and someone waits for it or reads its error.
- **goroutine-panic**: A panic in a goroutine ends the whole program. A `recover` elsewhere does not catch it.
- **blocked-channels**: A send or receive that nobody answers blocks forever. Only the sender closes a channel.
- **shared-data**: Maps and variables used by several goroutines have a lock. Writing a map from two at once can crash the program.
- **copied-locks**: A struct holding a `sync.Mutex` or `WaitGroup` is never copied.
- **waitgroup-order**: `wg.Add` runs before the goroutine starts, not inside it. `errgroup` also collects errors and limits how many run.
- **loop-variables**: Before Go 1.22 in `go.mod`, goroutines in a loop share its variable.

## Reliability
- **server-timeouts**: An `http.Server` sets `ReadHeaderTimeout`, `ReadTimeout`, `WriteTimeout` and `IdleTimeout`. `http.ListenAndServe` has none.
- **client-timeouts**: `http.Get` and `http.DefaultClient` never time out. Use one shared client with a `Timeout`.
- **closed-bodies**: Response bodies and `sql.Rows` are closed with `defer`, after the error check. `rows.Err()` is checked after the loop.
- **cancel-called**: The `cancel` from `context.WithTimeout` is always called.
- **one-database-pool**: `sql.DB` is opened once and shared. `SetMaxOpenConns` is set, since the default has no limit.

## Security
- **query-arguments**: SQL uses arguments, never `fmt.Sprintf`.
- **html-templates**: HTML uses `html/template`, not `text/template`. `template.HTML` never holds user content.
- **secure-random**: Tokens use `crypto/rand`, not `math/rand`.
- **limited-bodies**: Request bodies are limited, with `http.MaxBytesReader` in `net/http`.

## Testing
- **table-tests**: Similar cases share a table and `t.Run`. Failures print the input, the result and what was expected.
- **race-detector**: Tests run with `-race` when code uses goroutines.

## Skip
- **gofmt-style**: Anything `gofmt` or `go vet` handles.
- **error-checks**: Repeated `if err != nil`. It is standard Go.
