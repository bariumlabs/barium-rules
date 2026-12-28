---
applies_to: FastAPI
---
# FastAPI

## Folder structure
- **default-layout**: Beyond one file, a project follows the layout in FastAPI's documentation:

```text
app/
  __init__.py
  main.py            creates the app and includes the routers
  dependencies.py    shared dependencies
  routers/
    items.py
    users.py
  internal/
    admin.py
```

- **router-per-area**: Related routes share an `APIRouter`, which sets their `prefix`, `tags`, `responses` and `dependencies` once.
- **settings-class**: Settings are a `BaseSettings` class, checked at startup and reached through a cached dependency, not `os.environ` across the code.

## Naming
- **route-names**: Paths are plural nouns, such as `/items/{item_id}`, and the HTTP method is the verb.
- **model-names**: Models for one thing share a name: `UserBase`, `UserCreate`, `UserUpdate` and `UserPublic`.
- **function-names**: Route functions say what they do, such as `read_items` or `create_item`. The name appears in the API documentation.

## Coding style
- **annotated-parameters**: Parameters and dependencies use `Annotated[Session, Depends(get_session)]`, not `= Depends(...)`. One used often gets a name, such as `SessionDep`.
- **dependencies-for-sharing**: Sessions, the current user and shared checks come from `Depends`, not globals or repeated code.
- **fixed-paths-first**: `/users/me` is declared before `/users/{user_id}`, or it never matches.
- **thin-routes**: Longer business logic moves out of the route function, where it can be tested and reused.

## Models
- **typed-input**: Bodies are Pydantic models, not `dict` or `Request.json()`. Limits use `Field`, `Query` and `Path`.
- **separate-models**: Input, output and database models are separate, sharing a base. Input never accepts fields such as `id` or `is_admin`.
- **filtered-output**: Every route has a return type or `response_model`, which removes other fields. Returning a database object without one can leak a password hash.
- **response-model-priority**: When both are given, `response_model` wins over the return type.
- **unfiltered-responses**: Returning a `Response` directly, such as `JSONResponse`, skips the filtering and checks.
- **partial-updates**: `PATCH` uses `model_dump(exclude_unset=True)`, or fields left out are overwritten with defaults.
- **pydantic-version**: Code uses the methods of the installed Pydantic: `model_dump` and `field_validator` in version 2, not `dict` and `validator`.

## Errors
- **raise-http-exception**: `HTTPException` is raised, not returned, with the right status code.
- **exception-handlers**: Errors shared by many routes are turned into responses by one `@app.exception_handler`.
- **reraise-in-yield**: A dependency with `yield` that catches an exception raises it again, or the failure stays hidden.
- **safe-details**: `detail` never holds a raw exception, query or stack trace.
- **right-status**: Creating returns 201 and deleting without a body returns 204, set with `status_code`.

## Parallel work
- **async-or-def**: `async def` only awaits. A route that calls a blocking library is a plain `def`, which runs in a thread. Blocking inside `async def` stops every request.
- **blocking-helpers**: A plain helper called from `async def` is not moved to a thread. Only routes and dependencies are.
- **session-per-request**: Each request has its own database session. One session is not shared by tasks running at once.
- **shared-globals**: Global variables are not shared between worker processes, and threads can change them at the same time.
- **small-background-tasks**: `BackgroundTasks` runs in the same process and is lost if it stops. Heavy or important work goes to a queue.

## Reliability
- **commit-before-response**: Code after `yield` normally runs once the response is sent. Commit before returning, or a failed commit looks like success.
- **cleanup-in-finally**: Dependencies with `yield` release what they opened in `finally`.
- **lifespan-resources**: Pools and clients are opened once with a lifespan handler or dependency, not per request. `on_event` is deprecated.
- **migrations**: Production tables come from migrations, such as Alembic, not `create_all` at startup.

## Security
- **protected-routes**: Protected routes depend on the current user, best set on the router. The user's right to that record is checked too.
- **token-checks**: Tokens are verified with a fixed list of algorithms and an expiry. The secret comes from settings.
- **password-hashing**: Passwords are hashed with a library such as `pwdlib`.
- **cors-origins**: CORS lists its origins. `"*"` does not work with cookies or `Authorization` headers.
- **upload-limits**: Uploads use `UploadFile`, not `bytes`, which loads everything into memory. Size and type are checked.

## Performance
- **paged-lists**: Lists take `limit` and `offset`, with a maximum such as `Query(le=100)`.
- **lazy-loading**: Relationships in the response are loaded up front. Lazy loading runs a query per item, and fails with async sessions.

## Testing
- **replaced-dependencies**: Tests use `TestClient` and `app.dependency_overrides`, and clear the overrides afterwards.
- **async-tests**: Tests that must await use `httpx.AsyncClient`. It does not run lifespan events by itself.

## Skip
- **extra-layers**: Missing service, repository or `crud` layers. FastAPI does not ask for them.
