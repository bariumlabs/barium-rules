---
applies_to: Django
---
# Django

## Folder structure
- **default-layout**: A project follows what `startproject` and `startapp` create:

```text
manage.py
mysite/
  settings.py
  urls.py
  asgi.py
  wsgi.py
polls/               one app per area
  admin.py
  apps.py
  models.py
  views.py
  urls.py
  tests.py
  migrations/
  templates/polls/
  static/polls/
```

- **focused-apps**: An app covers one area. A large `models.py` or `views.py` becomes a package with the same name.
- **namespaced-templates**: Templates and static files sit in a folder named after the app, or another app's file of the same name can be used.
- **app-urls**: Each app has its own `urls.py`, included by the project.

## Naming
- **model-names**: Models are singular `CapWords`, such as `OrderItem`. Fields are lowercase with underscores.
- **relation-names**: A foreign key is named after the object, `author`, not `author_id`, which Django adds. `related_name` is plural.
- **url-names**: URLs have names and an `app_name`. Code uses `reverse` and `{% url %}`, not fixed paths.
- **migration-names**: Migrations have a name that says what they do, using `--name`, not `0007_auto_...`.

## Coding style
- **settings-access**: Settings are read from `django.conf.settings`, and never changed while running.
- **logic-near-data**: Rules about one record are model methods, and reusable queries are manager or queryset methods. Views and templates stay simple.
- **built-in-first**: Django's own forms, validators, generic views and shortcuts such as `get_object_or_404` are used before custom code.
- **model-order**: A model lists fields, managers, `Meta`, `__str__`, `save`, `get_absolute_url`, then other methods.
- **few-signals**: Code in the same project calls a function rather than a signal. Signals are for reacting to other apps, and are connected in `ready()`.

## Models
- **no-null-text**: Text fields use `blank=True` without `null=True`, so there is one empty value. A unique field that can be blank is the exception.
- **choices**: Fixed values use `TextChoices` or `IntegerChoices`.
- **delete-behaviour**: `on_delete` is chosen on purpose. `CASCADE` does not remove records that must be kept.
- **database-constraints**: Rules that must always hold use `UniqueConstraint` and `CheckConstraint`. Form checks alone can be bypassed.
- **save-skips-validation**: `save()` does not run `full_clean()` or validators. Data that does not come through a form is checked first.
- **user-model**: Code uses `get_user_model()` or `settings.AUTH_USER_MODEL`, never `auth.User`. Changing the user model later is hard.
- **money-fields**: Money is a `DecimalField`, never a `FloatField`.
- **aware-times**: The current time is `timezone.now()`, not `datetime.now()`. Defaults pass the function, without brackets.
- **skipped-save**: `update()`, `bulk_create()` and `bulk_update()` skip `save()` and its signals. Check that nothing depends on them.

## Errors
- **missing-records**: `.get()` handles `DoesNotExist`, or the view uses `get_object_or_404`. `.first()` can return `None`.
- **catch-outside-atomic**: Database errors are caught outside the `atomic()` block. Catching one inside breaks the transaction.
- **form-errors**: Invalid input raises `ValidationError`, and views check `is_valid()` before using `cleaned_data`.

## Parallel work
- **atomic-writes**: Related writes use `transaction.atomic()`. By default, each query commits by itself.
- **after-commit**: Tasks, mail and cache changes use `transaction.on_commit()`, or a worker can look for a record that is not there yet.
- **database-arithmetic**: Counters use `F("stock") - 1`. Read-then-save uses `select_for_update()` inside `atomic()`.
- **get-or-create**: `get_or_create` and `update_or_create` need a unique constraint, or two requests can both create a row.
- **async-views**: Async views use the async ORM methods, such as `aget`, or `sync_to_async`. Transactions do not work in async code, so that part is one sync function.

## Reliability
- **committed-migrations**: A model change comes with its migration, and an applied migration is never edited.
- **data-migrations**: `RunPython` uses `apps.get_model()`, never an imported model, and has a reverse function.
- **staged-migrations**: Removing or renaming a field waits until no running code uses it.
- **task-backend**: The built-in task backends are for development and tests. Production needs a real backend and worker.

## Security
- **access-checks**: Every view requires sign-in or is public on purpose. Querysets are limited to what the user may see, such as `request.user.orders`.
- **mixin-order**: `LoginRequiredMixin` comes first in the list of parent classes.
- **explicit-form-fields**: `ModelForm` lists its `fields`. `"__all__"` and `exclude` expose fields added later.
- **raw-sql**: `raw()`, `extra()`, `RawSQL` and cursors receive values as `params`.
- **escaped-output**: `|safe`, `mark_safe` and `autoescape off` never touch user content. Use `format_html`.
- **csrf-protection**: `@csrf_exempt` is only for calls checked another way, such as signed webhooks.
- **safe-settings**: In production `DEBUG` is off, `ALLOWED_HOSTS` is set and `SECRET_KEY` is not in the code. `check --deploy` passes.

## Performance
- **related-queries**: Related objects used in a loop or template are loaded with `select_related` (one object) or `prefetch_related` (many).
- **work-in-database**: Counting and filtering happen in the query. Use `exists()` or `count()` when the rows themselves are not needed.
- **bulk-writes**: Many rows use `bulk_create`, `bulk_update` or `update`, not `save()` in a loop.
- **large-querysets**: Many rows use `iterator()` or pages. A paged queryset has a unique order.

## Testing
- **right-test-class**: Tests use `TestCase`, with shared data in `setUpTestData`. Locks and real commits need `TransactionTestCase`.
- **commit-callbacks**: `on_commit` code runs in `TestCase` only with `captureOnCommitCallbacks(execute=True)`.
- **query-counts**: Views that list records check `assertNumQueries`.

## Skip
- **extra-layers**: Missing service or repository layers. Django does not ask for them.
- **view-style**: The choice between function and class-based views. Both are standard.
