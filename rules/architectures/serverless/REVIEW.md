---
for: serverless architecture
---
# Serverless architecture

## Before reporting
- **any-provider**: These rules fit functions on any cloud. Limits differ by provider and plan, so do not state a number without knowing it.
- **find-the-trigger**: First find what starts each changed function: a web request, queue, stream, storage or schedule. That decides who sees an error, what is retried and what can arrive twice. If the settings are not in view, say what you assumed.
- **report-once**: When a tool's rules are loaded too, such as for the Serverless Framework, report a problem once.

## Folder structure
- **one-job**: A function does one job, with its own permissions, memory and timeout. Report one that chooses unrelated work with a `switch` on the event's type. A small API that keeps related routes in one function can be a fair choice.
- **thin-entry**: The entry point reads the event, calls business code and shapes the answer. Provider types stop there. One example:

```text
functions/
  resize-image/
    handler.ts      reads the event
    handler.test.ts
images/
  resize.ts         business code, knows no provider
infrastructure/     functions, queues, tables, permissions
```

- **resources-in-code**: A new queue, table, trigger or permission the code needs is defined in the same change, not made by hand in a console.

## Naming
- **function-names**: Functions say what they do: `resize-image`, not `handler` or `function2`. Names include the environment where two could clash.

## Models
- **small-events**: Events have a size limit. They carry ids and needed facts, with files in storage.
- **event-changes**: Old events can still be waiting when new code goes live. New fields are optional to readers, and old ones stay until nobody uses them.

## Errors
- **reported-failure**: In a function started by a queue or event, ending normally means "done". Look for a `catch` that only logs, because the event is then lost.

```ts
// Wrong: the platform thinks it worked
try { await save(order); } catch (error) { console.error(error); }

// Right: log it, then let the platform retry
try { await save(order); } catch (error) { console.error(error); throw error; }
```

- **hopeless-events**: An event that can never work, such as an invalid one, is set aside, not retried until it expires.
- **failure-destination**: Work nobody waits for has a retry limit, a place for failed events, and an alert when something lands there.
- **failed-part**: When one item of a batch fails, only that one is retried if the platform allows it. Otherwise, repeating the finished ones must be safe.

## Parallel work
- **safe-to-repeat**: Assume each event can arrive twice. Before a charge, email or counter change, look for a saved event id or a write that has the same effect twice. A check followed by a separate write is not enough, since two copies can run together.

```ts
// Wrong: two copies can both pass the check
if (!(await wasHandled(event.id))) { await charge(order); await markHandled(event.id); }

// Right: the payment service ignores a repeat
await charge(order, { idempotencyKey: event.id });
```

- **no-waiting-chains**: A function that calls another and waits pays for both, and their timeouts and failures add up. Use a queue, an event or shared code. Durable functions, which are built for this, are fine.
- **workflow-tool**: Several steps with waits, branches or undoing use the platform's workflow service, not flags in a database and functions calling each other.
- **no-loops**: Check that a function's output does not trigger it again, such as saving a resized image in the bucket it watches. Use another bucket, or limit the trigger to a folder the output never goes to.
- **limited-copies**: A burst starts many copies at once, each with its own connections. Calls to a relational database or a limited service need a queue, pooler or concurrency limit.
- **any-order**: Events can arrive late or out of order unless the source promises otherwise. An old update does not overwrite a newer one.

## Reliability
- **nothing-kept**: Memory and local disk may vanish, or be reused by the next run. Look for user data, counters or growing lists outside the handler. Clients and settings there are right.
- **fits-time-limit**: Work that grows with the data, such as "process all users", will reach the time limit one day. Split it into one event per part, or save progress.
- **shorter-inner-timeouts**: Calls to other services give up before the function does, so there is time to handle the failure.
- **finished-work**: Every promise or background task is awaited before returning. What is left may never finish.

## Security
- **own-permissions**: Each function can reach only what it uses. Report `*` where a named action or resource works.
- **every-trigger-checked**: Data from queues, storage and schedules is checked like a web request. File names and contents can come from users.
- **public-addresses**: A new public address has sign-in, a checked signature or a clear reason to be open.
- **secrets-at-runtime**: Secrets come from a secret store, not from code or logged events.

## Performance
- **start-cost**: Clients are created once, outside the handler. A large library for a small task slows every start.
- **cost-of-events**: Report one event per database row, polling an empty source, or waiting idly for a slow service. Each is paid for.

## Testing
- **sample-events**: The handler is tested with a realistic event from its trigger, a repeated one and an invalid one. Business code is tested without events.
- **tested-in-cloud**: Permissions, triggers and limits are tested in a real environment, since local copies miss them.

## Skip
- **leave-serverless**: Moving to servers, containers or another provider.
- **provider-lock-in**: Layers that hide the provider, without a plan to change it.
- **slow-starts**: Paying to keep functions warm, without a measured problem.
