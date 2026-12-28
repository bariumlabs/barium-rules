---
for: TypeScript
---
# TypeScript audit

## Commands
- **compiler-check**: Finds unused variables and parameters without changing files. `--no` stops `npx` from downloading. In a repository with several projects, run it in each:

```bash
npx --no tsc --noEmit --composite false --incremental false --noUnusedLocals --noUnusedParameters
```

- **own-tools**: Run the project's lint script if it only reports. Tools such as `knip` or `madge` find unused exports and circles, but only when already installed.

## Folder structure
- **import-circles**: TypeScript allows circular imports. They show up as `undefined` or "before initialization" errors at startup, or as `forwardRef` in NestJS. Follow the imports of the most used files. `import type` disappears when compiled, so a circle made only of those is harmless at runtime.
- **index-files**: An `index.ts` that exports everything hides what is public, and can cause circles. Suggest listing the names on purpose, or importing the file directly.
- **deep-imports**: Imports such as `../../../billing/internal/x` that reach inside another area. Count which areas do it most.
- **types-far-away**: One global `types.ts` or `interfaces/` folder holding every area's types. Move each beside the code that uses it.

## Naming
- **file-name-styles**: Count `kebab-case`, `camelCase` and `PascalCase` file names, by kind of file. The most used style wins. Components may have their own.
- **type-markers**: Search for `IUser`, `TUser`, `UserInterface` and `UserType`. Report once, with counts. When most of the project does it, it is the convention.
- **same-shape-many-names**: `User`, `UserDto`, `UserData` and `UserModel` with nearly the same fields. Keep those with different jobs, such as input, storage and response. Join the rest or derive them.
- **same-name-many-shapes**: Several types called `User` or `Options` that mean different things, so automatic imports pick the wrong one.

## Splitting logic
- **many-jobs-in-a-class**: A class with many constructor parameters, or methods that share no fields. Group the methods by which dependencies they use, since each group is a likely new class or module.
- **safe-moves**: Move code to a new file and keep exporting it from the old one until callers are changed. Watch for code that runs when a file is imported, and for new circles.
- **functions-over-classes**: A class with no state, or one with only static methods, is clearer as exported functions. Classes the framework creates stay.
- **mixed-components**: A component that loads data, holds business rules and draws the screen. Move rules to plain functions first, since they are the easiest to test, then loading to a hook, composable or service.
- **large-options**: An options type with many optional fields, where only some combinations work. Suggest a union with a shared `type` field, or separate functions.
- **one-export-files**: Many tiny files with one small function each, always imported together, can be one module.

## Repeated code
- **copied-types**: A type written by hand beside the schema, table or API description it follows. Derive it, so they cannot drift apart.
- **loose-types**: Count `any`, `as`, `!` and `@ts-ignore` by folder. Report the folders with the most, and the shared type or function whose fix removes many at once.
- **checks-everywhere**: The same check for missing or wrong data in many places. Check it once where the data enters, and give the rest an exact type.

## Skip
- **stricter-settings**: Turning on every strict option at once. Suggest one, with the number of errors it brings.
