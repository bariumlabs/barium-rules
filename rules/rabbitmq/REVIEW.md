---
applies_to: RabbitMQ
---
# RabbitMQ

## Naming
- **routing-key-words**: On a topic exchange, routing keys are words joined by dots, from general to specific, such as `orders.eu.created`. `*` matches one word, and `#` matches zero or more.
- **reserved-names**: Queues and exchanges do not start with `amq.`, which is reserved.
- **name-length**: Queue names and routing keys stay within 255 bytes.
- **project-names**: Other naming follows the project. RabbitMQ sets no standard.

## Coding style
- **push-not-poll**: Consumers subscribe with `basic.consume`. Fetching with `basic.get` in a loop is wasteful.
- **settings-by-policy**: TTLs, length limits and dead lettering are set by policy, not fixed in code as `x-arguments`, so they can change without deleting the queue.
- **matching-declarations**: Everything that declares a queue or exchange uses the same options, or the declaration fails.

## Models
- **standard-properties**: Messages use the built-in properties: `message_id`, `type`, `timestamp`, `content_type`, and `correlation_id` for replies. The body does not repeat them.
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
- **survives-restart**: Surviving a broker restart needs a durable queue and persistent messages. Losing a server needs a replicated queue, such as a quorum queue.
- **unroutable-messages**: A message that matches no queue is dropped silently unless it is `mandatory` or the exchange has an alternate.
- **long-work**: Work longer than the acknowledgement timeout, 30 minutes by default, is delivered again. From RabbitMQ 4.3 this covers only quorum queues.
- **long-lived-connections**: Connections and channels are opened once and reused, not per message. Publishers and consumers use separate connections.
- **lost-connection**: The app reconnects, declares and subscribes again. Some clients, such as `amqplib`, do this only when asked.
- **clean-shutdown**: On shutdown, consumers stop taking messages, finish and acknowledge current work, then close.
- **growing-queues**: Queue length has an alert, and a limit where old messages lose their value.

## Security
- **private-messages**: Messages carry no passwords, tokens or codes, and personal data only when needed. Everyone with access to the queue can read them.
- **own-account**: Each application has its own user with only the permissions it needs, and `guest` is deleted in production. Separate systems use separate virtual hosts.
- **encrypted-traffic**: Connections across a network use TLS.

## Testing
- **delivery-tests**: Tests cover a repeated message, an invalid one, and one that fails until it is dead-lettered.
- **real-broker**: Queues, bindings and retries are tested against RabbitMQ, not only a fake.

## Skip
- **small-delays**: Tuning prefetch or batching without a measured problem.
