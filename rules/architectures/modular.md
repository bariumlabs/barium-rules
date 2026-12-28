---
for: modular architecture
---
# Modular architecture

## Before reporting
- **what-it-means**: One application, released as a whole, split into modules by business area. Services released separately follow the service-oriented rules.
- **framework-modules**: A framework's module, such as in NestJS or Django, is not always a business module. Judge the limits the project sets.
- **new-code-first**: In a project still moving to this architecture, judge the code the change adds, not every old file it touches.

## Folder structure
- **by-business-area**: Modules follow business areas, such as `orders` and `billing`, not technical kinds, such as `controllers` and `helpers`.
- **public-part**: Each module has a small public part. Everything else is internal, and the language or a lint rule enforces that where it can:

```text
orders/
  index.ts        what other modules may use
  internal/       everything else
billing/
  index.ts
  internal/
```

- **no-inside-imports**: A module imports only another's public part, never its internal files.
- **no-cycles**: Modules do not depend on each other in a circle, directly or through a third. Move the shared idea, or use an event.
- **small-shared-code**: Shared code is general, such as money or dates. Business rules in `shared` or `common` belong to a module.

## Naming
- **business-words**: Modules use the words the business uses. The same word can mean different things in two modules, so each keeps its own type.

## Models
- **owned-data**: Each table has one module that writes to it. Other modules ask that module, and do not query or join its tables.
- **shared-by-id**: Modules refer to each other's records by id, not by sharing database entities.
- **small-public-types**: The public part returns its own simple types, so internal models can change freely.

## Errors
- **public-errors**: Errors a caller must handle are part of the public part. Internal and database errors do not leak out.

## Parallel work
- **changes-across-modules**: Work that spans modules has a clear plan for failure: one transaction on purpose, or events that are saved and retried.
- **events-for-followups**: A module announces what happened, and others react. It does not call every module that might care.
- **needed-now**: When the caller needs the answer, it calls the public part directly. An event would hide that.

## Security
- **checks-kept**: A module's public part does not let a caller skip permission or owner checks without saying so.

## Testing
- **module-alone**: A module is tested through its public part, with other modules replaced where that is simpler.
- **checked-limits**: A test or lint rule fails when a module imports another's internals or a circle appears.

## Skip
- **split-into-services**: Asking to turn modules into separate services.
- **small-modules**: Asking for a new module for a few lines, or for the same inner layers in every module.
