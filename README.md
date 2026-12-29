# barium-rules

Code review rules for backends, frontends, languages, frameworks, databases, tools and architectures, written for the `barium` review agent. They are plain markdown, so other review tools and people can use them too.

**Status:** first version. `barium` downloads the latest release when it reviews a project whose `REVIEW.md` adds some of these rules.

## Rules

### Core

| Folder | For | Standard it follows |
| --- | --- | --- |
| [general](rules/core/general/REVIEW.md) | Every project | [Google's review guide](https://google.github.io/eng-practices/review/reviewer/looking-for.html), [OWASP cheat sheets](https://cheatsheetseries.owasp.org/) |
| [backend](rules/core/backend/REVIEW.md) | Any server, in any language | [HTTP](https://www.rfc-editor.org/rfc/rfc9110.html), [Twelve-Factor App](https://12factor.net/) and OWASP's [REST](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html) and [access](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) guides |
| [frontend](rules/core/frontend/REVIEW.md) | Any web interface, in any framework | [WCAG 2.2](https://www.w3.org/TR/WCAG22/) level AA, [Web Vitals](https://web.dev/articles/vitals) and OWASP's [cross-site scripting](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html) and [HTML5](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html) guides |

### Architectures

Code alone does not prove which architecture a team chose, so add the one yours did. A project can use several, such as modules that are hexagonal inside.

Architectures have no single official standard, so these rules keep to what their main sources agree on.

| Folder | For | Standard it follows |
| --- | --- | --- |
| [hexagonal](rules/architectures/hexagonal/REVIEW.md) | Hexagonal architecture, also called ports and adapters | [Alistair Cockburn's original article](https://alistair.cockburn.us/hexagonal-architecture) and [AWS's guide](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/hexagonal-architecture.html) |
| [modular](rules/architectures/modular/REVIEW.md) | One application split into modules, also called a modular monolith | [Spring Modulith's rules for modules](https://docs.spring.io/spring-modulith/reference/verification.html), applied to any language |
| [mvc](rules/architectures/mvc/REVIEW.md) | Model, view, controller | [Martin Fowler's history of the pattern](https://martinfowler.com/eaaDev/uiArchs.html) and [Microsoft's overview](https://learn.microsoft.com/en-us/aspnet/core/mvc/overview) |
| [serverless](rules/architectures/serverless/REVIEW.md) | Functions on any cloud. The Serverless Framework has its own folder | AWS's [design principles](https://docs.aws.amazon.com/wellarchitected/latest/serverless-applications-lens/general-design-principles.html) and [patterns to avoid](https://docs.aws.amazon.com/lambda/latest/dg/concepts-event-driven-architectures.html) |
| [service-oriented](rules/architectures/service-oriented/REVIEW.md) | Service-oriented architecture, including microservices | The [OASIS reference model](https://docs.oasis-open.org/soa-rm/v1.0/soa-rm.html), [AWS's overview](https://aws.amazon.com/what-is/service-oriented-architecture/) and [Microsoft's microservices guide](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/microservices) |

### Languages

| Folder | For | Standard it follows |
| --- | --- | --- |
| [go](rules/languages/go/REVIEW.md) | Go | [Effective Go](https://go.dev/doc/effective_go), [Go Code Review Comments](https://go.dev/wiki/CodeReviewComments) and the official [module layout](https://go.dev/doc/modules/layout) |
| [php](rules/languages/php/REVIEW.md) | PHP | [PSR-1](https://www.php-fig.org/psr/psr-1/), [PSR-4](https://www.php-fig.org/psr/psr-4/), [PER Coding Style](https://www.php-fig.org/per/coding-style/) and the [PHP manual](https://www.php.net/manual/en/) |
| [python](rules/languages/python/REVIEW.md) | Python | [PEP 8](https://peps.python.org/pep-0008/), the [Python documentation](https://docs.python.org/3/) and the [packaging guide](https://packaging.python.org/en/latest/discussions/src-layout-vs-flat-layout/) |
| [typescript](rules/languages/typescript/REVIEW.md) | TypeScript | [TypeScript handbook](https://www.typescriptlang.org/docs/handbook/intro.html) and its [do's and don'ts](https://www.typescriptlang.org/docs/handbook/declaration-files/do-s-and-don-ts.html). It sets no naming style, so [Google's TypeScript guide](https://google.github.io/styleguide/tsguide.html) fills that in |

### Frameworks

| Folder | For | Standard it follows |
| --- | --- | --- |
| [django](rules/frameworks/django/REVIEW.md) | Django | [Django documentation](https://docs.djangoproject.com/en/stable/), its [coding style](https://docs.djangoproject.com/en/dev/internals/contributing/writing-code/coding-style/) and the files `startproject` and `startapp` create |
| [fastapi](rules/frameworks/fastapi/REVIEW.md) | FastAPI | [FastAPI documentation](https://fastapi.tiangolo.com/tutorial/bigger-applications/) |
| [fiber](rules/frameworks/fiber/REVIEW.md) | Fiber, versions 2 and 3 | [Fiber documentation](https://docs.gofiber.io/) |
| [laravel](rules/frameworks/laravel/REVIEW.md) | Laravel | [Laravel documentation](https://laravel.com/docs/13.x/structure) and the files `php artisan make:` creates |
| [mux](rules/frameworks/mux/REVIEW.md) | gorilla/mux | [gorilla/mux documentation](https://github.com/gorilla/mux) and Go's [net/http](https://pkg.go.dev/net/http) |
| [nestjs](rules/frameworks/nestjs/REVIEW.md) | NestJS | [NestJS documentation](https://docs.nestjs.com/first-steps) and the files `nest g resource` [creates](https://docs.nestjs.com/recipes/crud-generator) |

### Databases

| Folder | For | Standard it follows |
| --- | --- | --- |
| [sql](rules/databases/sql/REVIEW.md) | SQL, PostgreSQL, MySQL, MariaDB, SQLite and SQL Server, with extra advice for PostgreSQL and MySQL | [PostgreSQL documentation](https://www.postgresql.org/docs/current/), its wiki's [Don't Do This](https://wiki.postgresql.org/wiki/Don't_Do_This) and the [MySQL manual](https://dev.mysql.com/doc/refman/8.4/en/). The names for new schemas and soft delete are this project's own advice, since SQL has no single standard |

### Tools

| Folder | For | Standard it follows |
| --- | --- | --- |
| [bun](rules/tools/bun/REVIEW.md) | Bun | [Bun documentation](https://bun.com/docs) |
| [rabbitmq](rules/tools/rabbitmq/REVIEW.md) | RabbitMQ | RabbitMQ's [production](https://www.rabbitmq.com/docs/production-checklist) and [reliability](https://www.rabbitmq.com/docs/reliability) guides |
| [serverless-framework](rules/tools/serverless-framework/REVIEW.md) | Serverless Framework on AWS | [Serverless Framework documentation](https://www.serverless.com/framework/docs) and [AWS Lambda best practices](https://docs.aws.amazon.com/lambda/latest/dg/best-practices.html) |

## Two files for each

- **`REVIEW.md`** says what good code looks like. A review uses it to judge a change.
- **`AUDIT.md`** says how to look for problems across a whole codebase, such as mixed names, or files that do too many jobs. It says what to search for, how to judge it and how to split code safely. The naming and other rules themselves stay in `REVIEW.md`.

| Audit | What it adds |
| --- | --- |
| [general](rules/core/general/AUDIT.md) | The steps of every audit, what to look for in any language, and how to report it |
| [go](rules/languages/go/AUDIT.md) | Package names and sizes, large interfaces, and when to split a file or a package |
| [typescript](rules/languages/typescript/AUDIT.md) | Circular imports, `index.ts` files, copied types and large classes |
| [php](rules/languages/php/AUDIT.md) | PSR-4 problems, traits, hidden dependencies and arrays used as objects |

An audit always starts with `general`. A technology without an `AUDIT.md` is audited with `general` and its own `REVIEW.md`.

`barium` has no `/audit` command yet. Until then, you can ask a coding agent to follow these files.

`REVIEW.md` is organised by topic: folder structure, naming, coding style, models, constraints, errors, parallel work, reliability, security, performance, accessibility and testing.

`general` holds what is true everywhere. `backend` and `frontend` hold the basics of each, in any language or framework. The others add only what is special to that technology or architecture.

The rules follow each technology's official standard, not one team's habits. Where there is no standard, such as a folder structure for SQL, they say so or say nothing.

If your project does something another way, your project wins. Put its own conventions in its own `REVIEW.md`, as shown below.

## Configure the rules for your project

`barium` uses none of these rules until you add them. Your project's own standards come first, and the shared rules fill in what they don't say.

To add some, put a `REVIEW.md` at the root of your project:

```markdown
---
add: [hexagonal, sql, rabbitmq]
off: [sql/index-foreign-keys]
rules: 0.0.1
---
# Our project

## Errors
- **rabbitmq/ack-after-work**: Our consumers acknowledge first on purpose. Check for the outbox row instead.

## Naming
- **migration-names**: Migration names start with the ticket number.
```

- `add` names the folders to use, without the group.
- `off` turns off single rules from those, as `folder/rule-id`.
- `rules` keeps your project on one release. Leave it out to always use the latest.
- A rule named `folder/rule-id` replaces that shared rule. Any other name adds a rule of your own.

Your project's rules and written standards win over the shared ones. List an architecture before a framework: `barium` sends at most 6,000 words of rules, in the order of `add`, and leaves out whole files that do not fit.

## Releases

Each [release](https://github.com/bariumlabs/barium-rules/releases) holds every rule in one file, `rules.json`, with its version, its commit and a checksum. Use a release rather than `main`, which changes with every merge.

## Check the format

You need Node 22.19 or later.

```bash
npm install
```

```bash
npm run check
```

The checker proves that files are well formed. It does not prove that a review will catch each problem.

## Contribute

See [CONTRIBUTING.md](CONTRIBUTING.md). The reasons behind the format are in [docs/design.md](docs/design.md).

## Licence

[MIT](LICENSE)
