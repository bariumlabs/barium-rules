# Design: barium-rules

Status: approved, 28 December 2026.

## Why

`barium` already detects what a project is built with, but reviews every project with the same short list of checks. This project holds review rules per technology, so a NestJS project with RabbitMQ gets checks that fit it.

**Done when** the starter technologies have rules, the format checker passes, and someone new can add a technology by following the contributing guide.

**Not in this step:** loading the rules in `barium`, a website, rules from other people's repositories, or measuring with a model how well each rule works.

**This has failed if** reviews get longer but not better.

## Layout

```
rules/
  core/           general.md  backend.md  frontend.md
  architectures/  hexagonal.md  modular.md  mvc.md  serverless.md  service-oriented.md
  languages/      go.md  php.md  python.md  typescript.md
  frameworks/     django.md  fastapi.md  fiber.md  laravel.md  mux.md  nestjs.md
  databases/      sql.md
  tools/          bun.md  rabbitmq.md  serverless-framework.md
src/              the format checker
test/
README.md  CONTRIBUTING.md  LICENSE
```

- One file per technology or architecture, in one of six fixed groups.
- The groups are only for people browsing. Projects and rule names leave them out, as in `sql/index-foreign-keys`, so a file can move to another group without breaking a project's setup. That is why every file name is different.
- A file must be complete, with no links. If one ever needs more detail than its limits allow, this can change.

The first layout had a folder with a `REVIEW.md` for each technology. It was replaced on 28 December 2026, when architectures were added, because the list had grown long and mixed.

## Format of a file

```markdown
---
for: RabbitMQ
---
# RabbitMQ

## Naming
- **queue-names**: A queue is named after who reads it and why, such as `billing.order-placed`.

## Errors
- **ack-after-work**: Acknowledge a message only after its work is saved. Otherwise a crash loses it.

## Skip
- **small-delays**: Tuning prefetch without a measured problem.
```

- `for` is the exact name `barium` detects, such as `Next.js` or `C#`, so file names stay simple (`nextjs`, `csharp`). It can list several, separated by commas: `sql` covers every SQL database, and a rule for only one starts with its name. `general` uses `everything`. `backend` and `frontend` use their own names, and "Loading and versions" says when they apply.
- An architecture, such as `hexagonal`, uses its own name in `for`. It is never detected, only added by a project, since judging code by an architecture its team did not choose gives wrong findings.
- Each rule has a short id. It is used to turn the rule off or replace it.
- Rules are grouped by topic, from a fixed list of sections: folder structure, naming, coding style, models, constraints, errors, parallel work, reliability, security, performance, accessibility and testing. `CONTRIBUTING.md` describes each.
- `general` holds what is true everywhere. `backend` and `frontend` hold the basics of each, in any language or framework. A technology's own rules win over them. Other files add only what is special to that technology.
- Conventions follow the technology's official standard, never one team's habits. `sql` also suggests names for new schemas and soft delete, which have no standard. `README.md` links each standard.
- The project's own way wins over them, and a broken convention is low severity.
- A code block may follow a rule, to show a folder layout.
- At most 60 rules and 1,200 words per file. Leave out what a formatter or common linter catches.

The first limits were 15 rules and 400 words, for bugs only. They were raised on 28 December 2026 to cover conventions too. More text costs more and can weaken a review, so the eval should compare reviews with and without the rules.

## Configuring rules

With no setup, `barium` uses `general` plus the rules that match the project. To change that, a team adds one `REVIEW.md` at the root of its own project, in the same format with a different header:

```markdown
---
add: [hexagonal]
off: [typescript, sql/index-foreign-keys]
---
## Errors
- **rabbitmq/ack-after-work**: Our consumers acknowledge first on purpose. Check for the outbox row instead.

## Naming
- **migration-names**: Migration names start with the ticket number.
```

- `add` uses an architecture, or a technology that was not detected. `off` turns off a technology or one rule.
- A rule named `file/id` replaces that shared rule. Any other id is a new rule.
- The project's file wins over shared rules. An added architecture wins over the technologies' rules, because the team chose it. Personal priorities, planned in `barium`, win over both.

| Approach | Trade-off |
| --- | --- |
| **Header in the project's `REVIEW.md` (recommended)** | One file holds both the choices and the team's own rules |
| A separate settings file, such as `.barium/rules.json` | Easier for programs to edit, but a second file to find and keep in step |
| Copy the rules into each project and edit them | Full control, but copies go out of date |

## Loading and versions

What `barium-cli` needs later:

1. Match each name in `for` against the detected technologies, leaving out development-only ones. Load a file once, even when several names match. Load a language only when the change touches its files.
   `barium` must first learn to detect these:
   - `gorilla/mux`: the Go module `github.com/gorilla/mux`.
   - `Bun`: a `bun.lock` or `bun.lockb` file, or the npm package `@types/bun`.
   - `Serverless Framework`: a `serverless.yml`, or the same name ending in `.yaml`, `.json`, `.toml`, `.js` or `.ts`.
2. Work out `backend` and `frontend`, which are not technologies it detects. Use only the sides the change touches:
   - `backend`: the changed files belong to a package with a server framework, database or queue.
   - `frontend`: they belong to a package with React, Vue, Angular or Svelte, or are templates or styles, such as `.html` or `.css`.
   - Next.js can be both.
3. Add the rules to the first message of a review, not the system prompt, because the changed files are only known by then.
4. Send at most 6,000 words of rules: the project's own first, then the architectures it added, `general`, `backend` or `frontend`, languages, frameworks, databases and tools. Say which were left out.
5. Read the project's `REVIEW.md` from the target branch, so a change cannot alter the rules that judge it.
6. Use `general` in place of the checks now written into the prompt, so they live in one place.
7. Treat rules as advice on what to check. They cannot change tools, limits or severity, and a skip never hides a high severity finding.
8. Say in the review which rules were used and which were turned off.

`barium`'s plan puts team rules in `.twelve/rules.md`. The root `REVIEW.md` would replace that.

| Approach to versions | Trade-off |
| --- | --- |
| **Ship an exact version inside each `barium` release (recommended)** | Works offline and is simple. Rule changes are reviewed in the pull request that raises the version. Teammates on different `barium` versions get different rules |
| Each project pins a version, and `barium` downloads it | Same rules for the whole team, but needs downloading, caching and an update command |

## Checking a rule

`npm run check` fails, naming the file and line, when:

- the header is missing, or a section or id is unknown or repeated
- a file is over its limits
- a folder is not one of the groups, or two files have the same name
- a file has a link
- a file has hidden text, such as HTML comments or invisible characters

The checker proves the format, not that a model catches the problem. Testing that costs money and needs `barium` to load the rules, so it comes later.

The checker is TypeScript on Node 22.19+, run without a build step.

## Licence and contributing

- MIT, for both the rules and the checker.
- One technology per pull request. Each new rule links to documentation that supports it.
- A maintainer reads every rule change. "Skip" rules get extra care, since a bad one could hide a real problem.
