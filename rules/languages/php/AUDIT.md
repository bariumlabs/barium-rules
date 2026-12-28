---
for: PHP
---
# PHP audit

## Commands
- **class-locations**: Finds classes whose name and file do not match PSR-4, without writing files or running the project's scripts:

```bash
composer dump-autoload --optimize --strict-psr --dry-run --no-scripts --no-plugins
```

- **own-tools**: Run PHPStan or Psalm with the project's settings when it is installed. A large baseline file shows where old problems were set aside, so count them by folder.

## Folder structure
- **namespace-and-folder**: Namespaces that do not follow folders, or classes loaded with `require`. Moving them to PSR-4 comes before other changes.
- **mixed-files**: Files that both declare classes or functions and do work when loaded, such as printing or connecting. PSR-1 keeps these apart.
- **global-functions**: Helper files with many unrelated functions, loaded everywhere through `files` in `composer.json`. Group them by subject.
- **pages-with-everything**: Scripts that read `$_GET`, query and print HTML in one file. Move the queries and rules out first, and leave the page as it is.

## Naming
- **class-suffixes**: Count how interfaces, abstract classes and traits are named, such as `CacheInterface` beside `Cache`. PHP does not require suffixes, so the project's most used way wins.
- **method-case**: `snake_case` methods beside `camelCase` ones. PSR-1 asks for `camelCase`. Methods a framework or test tool expects stay.
- **names-against-content**: Classes ending in `Helper`, `Manager` or `Util`. Say what each really does, and suggest that as its name.

## Splitting logic
- **many-jobs-in-a-class**: A class with many constructor parameters, or methods that use different ones. Group the methods by the properties they use, since each group is a likely new class.
- **traits-as-storage**: Traits used by only one class, or that expect properties they do not declare. They move code out of sight without separating it. Suggest a class that is passed in.
- **deep-inheritance**: Several levels of parent classes, or a base class full of helpers. Suggest passing in what the child needs.
- **hidden-dependencies**: `new`, static calls, singletons or `global` inside business code. Pass the object to the constructor, starting with those that reach a database or network.
- **safe-moves**: Before moving or renaming a class or method, search for its name as text, since containers, templates, settings and stored `serialize` data can hold it. Keep the old name with `class_alias` or a method that calls the new one, until nothing uses it.

## Repeated code
- **arrays-as-objects**: The same array keys read in many files, such as `$order['total_amount']`. Suggest a small class with typed properties, starting where the array is created.
- **repeated-queries**: The same query or condition written in many places, such as "active and not deleted". Give it one named method.
- **repeated-values**: Fixed texts such as `'pending'` compared in many files. From PHP 8.1 an enum fits, and before that class constants. Check `composer.json` for the version.

## Skip
- **types-everywhere**: Adding `declare(strict_types=1)` or types to every file at once. It can change behaviour, so suggest it file by file, with tests.
- **framework-style**: What the framework does on purpose, such as facades in Laravel.
