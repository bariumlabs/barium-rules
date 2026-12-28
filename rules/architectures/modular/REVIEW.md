---
for: modular architecture
---
# Modular architecture

## Before reporting
- **what-it-means**: One application, released as a whole, split into modules by business area. For services released separately, the service-oriented rules fit better.
- **find-the-modules**: First work out what the modules are and what each makes public. A framework's module, such as in NestJS or Django, is not always a business module.
- **new-code-first**: In a project still moving to this architecture, judge the code the change adds, not every old file it touches.

## Folder structure
- **by-business-area**: Top folders are business areas, such as `orders` and `billing`, not kinds of code, such as `controllers` and `helpers`. One example:

```text
src/
  orders/
    index.ts        what other modules may use
    internal/       everything else, including its tables
  billing/
    index.ts
    internal/
  shared/           money, dates, logging
```

- **public-part-only**: Look at each new import between modules. It may reach only the other's public part. Suggest adding a small function there, not making the internal file public.

```ts
// Wrong: reaches inside another module
import { InvoiceRepository } from '../billing/internal/invoice-repository';

// Right: uses what billing offers
import { createInvoice } from '../billing';
```

- **small-public-part**: The public part lists what others need. `export * from './internal'` makes everything public, so nothing can change safely.
- **no-cycles**: If `orders` uses `billing`, then `billing` does not use `orders`, even through a third module. To break a circle, let one announce an event, pass in the needed data, or move the shared idea to its own module. A late import or `forwardRef` only hides it.
- **small-shared-code**: `shared` holds general code with no business meaning. A rule about orders there belongs to `orders`. A change to `shared` that serves one module belongs in that module.

## Naming
- **business-words**: Modules use the words the business uses, not `core`, `manager` or `misc`.
- **same-word-twice**: A word can mean different things in two modules. A customer in `billing` has a tax number, and in `support` has tickets. Each keeps its own type, rather than sharing one large `Customer`.

## Models
- **owned-tables**: Each table belongs to one module, and only that one reads or writes it. Look for queries, joins and ORM relations that reach another module's tables. Ask that module instead, or keep a copy of the few fields needed. Reports may read across modules through a view or read model made for that.

```sql
-- Wrong, inside orders: reads a table billing owns
SELECT o.id, i.paid_at FROM orders o JOIN invoices i ON i.order_id = o.id;
```

- **linked-by-id**: A module stores another's id, not its database entity.
- **own-public-types**: Public functions take and return simple types made for callers. Returning a database entity makes every column a promise, and lets callers change and save it.
- **own-migrations**: A migration changes one module's tables. One that changes several shows that they are tied together.

## Errors
- **public-errors**: Errors a caller must handle are in the public part, such as `InvoiceAlreadyPaid`. A database or library error does not cross to another module.

## Parallel work
- **changes-across-modules**: When one action changes data in two modules, look for what happens if the second fails. Either both are in one transaction, chosen on purpose, or the first saves an event that is retried until the second succeeds.
- **events-for-followups**: When a module calls three others only to tell them something happened, it announces `OrderPlaced`, and they react.
- **calls-for-answers**: When the caller needs a result to go on, it calls the public part. Using an event and waiting for a reply hides the dependency.
- **event-timing**: Know when listeners run. Inside the same transaction, a failed listener undoes the whole action. After the commit, a crash can lose the event unless it was saved.

## Security
- **checks-kept**: A public function either checks permission and owner itself, or clearly says that the caller must. Look for new callers that assume the other side did it.

## Performance
- **no-calls-in-loops**: A public function that is called once per item needs a version that takes many ids.

## Testing
- **through-the-public-part**: A module's tests use its public part, so its inside can change without breaking them.
- **checked-limits**: A lint rule or test fails when a module imports another's internals, or a circle appears. Without one, limits fade. Suggest it once, not for every import.

## Skip
- **split-into-services**: Asking to turn modules into separate services.
- **same-shape**: Asking every module to have the same inner layers. A small one can be a few files.
- **new-module**: Asking for a new module for a few lines.
