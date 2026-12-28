---
applies_to: PHP
---
# PHP

## Folder structure
- **autoloaded-classes**: Classes load through Composer with PSR-4: the namespace matches the folder, and the file name matches the class exactly, including letter case. A wrong case works on a Mac and fails on Linux.
- **one-class-per-file**: Each class, interface, trait or enum has its own file and a namespace.
- **declare-or-run**: A file either declares classes and functions, or runs code. It does not do both.
- **public-entry**: Only the public folder is reachable from the web. Code, settings and `vendor/` are outside it.
- **committed-lock-file**: An application commits `composer.lock`, and never `vendor/`.

## Naming
- **letter-case**: Classes, interfaces, traits, enums and enum cases are `PascalCase`. Methods are `camelCase`. Class constants are `UPPER_CASE`.
- **short-forms**: Short forms are treated as words: `HttpClient` and `userId`, not `HTTPClient` and `userID`.
- **no-underscore-prefix**: Private properties and methods do not start with `_`.
- **property-style**: Properties and variables use one style across the project. PSR sets none.

## Coding style
- **strict-comparison**: Comparisons use `===` and `!==`. With `==`, `"1e3"` equals `"1000"`, and `null` equals `0`, `""` and `false`.
- **strict-search**: `in_array` and `array_search` pass `true` as the last argument. `array_search` can return key `0`, so compare its result with `=== false`.
- **falsy-values**: `empty()` and truthiness checks treat `0` and `"0"` as missing. Use `??` or `=== null` when those are valid.
- **match-over-switch**: `match` compares strictly and fails on an unknown value. `switch` compares loosely and continues silently.
- **declared-types**: Parameters, return values and properties have types. `mixed` needs a reason.
- **strict-types**: New files follow the project on `declare(strict_types=1)`. Without it, PHP silently converts `"5"` to `5`.
- **no-hidden-globals**: Functions do not use `global`, `extract()` or variable variables. Classes receive what they need through the constructor.
- **reference-loops**: After `foreach ($items as &$item)`, call `unset($item)`, or a later assignment changes the last item.
- **no-error-hiding**: The `@` operator does not hide warnings.

## Models
- **enums-for-fixed-values**: Fixed values are an `enum`, not text or class constants. `tryFrom()` handles outside values, since `from()` throws.
- **readonly-values**: Objects that only hold values are `readonly`.
- **shapes-as-classes**: An array with fixed keys passed between classes becomes a class. Where an array stays, its shape is documented.
- **immutable-dates**: Dates are `DateTimeImmutable`. `DateTime` changes in place for everyone who holds it.
- **exact-money**: Money is whole minor units or uses BCMath, never `float`. Floats are not compared with `==`.
- **honest-null**: A type is nullable only when `null` means something, and callers handle it.

## Errors
- **specific-exceptions**: Code throws and catches specific exceptions. Catching `Exception` misses `TypeError` and other `Error` types, and catching `Throwable` belongs at the edge of the app.
- **keep-previous**: A new exception passes the original as `previous`.
- **false-on-failure**: Functions such as `file_get_contents`, `strpos` and `preg_match` return `false` on failure, which is checked with `===`.
- **json-errors**: `json_decode` and `json_encode` use `JSON_THROW_ON_ERROR`. Otherwise `json_decode` returns `null` for invalid input.
- **no-errors-shown**: `display_errors` is off in production, and errors are logged. No `var_dump`, `dd` or `print_r` remains.

## Parallel work
- **file-locks**: Files written by several requests use `flock` or `LOCK_EX`, or are written to a temporary file and renamed.
- **session-lock**: File sessions block a user's other requests while open. Long work calls `session_write_close()` first.
- **long-running-state**: In workers and servers that stay running, static properties and singletons keep data from earlier requests or jobs.

## Reliability
- **network-timeouts**: Every cURL, stream or client call sets a timeout. By default, a cURL transfer never times out.
- **large-data**: Large files and results are read in parts or with a generator, not loaded into memory.
- **version-support**: The change uses only what the PHP version in `composer.json` supports.

## Security
- **prepared-statements**: Queries use prepared statements with bound values. Table and column names come from a fixed list.
- **escaped-output**: Values in HTML pass through `htmlspecialchars` or the template's escaping.
- **password-functions**: Passwords use `password_hash` and `password_verify`, never `md5`, `sha1` or a home-made salt.
- **secure-random**: Tokens use `random_bytes` or `random_int`, never `rand`, `mt_rand` or `uniqid`. Secrets are compared with `hash_equals`.
- **unsafe-unserialize**: `unserialize` never receives outside data. Use JSON.
- **command-injection**: `exec`, `shell_exec`, `include` and `eval` never receive outside input. Unavoidable arguments pass through `escapeshellarg`.
- **checked-uploads**: Uploads get a new name, have their real type and size checked, and are stored where they cannot run.

## Testing
- **static-analysis**: The change does not add to the PHPStan or Psalm baseline, or ignore errors without a reason.

## Skip
- **code-layout**: Layout covered by PER Coding Style, such as braces, spacing and the order of `use` lines.
