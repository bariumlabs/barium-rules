---
applies_to: Laravel
---
# Laravel

## Folder structure
- **default-layout**: Code goes where `php artisan make:` puts it. Folders under `app/` appear when first needed:

```text
app/
  Console/Commands/
  Events/
  Exceptions/
  Http/
    Controllers/
    Middleware/
    Requests/        form requests
    Resources/       API responses
  Jobs/
  Listeners/
  Mail/
  Models/
  Notifications/
  Policies/
  Providers/
  Rules/
bootstrap/app.php    middleware and exception handling
config/
database/            factories, migrations, seeders
resources/views/
routes/              web.php, api.php, console.php
tests/               Feature, Unit
```

- **thin-controllers**: Controllers authorize, validate, call the work and return a response. A complex action becomes its own class.
- **thin-commands**: Artisan commands stay light and pass the work to a service or job.
- **registration-only**: A provider's `register` method only binds into the container. Listeners, routes and anything using another service go in `boot`.

## Naming
- **class-names**: Models are singular: `OrderItem`. Other classes end in their type: `OrderController`, `StoreOrderRequest`, `OrderResource`, `OrderPolicy`. Jobs and events say what they do or what happened: `ProcessPodcast`, `OrderShipped`.
- **table-names**: Tables are plural `snake_case`: `order_items`. Pivot tables join the singular names in alphabetical order: `role_user`. Foreign keys are `user_id`.
- **resource-actions**: Controllers use `index`, `create`, `store`, `show`, `edit`, `update` and `destroy`. Other actions suggest another controller.
- **route-names**: Resource addresses are plural, such as `/photos/{photo}`, and routes are named `photos.show`. Links use `route()`, not fixed addresses.
- **policy-names**: `OrderPolicy` sits in `app/Policies`, or Laravel does not find it by itself.

## Coding style
- **env-in-config-only**: `env()` is called only in `config/` files. Elsewhere it returns `null` once the configuration is cached. Use `config()`.
- **framework-first**: Laravel's own feature is used before custom code, such as validation rules, casts, scopes, collections and policies.
- **injection-or-facades**: Both are standard. A class that uses many facades is probably doing too much.
- **filter-in-database**: Filtering, counting and sorting happen in the query, not on a collection after `get()` or `all()`.
- **clean-views**: Blade views show data. They do not run queries or hold business rules.

## Models
- **form-requests**: More than simple validation lives in a form request, with its `authorize` method.
- **validated-only**: Saving uses `$request->validated()` or `safe()`, never `$request->all()`.
- **mass-assignment**: Fillable fields are listed, with `#[Fillable]` or `$fillable`. Fields such as `is_admin` and `user_id` are not among them, and models are not left unguarded.
- **casts**: Dates, enums, JSON, decimals and encrypted values use casts.
- **api-resources**: API responses use a resource class. Returning a model exposes every column that is not hidden.
- **hidden-fields**: Passwords, tokens and secrets are hidden on the model.
- **model-binding**: Routes receive models through binding. Nested routes use scoped bindings, so a child must belong to its parent.
- **skipped-events**: Mass `update` and `delete` queries do not fire model events or observers. Check that nothing depends on them.

## Errors
- **central-handling**: Exceptions are reported and rendered in `bootstrap/app.php` or on the exception class, not with the same `try` in every controller.
- **report-and-continue**: A caught exception that does not stop the work is passed to `report()`.
- **find-or-fail**: `findOrFail` or model binding gives a 404. After `find` or `first`, `null` is handled.
- **http-client-failures**: Laravel's HTTP client does not throw on 400 or 500 responses. Call `throw()` or check the result.
- **failed-jobs**: A job that matters handles its final failure in `failed()`.

## Parallel work
- **dispatch-after-commit**: Jobs, mail and queued listeners sent inside a transaction can run before it commits. Use `afterCommit()` or the `after_commit` setting.
- **transactions**: Related writes use `DB::transaction()`. Jobs, mail and HTTP calls stay outside it.
- **atomic-changes**: Counters use `increment()`. Read-then-write uses `lockForUpdate()` in a transaction, or `Cache::lock()`.
- **first-or-create**: `firstOrCreate` and `updateOrCreate` need a unique index, or two requests can both insert.
- **overlapping-tasks**: Scheduled tasks that must not overlap use `withoutOverlapping()`, and `onOneServer()` when several servers run the scheduler.
- **stale-singletons**: Under Octane and queue workers, singletons and static properties outlive a request. They do not hold the request, user or container.

## Reliability
- **repeatable-jobs**: A job can run twice, so running it again is safe.
- **job-limits**: Jobs set their tries, backoff and timeout. The timeout is several seconds shorter than the connection's `retry_after`, or the job runs twice.
- **small-jobs**: Jobs receive models or ids, not large data. Loaded relationships are left out with `withoutRelations()` when not needed.
- **slow-work-queued**: Mail, reports and calls to other services are queued when the user need not wait.
- **outside-calls**: HTTP calls set a `timeout`. The default is 30 seconds.
- **safe-migrations**: A migration that has run elsewhere is never edited. Dropping or renaming a column waits until no running code uses it.
- **restarted-workers**: Deployments restart queue workers, which otherwise keep running the old code.

## Security
- **authorized-actions**: Every action checks a policy or gate. Being signed in is not enough.
- **raw-queries**: `DB::raw`, `whereRaw` and `orderByRaw` use bindings. Column names never come from the request.
- **unescaped-output**: `{!! !!}` never shows user content.
- **stored-files**: Uploads are validated and stored with a generated name, never the client's.
- **unique-ignore**: `Rule::unique()->ignore()` never receives request input, which allows SQL injection.
- **rate-limits**: Sign-in, password reset and costly routes use `throttle` or a rate limiter.
- **debug-off**: `APP_DEBUG` is `false` in production, and `.env` is not committed.

## Performance
- **eager-loading**: Relationships used in a loop, view or resource are loaded with `with()`. `preventLazyLoading()` outside production finds missed ones.
- **count-in-query**: Counting related records uses `withCount()`, not loading them.
- **large-results**: Many rows use `paginate`, `chunkById` or `lazyById`. `chunk` skips rows when the loop changes the column it filters on.

## Testing
- **feature-tests-first**: Most tests are feature tests that make real requests. Unit tests do not start Laravel.
- **test-data**: Tests use factories and `RefreshDatabase`.
- **faked-services**: Mail, queues, events and HTTP calls are faked, with `Http::preventStrayRequests()`.

## Skip
- **extra-layers**: Missing repository, service or action classes. Laravel does not ask for them.
- **pint-style**: Anything Laravel Pint formats.
