---
for: service-oriented architecture
---
# Service-oriented architecture

## Before reporting
- **what-it-means**: Separate services, each offering a business ability to others through a contract. Microservices are a finer-grained form, and these rules fit both.
- **one-side-visible**: A change often shows one side of a call. Name what the other service must do and ask, rather than claim that it does not.

## Folder structure
- **by-ability**: A service covers one business ability, such as payments. "The database service" or "the validation service" is a technical layer that every change has to pass through.
- **contract-in-view**: The contract is a file others can find, apart from the code behind it. One example:

```text
payments/
  contract/openapi.yaml    what others may rely on
  src/                     free to change
  migrations/              its own database
orders/
  contract/
  src/clients/payments.ts  the only place that calls payments
```

- **small-shared-libraries**: Services may share contracts and technical helpers, such as logging. Shared business rules or database models force them to be released together.

## Naming
- **business-operations**: Operations use business words: `refund-payment`, not `update-row` or `sync-table-2`.

## Models
- **written-contract**: When an operation, field or error changes, its description changes too, such as OpenAPI, AsyncAPI, Protobuf or WSDL.
- **compatible-changes**: Compare the contract before and after. Removing or renaming a field, requiring a new one in a request, changing a type or meaning, or adding a value to a list callers check strictly can break them. Add beside the old one, move the callers, then remove it.

```json
{ "total": 1250, "totalAmount": { "value": "12.50", "currency": "EUR" } }
```

- **ignore-unknown**: A caller reads the fields it needs, accepts new ones, and has a plan for values it does not know.
- **hidden-inside**: Responses and events do not mirror tables. Look for database entities sent as they are, or internal flags.
- **own-data**: No service connects to another's database, even only to read. That is a contract nobody wrote down. It calls the service, or keeps a copy fed by events, and shows that it can be out of date.

## Errors
- **contract-errors**: Callers can tell "you sent something wrong" from "try again later" without reading the message. Another service's raw error is not passed on.
- **partial-failure**: For each new call, find what happens when the other service is slow, down or gives half an answer. Expected answers are to fail clearly, use an older value, or go on without it. An empty list that hides an outage is not one.

## Parallel work
- **work-across-services**: No single transaction covers several services. For each step that saves, look for what undoes or finishes it when a later one fails.

```text
1. orders: save as "pending"
2. payments: charge            fails: mark the order "failed"
3. stock: reserve              fails: refund, then mark "failed"
4. orders: mark as "placed"
```

- **timed-out-is-unknown**: After a timeout, the other service may have done the work. Trying again needs the same idempotency key, and undoing must cope with work that never happened.
- **saved-events**: An event for other services is saved with the change it describes, then sent. Sending after the save can lose it, and before can announce what never happened.
- **no-long-chains**: A request that waits for a service, which waits for another, is as slow as all of them and fails with any. Send an event for work that can happen later, or keep a copy of the data.
- **no-circles**: Two services do not need each other to answer one request.

## Reliability
- **every-call-limited**: Each call has a timeout, shorter than the time its own caller will wait.
- **one-layer-retries**: Three layers that each try three times make 27 calls to a struggling service. One layer retries, a few times, with growing random waits, and only when repeating is safe.
- **stop-calling**: Calls to a service that keeps failing are limited or paused, so they do not use up every connection.
- **separate-releases**: Each service can be released alone, in any order. "Deploy both at once" is a warning sign. Split the change into steps that work with old and new versions.
- **simple-bus**: A shared bus or gateway routes, converts and protects. Prices, approvals or order states decided there belong in a service.
- **addresses-in-settings**: Service addresses come from settings or discovery, not code.

## Security
- **known-callers**: A service checks which service is calling and what it may do. Being on the internal network is not proof.
- **user-passed-on**: When acting for a user, the user comes from a signed token the service checks. A plain header such as `X-User-Id` can be written by anyone who reaches the service.

## Performance
- **no-chatty-calls**: Look for a call to another service inside a loop. Suggest one that takes many ids, or a fuller answer.

## Testing
- **contract-tests**: Tests fail when a service no longer meets its contract or a caller's expectations. A hand-written fake alone goes out of date unnoticed.
- **failing-services**: Tests cover the other service timing out, returning an error and answering twice.

## Skip
- **size-of-services**: Splitting or merging services, without a problem the change shows.
- **protocol-choice**: Preferring REST, SOAP, gRPC or messaging over the one the project uses.
