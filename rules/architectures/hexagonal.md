---
for: hexagonal architecture
---
# Hexagonal architecture

## Before reporting
- **find-the-parts**: First work out which folders are the inside (business rules), the ports (interfaces the inside owns) and the adapters (code for one technology, such as HTTP or SQL). Projects may say domain, application, gateway, repository or infrastructure instead.
- **new-code-first**: In a project still moving to this architecture, judge the code the change adds, not every old file it touches.

## Folder structure
- **clear-place**: Each new file is clearly inside, a port or an adapter. The pattern sets no folder names, so follow the project. One example:

```text
src/
  orders/
    order.ts                 business rules
    place-order.ts           what the application can do
    ports/order-store.ts     what it needs from outside
  adapters/
    http/order-routes.ts     calls the application
    postgres/order-store.ts  implements the port
  main.ts                    connects them
```

- **inward-imports**: Look at the imports of each changed inside file. One from an adapter, web framework, database library or provider's SDK breaks the architecture. Suggest moving that code to an adapter, behind a port. Small general libraries, such as for dates, are fine.

```ts
// Wrong: the business code knows the database
import { PrismaClient } from '@prisma/client';

// Right: it knows only its own port
import type { OrderStore } from './ports/order-store';
```

- **connected-at-the-start**: Business code receives its adapters. `new PostgresOrderStore()` or a global client inside it is a problem. Creating them in `main`, a framework's module or a test is right.
- **no-shortcuts**: A route, job or consumer that queries the database or calls another adapter skips the business rules. It calls the application instead. A read with no rules may go direct if the project already does that.

## Naming
- **port-names**: A port is named after what the application needs: `OrderStore` or `PaymentTaker`, not `PostgresClient` or `StripeService`.
- **adapter-names**: An adapter names its technology: `PostgresOrderStore`, `StripePaymentTaker`.

## Coding style
- **decisions-inside**: Look for business decisions in adapters: prices, limits, who may do what, or which status comes next. A second adapter would have to repeat them. Move them inside. Converting, checking the shape of input and retrying a call are an adapter's work.

```ts
// Wrong: a route decides a business rule
if (order.total > 1000 && !customer.isVerified) return reply.code(403).send();

// Right: the application decides, and the route shows the result
const result = await placeOrder(input);
```

- **ports-by-need**: A port's methods say what the business needs, such as `findUnpaidOrders(before)`. `query(sql)`, `where(filter)` or a copy of a library's methods lets the technology through.
- **few-ports**: A port covers one purposeful conversation, such as storing orders. Report a port for every class or table when they are always used together.

## Models
- **plain-types**: Read the types in each port. A request object, database row, ORM entity, SDK type or cursor there ties the inside to a technology. Use the application's own types.
- **converted-in-adapters**: The adapter converts in both directions, including money, dates and missing values. Database annotations on an inside type are a problem unless the project chose that on purpose.

## Errors
- **own-errors**: An adapter turns expected technology errors into the application's own. The inside never checks a SQL code, HTTP status or SDK error class.

```ts
// In the Postgres adapter: 23505 is a repeated value
if (error.code === '23505' && error.constraint === 'orders_pkey') throw new OrderAlreadyExists(order.id);
```

- **status-in-adapter**: The inside throws or returns `OrderNotFound`. Only the HTTP adapter knows that means 404.
- **unknown-errors**: An adapter does not turn an outage into "not found" or an empty list. The two need different answers.

## Parallel work
- **saved-together**: When two saves must succeed together, the application says so, through one port method or a "run in a transaction" port. A database transaction object passed through the inside is a leak.

## Testing
- **inside-alone**: New business rules have tests that use simple in-memory adapters, with no server, network or database. If that is hard to write, a dependency has probably leaked in.
- **real-adapters**: Each adapter is tested against its real technology, such as a database in a container. Mocking the database library proves little.
- **same-behaviour**: An in-memory adapter acts like the real one for missing, repeated and sorted items.

## Skip
- **simple-code**: Ports around code with no business rules, or around plain helpers with no outside connection.
- **required-layers**: Extra layers, use case classes, or names such as "driving" and "driven". The pattern requires none.
- **one-adapter**: A port with a single adapter. Testing alone can justify it.
