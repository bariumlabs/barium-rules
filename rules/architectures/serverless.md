---
for: serverless architecture
---
# Serverless architecture

## Before reporting
- **any-provider**: These rules fit functions on any cloud. The limits differ by provider and plan, so check them before reporting a number.
- **tool-rules**: When a tool's own rules are loaded too, such as for the Serverless Framework, report a problem once.

## Folder structure
- **one-job**: A function does one job, with its own permissions, memory and timeout. One that picks its work from the event's type is usually several.
- **business-code-apart**: The function's entry point reads the event and calls business code that does not know the provider.
- **resources-in-code**: Functions, queues, tables and permissions are defined in code, not made by hand in a console.

## Naming
- **function-names**: Functions are named after what they do, such as `resize-image`, and environments cannot clash.

## Models
- **small-events**: Events carry ids and the needed facts. Large files go to storage, since event sizes are limited.
- **event-changes**: Senders and receivers are released separately. New event fields are optional, and old ones stay until nobody reads them.

## Errors
- **failure-destination**: Work nobody waits for has a retry limit and a place for failed events, with an alert.
- **reported-failure**: A function that fails tells the platform. Logging the error and ending normally loses the event.
- **failed-part**: When one item of a batch fails, the finished ones are not done again, or repeating them is safe.

## Parallel work
- **no-waiting-chains**: A function does not call another and wait. Both are paid for, and failures and timeouts add up. Use a queue, event or shared code. Durable functions, which are built for this, are fine.
- **workflow-tool**: Long or branching steps use the platform's workflow service, which saves progress, with a way to undo finished steps.
- **no-loops**: A function's output does not start it again without a stopping point, such as writing to the storage that triggers it.
- **limited-copies**: Many copies can run at once. Calls to a database or a limited service have a queue, pool or concurrency limit.
- **any-order**: Events can arrive late or out of order, unless the source promises otherwise.

## Reliability
- **nothing-kept**: Memory and local disk may vanish or be reused between runs. They hold only what can be rebuilt, never one user's data.
- **fits-time-limit**: Work ends well within the platform's limit. Longer work is split, or runs elsewhere.
- **finished-work**: Work left running after the function returns may never finish.

## Security
- **own-permissions**: Each function can reach only what it uses.
- **every-trigger-checked**: Events from queues, storage and schedules are checked like web requests. Public addresses are public on purpose.

## Performance
- **start-cost**: Starting is kept light: few dependencies, and clients created once and reused.
- **cost-of-events**: Code that sends one event per row, polls often or waits idly has a known cost.

## Testing
- **sample-events**: Functions are tested with realistic events, including repeated and invalid ones.
- **tested-in-cloud**: Permissions, triggers and limits are tested in a real environment. Local copies miss them.

## Skip
- **leave-serverless**: Suggestions to move to servers or containers, or to another provider.
- **provider-lock-in**: Asking for layers that hide the provider, without a plan to change it.
