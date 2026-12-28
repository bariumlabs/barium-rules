---
for: service-oriented architecture
---
# Service-oriented architecture

## Before reporting
- **what-it-means**: Separate services, each offering a business ability to others through a contract. Microservices are a finer-grained form, and most rules here fit both.
- **one-repository**: A change may show only one side of a call. Say what the other service must do, rather than guess that it does not.

## Folder structure
- **by-ability**: A service covers one business ability, such as payments, not a technical layer, such as "the database service".
- **small-shared-libraries**: Services share contracts and technical helpers, not business rules or database models. Those force them to be released together.

## Naming
- **service-names**: Services and operations use business words, not the names of teams, tables or tools.

## Models
- **written-contract**: Each service describes its operations, fields and errors in a file, such as OpenAPI, AsyncAPI, Protobuf or WSDL. It changes with the code.
- **hidden-inside**: The contract does not show tables, internal ids of other systems or class names.
- **compatible-changes**: A field is not removed, renamed, newly required or given a new meaning while others use it. Add beside it, or publish a new version.
- **ignore-unknown**: Callers read the fields they need and accept new ones.
- **own-data**: A service does not read or write another's database. It asks the service, or keeps a copy fed by events and accepts that it can be late.

## Errors
- **contract-errors**: Errors in the contract say whether trying again can help. Another service's raw error is not passed on.
- **partial-failure**: A caller has a plan for when a service is slow, down or gives half an answer.

## Parallel work
- **work-across-services**: No single transaction covers several services. Each step has a way to undo it or finish it later.
- **no-long-chains**: A request that waits for one service after another is slow, and fails when any of them does. Use events, or fewer services.
- **no-circles**: Two services do not need each other to answer one request.

## Reliability
- **limited-retries**: Only one layer retries, with growing random waits. Retries at every layer multiply and keep a struggling service down.
- **stop-calling**: Calls to a service that keeps failing are limited or paused, instead of piling up.
- **separate-releases**: A service can be released alone, in any order. A change that needs two at the same moment is split into steps.
- **simple-bus**: A shared bus or gateway routes, converts and protects. Business rules stay in the services.
- **addresses-in-settings**: Service addresses come from settings or discovery, not code.

## Security
- **known-callers**: Services check who is calling, even on the internal network, and what that caller may do.
- **user-passed-on**: When acting for a user, the service checks that user's rights from a signed token, not a plain header anyone could send.

## Performance
- **no-chatty-calls**: No call per item in a loop. The contract offers a batch or a fuller answer.

## Testing
- **contract-tests**: Tests check that the service still meets its contract, and that callers' expectations match it.
- **failing-services**: Tests cover another service being slow, down or returning an error.

## Skip
- **size-of-services**: Asking to split or merge services without a problem the change shows.
- **bus-or-protocol**: Preferring REST, SOAP, gRPC or messaging over the one the project uses.
