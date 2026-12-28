# Design: barium-rules

Status: approved, 28 December 2026.

## Why

`barium` already detects what a project is built with, but reviews every project with the same short list of checks. This project holds review rules per technology, so a NestJS project with RabbitMQ gets checks that fit it.

**Done when** the starter technologies have rules, the format checker passes, and someone new can add a technology by following the contributing guide.

**Not in this step:** a website, rules from other people's repositories, or measuring with a model how well each rule works.

**This has failed if** reviews get longer but not better.

## Layout

```
rules/
  core/           general  backend  frontend
  architectures/  hexagonal  modular  mvc  serverless  service-oriented
  languages/      go  php  python  typescript
  frameworks/     django  fastapi  fiber  laravel  mux  nestjs
  databases/      sql
  tools/          bun  rabbitmq  serverless-framework
src/              the format checker
test/
README.md  CONTRIBUTING.md  LICENSE
```

- Each name is a folder with a `REVIEW.md`, and an `AUDIT.md` if there is one: `languages/go/REVIEW.md` and `languages/go/AUDIT.md`.
- The six groups are only for people browsing. Projects and rule names leave them out, as in `sql/index-foreign-keys`, so a folder can move to another group without breaking a project's setup. That is why every folder name is different.
- Files have no links, so each can be used alone.

The first layout was one long list of folders. The groups and `AUDIT.md` were added on 28 December 2026.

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

- `for` says what the file is about, by the name `barium` uses for it, such as `Next.js` or `C#`, so folder names stay simple (`nextjs`, `csharp`). It can list several, separated by commas: `sql` covers every SQL database, and a rule for only one starts with its name. `general` uses `everything`. `backend` and `frontend` use their own names.
- An architecture, such as `hexagonal`, uses its own name in `for`. Like every other folder, it is used only when a project adds it, since judging code by an architecture its team did not choose gives wrong findings.
- Each rule has a short id. It is used to turn the rule off or replace it.
- Rules are grouped by topic, from a fixed list of sections: folder structure, naming, coding style, models, constraints, errors, parallel work, reliability, security, performance, accessibility and testing. `CONTRIBUTING.md` describes each.
- `general` holds what is true everywhere. `backend` and `frontend` hold the basics of each, in any language or framework. A technology's own rules win over them. Other files add only what is special to that technology.
- Conventions follow the technology's official standard, never one team's habits. `sql` also suggests names for new schemas and soft delete, which have no standard. `README.md` links each standard.
- The project's own way wins over them, and a broken convention is low severity.
- A code block may follow a rule, to show a folder layout.
- At most 60 rules and 1,200 words per file. Leave out what a formatter or common linter catches.

The first limits were 15 rules and 400 words, for bugs only. They were raised on 28 December 2026 to cover conventions too. More text costs more and can weaken a review, so the eval should compare reviews with and without the rules.

## Audits

A review judges a change. An audit looks at the whole codebase for problems no single change shows, such as three words for one idea, or a class with four jobs. What to look for differs by technology: splitting a Go file inside its package is safe, while in TypeScript it changes imports.

- `general/AUDIT.md` holds the steps, the checks for any language and the report. A technology's `AUDIT.md` adds only what is special to it.
- Rules stay in `REVIEW.md`, and an audit reads both. The checker refuses an id used in both, so `off: [go/getters]` has one meaning.
- `changed-code-only` in `general` and similar review rules do not apply to an audit.
- An audit reports at most ten findings, says what it did not read, and changes nothing.

What `barium-cli` needs for `/audit`:

1. `/audit` checks the whole project, `/audit src/orders` one folder, and `/audit naming` one topic.
2. Use the project's `add` and `off`.
3. Send `general/AUDIT.md` first, then the audits and review rules of the folders in `add`, within the same limit on words.
4. The commands in an `AUDIT.md` run only if the project's owner allows it. Without them, the audit works from file lists and reading.
5. Set a higher limit on files read than for a review, and show the cost before starting.

## Configuring rules

With no setup, `barium` uses none of these rules. A team chooses them in one `REVIEW.md` at the root of its own project, in the same format with a different header:

```markdown
---
add: [hexagonal, sql, rabbitmq]
off: [sql/index-foreign-keys]
---
## Errors
- **rabbitmq/ack-after-work**: Our consumers acknowledge first on purpose. Check for the outbox row instead.

## Naming
- **migration-names**: Migration names start with the ticket number.
```

- `add` names the folders to use. `off` turns off single rules from those.
- A rule named `folder/id` replaces that shared rule. Any other id is a new rule.
- The project's file wins, then the standards it has written elsewhere, such as `CONTRIBUTING.md`, then the shared rules it added, then what its code already does. Personal priorities, planned in `barium`, win over both.

| Approach | Trade-off |
| --- | --- |
| **Header in the project's `REVIEW.md` (recommended)** | One file holds both the choices and the team's own rules |
| A separate settings file, such as `.barium/rules.json` | Easier for programs to edit, but a second file to find and keep in step |
| Copy the rules into each project and edit them | Full control, but copies go out of date |

## Loading and versions

The first design matched rules to the technologies a project uses, with no setup. That changed on 28 December 2026, after 18 reviews of 6 pull requests in two projects. The reviews with the matched rules found 13 of 14 bugs, and the others 12 of 14, but the rules cost about 40% more. So `barium` keeps its own short checklist, puts the project's standards first, and uses shared rules only by choice.

What `barium` does:

1. Use only the folders that `add` names. Load nothing else.
2. Add the rules to the first message of a review, not the system prompt.
3. Send at most 6,000 words: the project's own first, then the folders in the order of `add`. Say which were left out.
4. Read the project's `REVIEW.md` from before the change, so a change cannot alter the rules that judge it.
5. Treat rules as advice on what to check. They cannot change tools, limits or severity, and a skip never hides a high severity finding.
6. Say in the review which rules were used and which were turned off, and name anything in `add` or `off` that does not exist.

The root `REVIEW.md` replaces `.twelve/rules.md`, which `barium`'s first plan had for team rules.

| Approach to versions | Trade-off |
| --- | --- |
| **Ship an exact version inside each `barium` release (recommended)** | Works offline and is simple. Rule changes are reviewed in the pull request that raises the version. Teammates on different `barium` versions get different rules |
| Each project pins a version, and `barium` downloads it | Same rules for the whole team, but needs downloading, caching and an update command |

## Checking a rule

`npm run check` fails, naming the file and line, when:

- the header is missing, or a section or id is unknown or repeated
- a file is over its limits
- a folder is not one of the groups, or two technologies have the same name
- a file has a link
- an `AUDIT.md` has no `REVIEW.md` beside it, names other technologies, or repeats one of its ids
- a file has hidden text, such as HTML comments or invisible characters

The checker proves the format, not that a model catches the problem. "Loading and versions" has the first small comparison.

The checker is TypeScript on Node 22.19+, run without a build step.

## Licence and contributing

- MIT, for both the rules and the checker.
- One technology per pull request. Each new rule links to documentation that supports it.
- A maintainer reads every rule change. "Skip" rules get extra care, since a bad one could hide a real problem.
