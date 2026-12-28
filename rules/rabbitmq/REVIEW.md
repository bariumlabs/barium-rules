---
applies_to: RabbitMQ
---
# RabbitMQ

## Folder structure
- **default-layout**: Without a layout of its own, messaging code follows this:

```text
messaging/           connection, publisher, and all exchanges, queues and bindings
orders/
  events/            the messages orders publishes: name, version and schema
  consumers/         one file per message type handled
```

- **one-place-for-queues**: Exchanges, queues and bindings are declared in one place, not again in each consumer.
- **one-message-per-consumer**: A consumer handles one message type and has its own queue. Two services never share a queue to receive the same event.
- **thin-consumers**: A consumer checks the message, calls a service and acknowledges. Business rules live in the service.

## Naming
- **event-or-command**: An event is a fact in the past tense, such as `order.placed`. A command is an order to one receiver, such as `invoice.send`.
- **exchange-names**: An exchange is named after the service that owns it, such as `orders.events`.
- **queue-names**: A queue is named after who reads it and why, such as `billing.order-placed`.
- **failure-queue-names**: Retry and dead letter queues add a suffix, such as `billing.order-placed.retry` and `.dead`.
- **names-as-constants**: These names are shared constants. A typing mistake in a routing key loses messages silently.

## Coding style
- **shared-publisher**: Messages go through one publisher that adds ids, confirms and persistence, not through raw channel calls.
- **explicit-options**: `durable`, `persistent`, `prefetch` and acknowledgement are set on purpose, not left to client defaults.

## Models
- **message-envelope**: Every message has a unique id, type, version, time and correlation id.
- **checked-messages**: The consumer validates a message before using it, like any outside input.
- **compatible-changes**: Fields are only added, as optional. Removing or changing one needs a new version, handled beside the old until no old messages remain.
- **small-messages**: A message carries ids and the facts needed, not whole records or files. Large content is stored elsewhere.
- **stale-content**: A consumer that needs the latest state reads it again, since the message may be old.

## Errors
- **ack-after-work**: A message is acknowledged only after its work is saved. Otherwise a crash loses it.
- **temporary-or-permanent**: Temporary failures, such as a timeout, are retried. Permanent ones, such as an invalid message, go straight to the dead letter queue.
- **endless-retry**: A failing message is never requeued at once and forever. Retries wait, and stop after a set number.
- **retry-delay**: Delays use the delayed retry of quorum queues from RabbitMQ 4.3, or a retry queue with a TTL. Sleeping in the consumer blocks others.
- **dropped-messages**: Rejecting without requeue, or passing a quorum queue's delivery limit (20 by default), deletes the message unless there is a dead letter exchange.
- **watched-dead-letters**: Dead letter queues have an alert and a way to send messages again. The reason for the failure is kept.

## Parallel work
- **safe-to-repeat**: A message can arrive twice. Its id is saved in the same transaction as its work, so a repeat changes nothing.
- **prefetch-limit**: Consumers set a prefetch that fits the work. Without one, a consumer can take the whole queue into memory.
- **ordered-messages**: If order matters, use a single active consumer with a prefetch of one, or ignore older versions. Retries also break order.
- **channel-sharing**: Parallel publishers or threads do not share a channel unless the client allows it.

## Reliability
- **publish-after-commit**: A message is not sent before the database commits, and a crash between the two does not lose it. An outbox table solves both.
- **confirmed-publish**: Messages that matter wait for a publisher confirm before being marked as sent.
- **survives-restart**: Surviving a broker restart needs a durable queue and persistent messages. Losing a server needs a quorum queue.
- **unroutable-messages**: A message that matches no queue is dropped silently unless it is `mandatory` or the exchange has an alternate.
- **changed-queue**: Declaring an existing queue with different arguments fails. Set limits and TTLs by policy, or make a new queue.
- **long-work**: Work longer than the acknowledgement timeout, 30 minutes by default, is delivered again. From RabbitMQ 4.3 this covers only quorum queues.
- **long-lived-connections**: Connections and channels are opened once and reused, not per message. Publishers and consumers use separate connections.
- **lost-connection**: The app reconnects, declares and subscribes again. Some clients, such as `amqplib`, do this only when asked.
- **clean-shutdown**: On shutdown, consumers stop taking messages, finish and acknowledge current work, then close.
- **growing-queues**: Queue length has an alert, and a limit where old messages lose their value.

## Security
- **private-messages**: Messages carry no passwords, tokens or codes, and personal data only when needed. Everyone with access to the queue can read them.
- **own-account**: Each service has its own user, limited to its exchanges and queues. `guest` is never used outside development.

## Testing
- **delivery-tests**: Tests cover a repeated message, an invalid one, and one that fails until it is dead-lettered.
- **real-broker**: Queues, bindings and retries are tested against RabbitMQ, not only a fake.

## Skip
- **small-delays**: Tuning prefetch or batching without a measured problem.
