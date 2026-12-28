# barium-rules

Code review rules for backends, frontends, languages, frameworks, databases, queues and architectures, written for the `barium` review agent. They are plain markdown, so other review tools and people can use them too.

**Status:** first version. `barium` does not load these rules yet.

## Rules

| Folder | For | Standard it follows |
| --- | --- | --- |
| [general](rules/general/REVIEW.md) | Every project | [Google's review guide](https://google.github.io/eng-practices/review/reviewer/looking-for.html), [OWASP cheat sheets](https://cheatsheetseries.owasp.org/) |
| [backend](rules/backend/REVIEW.md) | Any server, in any language | [HTTP](https://www.rfc-editor.org/rfc/rfc9110.html), [Twelve-Factor App](https://12factor.net/) and OWASP's [REST](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html) and [access](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) guides |
| [frontend](rules/frontend/REVIEW.md) | Any web interface, in any framework | [WCAG 2.2](https://www.w3.org/TR/WCAG22/) level AA, [Web Vitals](https://web.dev/articles/vitals) and OWASP's [cross-site scripting](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html) and [HTML5](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html) guides |
| [typescript](rules/typescript/REVIEW.md) | TypeScript | [TypeScript handbook](https://www.typescriptlang.org/docs/handbook/intro.html) and its [do's and don'ts](https://www.typescriptlang.org/docs/handbook/declaration-files/do-s-and-don-ts.html). It sets no naming style, so [Google's TypeScript guide](https://google.github.io/styleguide/tsguide.html) fills that in |
| [nestjs](rules/nestjs/REVIEW.md) | NestJS | [NestJS documentation](https://docs.nestjs.com/first-steps) and the files `nest g resource` [creates](https://docs.nestjs.com/recipes/crud-generator) |
| [python](rules/python/REVIEW.md) | Python | [PEP 8](https://peps.python.org/pep-0008/), the [Python documentation](https://docs.python.org/3/) and the [packaging guide](https://packaging.python.org/en/latest/discussions/src-layout-vs-flat-layout/) |
| [fastapi](rules/fastapi/REVIEW.md) | FastAPI | [FastAPI documentation](https://fastapi.tiangolo.com/tutorial/bigger-applications/) |
| [django](rules/django/REVIEW.md) | Django | [Django documentation](https://docs.djangoproject.com/en/stable/), its [coding style](https://docs.djangoproject.com/en/dev/internals/contributing/writing-code/coding-style/) and the files `startproject` and `startapp` create |
| [php](rules/php/REVIEW.md) | PHP | [PSR-1](https://www.php-fig.org/psr/psr-1/), [PSR-4](https://www.php-fig.org/psr/psr-4/), [PER Coding Style](https://www.php-fig.org/per/coding-style/) and the [PHP manual](https://www.php.net/manual/en/) |
| [laravel](rules/laravel/REVIEW.md) | Laravel | [Laravel documentation](https://laravel.com/docs/13.x/structure) and the files `php artisan make:` creates |
| [bun](rules/bun/REVIEW.md) | Bun, which `barium` does not detect yet | [Bun documentation](https://bun.com/docs) |
| [go](rules/go/REVIEW.md) | Go | [Effective Go](https://go.dev/doc/effective_go), [Go Code Review Comments](https://go.dev/wiki/CodeReviewComments) and the official [module layout](https://go.dev/doc/modules/layout) |
| [fiber](rules/fiber/REVIEW.md) | Fiber, versions 2 and 3 | [Fiber documentation](https://docs.gofiber.io/) |
| [mux](rules/mux/REVIEW.md) | gorilla/mux, which `barium` does not detect yet | [gorilla/mux documentation](https://github.com/gorilla/mux) and Go's [net/http](https://pkg.go.dev/net/http) |
| [serverless](rules/serverless/REVIEW.md) | Serverless Framework on AWS, which `barium` does not detect yet | [Serverless Framework documentation](https://www.serverless.com/framework/docs) and [AWS Lambda best practices](https://docs.aws.amazon.com/lambda/latest/dg/best-practices.html) |
| [sql](rules/sql/REVIEW.md) | SQL, PostgreSQL, MySQL, MariaDB, SQLite and SQL Server, with extra advice for PostgreSQL and MySQL | [PostgreSQL documentation](https://www.postgresql.org/docs/current/), its wiki's [Don't Do This](https://wiki.postgresql.org/wiki/Don't_Do_This) and the [MySQL manual](https://dev.mysql.com/doc/refman/8.4/en/). The names for new schemas and soft delete are this project's own advice, since SQL has no single standard |
| [rabbitmq](rules/rabbitmq/REVIEW.md) | RabbitMQ | RabbitMQ's [production](https://www.rabbitmq.com/docs/production-checklist) and [reliability](https://www.rabbitmq.com/docs/reliability) guides |

### Architectures

These are together in one folder, [architecture](rules/architecture/REVIEW.md), with a file for each. They are used only when your project asks for one, as shown [below](#configure-the-rules-for-your-project). Code alone does not prove which architecture a team chose.

| File | For | Standard it follows |
| --- | --- | --- |
| [hexagonal](rules/architecture/hexagonal.md) | Hexagonal architecture, also called ports and adapters | [Alistair Cockburn's original article](https://alistair.cockburn.us/hexagonal-architecture) and [AWS's guide](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/hexagonal-architecture.html) |
| [mvc](rules/architecture/mvc.md) | Model, view, controller | [Martin Fowler's history of the pattern](https://martinfowler.com/eaaDev/uiArchs.html) and [Microsoft's overview](https://learn.microsoft.com/en-us/aspnet/core/mvc/overview) |
| [modular](rules/architecture/modular.md) | One application split into modules, also called a modular monolith | [Spring Modulith's rules for modules](https://docs.spring.io/spring-modulith/reference/verification.html), applied to any language |
| [serverless](rules/architecture/serverless.md) | Functions on any cloud. The separate `serverless` folder is for the Serverless Framework | AWS's [design principles](https://docs.aws.amazon.com/wellarchitected/latest/serverless-applications-lens/general-design-principles.html) and [patterns to avoid](https://docs.aws.amazon.com/lambda/latest/dg/concepts-event-driven-architectures.html) |
| [service-oriented](rules/architecture/service-oriented.md) | Service-oriented architecture, including microservices | The [OASIS reference model](https://docs.oasis-open.org/soa-rm/v1.0/soa-rm.html), [AWS's overview](https://aws.amazon.com/what-is/service-oriented-architecture/) and [Microsoft's microservices guide](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/microservices) |

Architectures have no single official standard, so these rules keep to what their main sources agree on.

Each folder has one `REVIEW.md`, organised by topic: folder structure, naming, coding style, models, constraints, errors, parallel work, reliability, security, performance, accessibility and testing.

`general` holds what is true everywhere. `backend` and `frontend` hold the basics of each, in any language or framework. The others add only what is special to that technology or architecture.

The rules follow each technology's official standard, not one team's habits. Where there is no standard, such as a folder structure for SQL, they say so or say nothing.

If your project does something another way, your project wins. Put its own conventions in its own `REVIEW.md`, as shown below.

## Configure the rules for your project

This is how it will work once `barium` loads the rules. With no setup, a review uses `general`, `backend` or `frontend` as they fit, and the rules that match your project.

To change that, add a `REVIEW.md` at the root of your project:

```markdown
---
add: [architecture/hexagonal]
off: [typescript, sql/index-foreign-keys]
---
# Our project

## Errors
- **rabbitmq/ack-after-work**: Our consumers acknowledge first on purpose. Check for the outbox row instead.

## Naming
- **migration-names**: Migration names start with the ticket number.
```

- `add` uses a folder that was not matched to your project. Architectures always need it, written as `architecture/hexagonal`.
- `off` turns off a folder, or one rule as `folder/rule-id`. For an architecture, that is `architecture/hexagonal/port-names`.
- A rule named `folder/rule-id` replaces that shared rule. Any other name adds a rule of your own.

Your project's rules win over the shared ones. An architecture you add wins over a framework's usual layout.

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
