# barium-rules

Code review rules for languages, frameworks, databases and queues, written for the `barium` review agent. They are plain markdown, so other review tools and people can use them too.

**Status:** first version. `barium` does not load these rules yet.

## Rules

| Folder | Applies to |
| --- | --- |
| [general](rules/general/REVIEW.md) | Every project |
| [typescript](rules/typescript/REVIEW.md) | TypeScript |
| [nestjs](rules/nestjs/REVIEW.md) | NestJS |
| [postgresql](rules/postgresql/REVIEW.md) | PostgreSQL |
| [rabbitmq](rules/rabbitmq/REVIEW.md) | RabbitMQ |

Each folder has one `REVIEW.md`, organised by topic: folder structure, naming, coding style, models, errors, parallel work, reliability, security, performance and testing.

`general` holds what is true everywhere. The others add only what is special to that technology.

The conventions are defaults. If your project already does something another way, your project wins.

## Configure the rules for your project

This is how it will work once `barium` loads the rules. With no setup, a review uses `general` and the rules that match your project.

To change that, add a `REVIEW.md` at the root of your project:

```markdown
---
add: [kafka]
off: [typescript, postgresql/index-foreign-keys]
---
# Our project

## Errors
- **rabbitmq/ack-after-work**: Our consumers acknowledge first on purpose. Check for the outbox row instead.

## Naming
- **migration-names**: Migration names start with the ticket number.
```

- `add` uses a folder that was not matched to your project.
- `off` turns off a folder, or one rule as `folder/rule-id`.
- A rule named `folder/rule-id` replaces that shared rule. Any other name adds a rule of your own.

Your project's rules win over the shared ones.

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
