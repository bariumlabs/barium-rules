---
for: hexagonal architecture
---
# Hexagonal architecture

## Before reporting
- **words-used**: The inside is the application and its business rules. A port is an interface the inside owns. An adapter connects a port to one technology, such as HTTP or a database. Projects may use other names, such as domain, gateway or repository.
- **new-code-first**: In a project still moving to this architecture, judge the code the change adds, not every old file it touches.

## Folder structure
- **inside-and-outside**: It is clear from its folder whether code is inside, a port or an adapter. The pattern sets no folder names, so follow the project.
- **inward-imports**: Adapters import the inside. The inside never imports an adapter, web framework, database library or provider's SDK.
- **one-place-to-connect**: Adapters are chosen and passed in where the application starts, not created inside business code.
- **separate-adapters**: One adapter does not call another directly. A route that queries the database itself skips the business rules.

## Naming
- **port-names**: A port is named after its purpose, not its technology: `OrderStore`, not `PostgresClient`.
- **adapter-names**: An adapter's name says which technology it uses: `PostgresOrderStore`.

## Coding style
- **rules-inside**: Business decisions are inside. An adapter only converts, calls and handles its technology.
- **ports-by-need**: A port offers what the application needs, such as `findUnpaidOrders`, not a copy of a library's methods.
- **few-ports**: A port stands for one purposeful conversation with the outside. One per table or class is usually too many.

## Models
- **plain-types**: Ports take and return the application's own types. Request objects, database rows and SDK types do not cross them.
- **converted-in-adapters**: Each adapter converts between outside shapes and the application's types. Database annotations on inside types tie the two together, unless the project accepts that on purpose.

## Errors
- **own-errors**: Adapters turn technology errors into ones the application knows. The inside does not check for a SQL code or HTTP status.
- **status-in-adapter**: The inside says what went wrong. The HTTP adapter picks the status.

## Parallel work
- **transaction-limits**: The application decides what must be saved together, without handling a database transaction object itself.

## Testing
- **inside-alone**: Business rules are tested through the ports with simple replacements, without a server, network or database.
- **real-adapters**: Each adapter is tested with its real technology. A replacement behaves like the real one, including when nothing is found.

## Skip
- **simple-code**: Asking for ports around code with no business rules, or around plain helpers with no outside connection.
- **exact-layers**: Asking for extra layers, use case classes or folder names the project does not use. The pattern requires none.
