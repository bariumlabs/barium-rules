---
applies_to: NestJS
---
# NestJS

## Folder structure
- **default-layout**: Without a layout of its own, a project follows this. A small module may stay flat.

```text
src/
  main.ts
  app.module.ts
  config/            settings, checked at startup
  common/            guards, filters, pipes and interceptors used by many modules
  database/
  modules/
    orders/
      orders.module.ts
      controllers/   HTTP only
      consumers/     one message type each
      services/      business rules
      repositories/  database access
      dto/           request and response shapes
      entities/
      errors/
      types/
      constants/
```

- **module-per-domain**: A module owns one business area. A file belongs to the module whose data it works on.
- **export-services-only**: A module exports services, never repositories. Other modules inject the service.
- **thin-controllers**: A controller reads the request, calls one service method and returns. Rules, queries and data shaping live elsewhere.
- **services-without-http**: Services do not use the request, the response or status codes, so consumers and jobs can call them too.
- **repository-only-queries**: Only repositories use the ORM. Each owns one table or one closely tied group, and holds no business rules.
- **thin-consumers**: A consumer or job checks its input and calls a service, as a controller does.
- **circular-modules**: A new `forwardRef()` usually means shared logic belongs in a third module.

## Naming
- **file-suffixes**: Files say their role: `orders.controller.ts`, `create-order.dto.ts`, `order.entity.ts`, `order-not-found.error.ts`.
- **class-names**: Classes match their file: `OrdersController`, `CreateOrderDto`, `OrderResponseDto`.
- **route-names**: Routes are plural nouns with hyphens, such as `/orders/:orderId/refunds`. The HTTP method is the verb.
- **find-or-get**: `find...` returns `null` when nothing matches, and `get...` throws.
- **event-names**: Events are facts in the past tense, such as `order.placed`.

## Coding style
- **constructor-injection**: Dependencies arrive through the constructor as `private readonly`, never with `new` or `ModuleRef` without a reason.
- **typed-config**: Settings come from the config module and are checked at startup. No other file reads `process.env`.
- **injection-tokens**: Tokens for custom providers are named constants or symbols, not repeated text.
- **use-the-right-layer**: Access belongs in guards, input checks in pipes, response changes in interceptors and error mapping in filters.
- **nest-logger**: Logging uses the project's logger with the class name, not `console`.

## Models
- **validated-input**: Every body, query and parameter is validated: a DTO class with decorators under `ValidationPipe`, or a schema under `StandardSchemaValidationPipe`. `ValidationPipe` skips interfaces and DTOs imported with `import type`.
- **nested-validation**: In DTO classes, nested objects and arrays have `@ValidateNested()` and `@Type()`, or their fields are not checked.
- **extra-fields**: With `ValidationPipe`, `whitelist: true` removes fields the DTO does not list. Without it, callers can set columns such as `role`.
- **converted-params**: Route and query values arrive as text. Convert them with `ParseIntPipe`, `ParseUUIDPipe` or the validation pipe.
- **update-dtos**: An update DTO uses `PartialType` or `PickType`, rather than copying the fields.
- **response-dtos**: Endpoints return a response shape, not an entity. `@Exclude()` works only with `ClassSerializerInterceptor` and on class instances, not plain or spread objects.

## Errors
- **domain-errors**: Services throw errors in business terms, such as `OrderNotFoundError`. One exception filter turns them into HTTP responses.
- **right-status**: 400 for invalid input, 401 for not signed in, 403 for not allowed, 404 for missing, 409 for a conflict. Never 200 with an error inside.
- **same-error-shape**: Every error response has the same fields, including a stable code.
- **unknown-errors**: The filter logs an unknown error with its cause and returns a plain 500.
- **background-errors**: `@Cron()` and `@OnEvent()` failures reach no caller, and by default are at most logged. Work that matters is retried or recorded.

## Parallel work
- **shared-state**: Providers are shared by all requests, so they never keep one request's data in a field.
- **outside-transaction**: Inside a transaction callback, every write uses the transaction's own client. An injected repository writes outside it.
- **events-after-commit**: Events and jobs are sent after the transaction commits, or through an outbox.
- **repeated-cron**: `@Cron()` runs in every copy of the app. Work that must happen once takes a lock, and `waitForCompletion` stops a slow run overlapping the next.
- **request-scope**: A request-scoped provider makes everything that injects it request-scoped too. `AsyncLocalStorage` usually avoids it.

## Reliability
- **clean-shutdown**: `onModuleDestroy` runs on `SIGTERM` only after `enableShutdownHooks()`. Consumers stop, finish their work, then close.
- **hybrid-app**: Microservice handlers skip global guards, pipes and filters unless `inheritAppConfig` is set. Register the global ones before `connectMicroservice()`.

## Security
- **guarded-routes**: Every route is guarded, or marked public on purpose. A global guard with a `@Public()` decorator is safest.
- **owner-check**: A route with an account or tenant id checks that the caller belongs to it. Being signed in is not enough.
- **rate-limits**: Sign-in, password reset and code checks have a stricter rate limit.
- **safe-bootstrap**: Security headers are on, and CORS lists allowed origins, never `*` with credentials.

## Testing
- **unit-services**: Services are tested with fake repositories.
- **request-tests**: Guards, pipes and filters are tested with real HTTP requests. Calling a controller method directly skips them.

## Skip
- **decorator-order**: The order of decorators that do not affect each other, such as Swagger ones.
