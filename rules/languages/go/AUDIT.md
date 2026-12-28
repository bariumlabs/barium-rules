---
for: Go
---
# Go audit

## Commands
- **package-sizes**: Files, imports and path of each package. Many files with many imports is a place to look:

```bash
go list -f '{{len .GoFiles}} {{len .Imports}} {{.ImportPath}}' ./...
```

- **vet-first**: Run `go vet ./...`, and the project's own linter settings if it is installed. If the code does not compile, say so and go on by reading.

## Folder structure
- **catch-all-packages**: Look for packages called `util`, `common`, `helpers`, `misc`, `models`, `types` or `interfaces`. Group their contents by what they work on, and suggest a package named after each group, such as `stringset`.
- **exported-too-much**: Exported names that no other package uses. In a program they become lowercase. In a library others may use them, so only mention them.
- **missing-internal**: In a module others import, packages not meant for them are outside `internal/`.
- **import-knots**: Go refuses circular imports, so look for how people avoided them: a `types` package everyone imports, interfaces made only to break a circle, or functions set at startup. The packages are probably divided in the wrong place.

## Naming
- **repeated-package-name**: Search exported names that start with their package's name, such as `order.OrderService` or `user.NewUser`. Suggest `order.Service` and `user.New`.
- **getters**: Methods that return a field and start with `Get`. Generated code, such as from Protobuf, is left alone.
- **mixed-initialisms**: `Id`, `Url`, `Http` or `Json` in names, beside `ID`, `URL`, `HTTP` or `JSON`. Report once, with counts.
- **receivers-that-differ**: One type's methods use several receiver names.

## Splitting logic
- **file-or-package**: Moving code to another file of the same package changes no caller, so suggest that first for a long file. A new package is worth it when the code has its own clear name and few links back.
- **file-size**: Go has no "one type per file" rule. Related types belong together, and a file of a few hundred lines is normal.
- **large-structs**: A struct with many fields where each method uses only a few. Group the methods by the fields they use, since each group may be its own type.
- **large-interfaces**: An interface with many methods, declared beside its only implementation. Look at what each caller uses. Suggest a small interface in the calling package, or the concrete type.
- **too-many-packages**: Packages with one small type each, always imported together, are clearer as one.
- **busy-handlers**: HTTP handlers that decode, decide, query and answer. Move the decision and query to a function that takes `ctx` and plain values, and returns an error.
- **busy-main**: `main` or `cmd/` holds business code, so nothing else can use or test it.

## Repeated code
- **error-handling**: Repeated `if err != nil` is standard Go. Report the same error turned into an HTTP status in many handlers, which can be one function.
- **standard-library**: Own helpers that newer Go has, such as in `slices`, `maps`, `cmp` or `errors.Join`. Check the version in `go.mod` first.
- **copied-helpers**: A small helper copied into two packages can be better than a shared package. Report it when there are many copies, or they differ.

## Skip
- **more-interfaces**: Interfaces for every type, or only so that it can be mocked.
- **other-languages**: Folders such as `controllers/` and `repositories/`, a dependency injection framework, or one type per file.
