---
applies_to: NestJS
---
# NestJS

## Folder structure
- **default-layout**: Each feature has one folder under `src/`, as `nest g resource` creates it:

```text
src/
  main.ts
  app.module.ts
  cats/
    cats.module.ts
    cats.controller.ts
    cats.controller.spec.ts
    cats.service.ts
    cats.service.spec.ts
    dto/
      create-cat.dto.ts
      update-cat.dto.ts
    entities/
      cat.entity.ts
test/
  app.e2e-spec.ts
```

- **feature-modules**: A controller and the services it needs belong to one feature module, not to `AppModule`.
- **small-exports**: A module exports only the providers others need. Other modules import the module, and never list its providers as their own, which creates a second instance.
- **thin-controllers**: Controllers handle requests and responses. Business logic lives in providers.
- **no-barrels**: Modules and providers are not imported through an `index.ts`, above all from the same folder. It can cause circular dependencies.
- **circular-dependencies**: These are avoided where possible. `forwardRef()` is a last resort.

## Naming
- **file-names**: Files are `<name>.<type>.ts` with hyphens: `cats.controller.ts`, `create-cat.dto.ts`, `jwt-auth.guard.ts`, `http-exception.filter.ts`.
- **class-names**: Classes are `PascalCase` and end in their type: `CatsController`, `CatsService`, `CreateCatDto`, `RolesGuard`. An entity is singular with no suffix: `Cat`.
- **method-names**: Resource methods follow the generator: `create`, `findAll`, `findOne`, `update` and `remove`.
- **route-names**: The controller sets the path, in the plural: `@Controller('cats')`. The HTTP method is the verb.

## Coding style
- **constructor-injection**: Dependencies come through the constructor, not from `new`. Property injection is only for classes that extend another.
- **standard-responses**: Handlers return a value and Nest sends it. `@Res()` turns off interceptors and `@HttpCode()`, unless `passthrough: true` is set.
- **right-building-block**: Guards decide access, pipes validate and convert, interceptors change results, and exception filters shape errors.
- **config-service**: Settings come from `ConfigService` and are validated at startup. Only configuration files read `process.env`.
- **nest-logger**: Classes use Nest's `Logger` with their name, `new Logger(CatsService.name)`, not `console`.

## Models
- **validated-input**: Every body, query and parameter is validated: a DTO class with decorators under `ValidationPipe`, or a schema under `StandardSchemaValidationPipe`. `ValidationPipe` skips interfaces and DTOs imported with `import type`.
- **nested-validation**: In DTO classes, nested objects and arrays have `@ValidateNested()` and `@Type()`, or their fields are not checked.
- **extra-fields**: `ValidationPipe` with `whitelist: true` removes fields the DTO does not list. Without it, callers can set fields such as `role`.
- **converted-params**: Route and query values arrive as text. Convert them with `ParseIntPipe`, `ParseUUIDPipe` or `transform: true`.
- **mapped-types**: An update DTO uses `PartialType`, `PickType` or `OmitType`, rather than copying the fields.
- **hidden-fields**: Private fields such as a password never leave the API. `@Exclude()` works only with `ClassSerializerInterceptor` and on class instances, not plain or spread objects.

## Errors
- **built-in-exceptions**: Expected failures throw Nest's own exceptions, such as `NotFoundException` or `ConflictException`, not a plain `Error`, which becomes a 500.
- **custom-exceptions**: A custom exception extends `HttpException`, so Nest recognises it.
- **no-needless-catch**: Handlers let exceptions reach the exceptions layer. A `catch` that turns a known exception into another status hides the real one.
- **keep-the-cause**: A replaced error is passed as `{ cause: error }`. It is logged, but not sent to the client.
- **filter-order**: A filter that catches everything is declared before more specific ones.
- **background-errors**: `@Cron()` and `@OnEvent()` failures reach no caller, and by default are at most logged. Work that matters is retried or recorded.

## Parallel work
- **shared-state**: Providers are shared by all requests, so they never keep one request's data in a field.
- **outside-transaction**: Inside a transaction, every write uses its query runner, manager or client. An injected repository writes outside it.
- **released-query-runner**: A `QueryRunner` rolls back on failure and is released in `finally`.
- **repeated-cron**: `@Cron()` runs in every copy of the app. Work that must happen once takes a lock, and `waitForCompletion` stops a slow run overlapping the next.
- **request-scope**: A request-scoped provider makes everything that injects it request-scoped too. Use it only when needed.

## Reliability
- **clean-shutdown**: `onModuleDestroy` runs on `SIGTERM` only after `enableShutdownHooks()`.
- **no-synchronize**: TypeORM's `synchronize: true` is never used in production, where it can lose data. Use migrations.
- **hybrid-app**: Microservice handlers skip global guards, pipes and filters unless `inheritAppConfig` is set. Register the global ones before `connectMicroservice()`.

## Security
- **guarded-routes**: Every route is guarded, or marked public on purpose, for example with a global guard and `@Public()`.
- **global-guard-injection**: A global guard that needs injection is registered with `APP_GUARD`. `useGlobalGuards()` cannot inject.
- **rate-limits**: Sign-in, password reset and code checks are rate limited.
- **safe-bootstrap**: Helmet is on, and CORS lists allowed origins.

## Testing
- **testing-module**: Tests that need injection use `Test.createTestingModule()` and replace dependencies with `overrideProvider()` or a mock.
- **test-files**: Unit tests sit beside the class as `*.spec.ts`. End-to-end tests are in `test/` as `*.e2e-spec.ts`.
- **request-tests**: Guards, pipes and filters are tested with real HTTP requests. Calling a controller method directly skips them.

## Skip
- **extra-layers**: Missing repository classes, or missing `controllers/` and `services/` folders. Nest does not ask for them.
