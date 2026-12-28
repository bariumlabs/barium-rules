---
applies_to: NestJS
---
# NestJS

## Always check
- **guarded-routes**: A new route has the guards its neighbours have, or is public on purpose.
- **validated-input**: Inputs use a DTO class with validation decorators, and a `ValidationPipe` runs. Interfaces and types disappear at runtime, so they are never validated.
- **nested-validation**: Nested objects and arrays have `@ValidateNested()` and `@Type()`, or their fields are not checked.
- **extra-fields**: A DTO saved as it arrives needs `whitelist: true`, or callers can set fields it does not list.
- **leaked-fields**: A returned entity does not expose private columns. `@Exclude()` works only with `ClassSerializerInterceptor` and on class instances, not plain objects.
- **shared-state**: Providers are shared by all requests, so they never keep one request's data in a field.

## Only when it applies
- **outside-transaction**: Inside a transaction callback, every write uses the transaction's own client. An injected repository writes outside it.
- **background-errors**: Failures in `@Cron()` and `@OnEvent()` handlers have no caller to reach, so they are recorded or retried.
- **repeated-cron**: `@Cron()` runs in every copy of the app. Work that must happen once takes a lock.
- **request-scope**: A request-scoped provider makes everything that injects it request-scoped too, and slower.
- **clean-shutdown**: Closing work on `SIGTERM` in `onModuleDestroy` needs `enableShutdownHooks()`.
- **hybrid-app**: Global guards, pipes and filters skip microservice handlers in a hybrid app unless `inheritAppConfig` is set.
- **circular-modules**: A new `forwardRef()` usually means shared logic belongs in a third module.

## Skip
- **file-names**: File names and folders that follow the Nest CLI.
