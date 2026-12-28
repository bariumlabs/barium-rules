---
applies_to: Python
---
# Python

## Folder structure
- **package-layout**: Code is in a package, either under `src/` or at the root. Both are standard, so follow the project. Project settings are in `pyproject.toml`.
- **clear-imports**: Imports are at the top and absolute, or explicitly relative. No `from module import *`.
- **circular-imports**: Two modules do not import each other. Moving an import inside a function hides the problem, and needs a reason.
- **no-work-on-import**: Importing a module does not connect, read files or start work. Scripts run under `if __name__ == "__main__":`.
- **shadowed-modules**: A file is not named after a standard module, such as `random.py` or `logging.py`.

## Naming
- **letter-case**: Functions, methods, variables and modules are `snake_case`. Classes are `CapWords`. Constants are `UPPER_CASE`. Packages are short and lowercase.
- **error-names**: Exceptions that are errors end in `Error`: `PaymentDeclinedError`.
- **non-public-names**: One leading underscore marks what is not public. Two are only for avoiding clashes in subclasses.
- **shadowed-builtins**: Names do not hide built-ins, such as `list`, `id` or `type`. Add an underscore at the end, or use a better word.

## Coding style
- **mutable-defaults**: A default argument is not a list, dict, set or a call such as `datetime.now()`. It is created once and shared by every call. Use `None`.
- **none-checks**: `None` is compared with `is`. `if value:` also rejects `0`, `""` and empty lists.
- **with-statement**: Files, locks, connections and temporary files are opened with `with`.
- **changed-while-looping**: A list or dict is not changed while looping over it.
- **late-closures**: A function made in a loop sees the variable's last value. Bind it as a default argument.
- **used-up-iterators**: A generator, `map` or `zip` can be read only once.
- **uneven-zip**: `zip` silently drops extra items. Use `strict=True` when lengths must match.
- **readable-comprehensions**: A comprehension with several loops or conditions becomes a normal loop.
- **logging-not-print**: Logging uses `logging.getLogger(__name__)`, with values passed as arguments, not `print`.

## Models
- **type-hints**: Public functions have type hints. `Any` and `# type: ignore` need a reason. Hints are not checked at runtime.
- **structured-data**: Data with fixed fields is a dataclass, Pydantic model or `TypedDict`, not a loose dict.
- **dataclass-defaults**: Mutable defaults use `field(default_factory=list)`. Values that must not change use `frozen=True`.
- **enums-for-fixed-values**: Fixed values are an `Enum` or `Literal`, not repeated text.
- **aware-datetimes**: Moments carry a time zone: `datetime.now(UTC)`. `utcnow()` is deprecated and returns one without.
- **exact-money**: Money is `Decimal` made from text, or whole minor units. `Decimal(0.1)` keeps the float's error.

## Errors
- **specific-except**: `except` names the expected exceptions. A bare `except:` also catches Ctrl+C and exit. `except Exception` belongs at the edge of the app.
- **small-try**: The `try` block holds only the lines that can fail as expected.
- **keep-the-cause**: Replacing an exception uses `raise NewError(...) from error`. Passing it on uses plain `raise`.
- **logged-traceback**: `logger.exception()` inside `except` keeps the traceback.
- **no-assert-checks**: `assert` is not used for input or access checks, since `python -O` removes it.
- **return-in-finally**: `finally` does not `return`, which hides the exception.

## Parallel work
- **right-tool**: Waiting work uses `asyncio` or threads. Heavy calculation uses processes, since threads share one lock in standard Python.
- **blocked-event-loop**: `async` code does not call `time.sleep`, `requests` or other blocking work. Use an async library or `asyncio.to_thread`.
- **lost-tasks**: The result of `asyncio.create_task` is kept, or the task can disappear before it finishes. `TaskGroup` does this and passes on errors.
- **gather-failures**: `asyncio.gather` raises the first error while the others keep running. `TaskGroup` cancels them.
- **cancelled-tasks**: `CancelledError` is raised again after cleanup, not swallowed.
- **shared-state**: Data changed by several threads has a lock. `count += 1` is not safe.

## Reliability
- **network-timeouts**: Every network call sets a timeout. `requests` has none by default.
- **large-data**: Large files and results are read in parts, not with `read()` or `list()`.
- **pinned-dependencies**: An application commits its lock file. A library gives ranges instead.
- **file-encoding**: Text files are opened with `encoding="utf-8"`.

## Security
- **bound-queries**: SQL values are passed as parameters, never with f-strings or `%`.
- **unsafe-loading**: `pickle`, `eval`, `exec` and `yaml.load` never receive outside data. Use JSON or `yaml.safe_load`.
- **shell-commands**: `subprocess` receives a list of arguments, without `shell=True`.
- **secure-random**: Tokens use `secrets`, never `random`, and are compared with `hmac.compare_digest`.
- **untrusted-paths**: File names from outside are resolved and must stay in the intended folder. Archives from outside are extracted with `filter="data"`.

## Testing
- **patched-where-used**: `mock.patch` targets the name where it is used, not where it is defined.
- **checked-mocks**: Mocks use `autospec=True`, so a wrong method or argument fails. `spec` alone catches only wrong names.

## Skip
- **formatting**: Anything Black, Ruff or isort handles, such as line length and import order.
