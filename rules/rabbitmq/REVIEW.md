---
applies_to: RabbitMQ
---
# RabbitMQ

## Always check
- **ack-after-work**: Acknowledge a message only after its work is saved. Otherwise a crash loses it.
- **safe-to-repeat**: A message can arrive twice. Handling it again changes nothing, for example by saving its id with the work.
- **endless-retry**: A message that always fails is not requeued forever. Attempts are limited, with a delay between them.
- **dropped-on-reject**: Rejecting without requeue deletes the message unless the queue has a dead letter exchange.
- **publish-after-commit**: A message is not sent before the database commits, and a crash between the two does not lose it. An outbox table solves both.
- **confirmed-publish**: Messages that matter use publisher confirms. Without them, a broker failure loses messages silently.
- **survives-restart**: Surviving a broker restart needs both a durable queue and persistent messages.

## Only when it applies
- **prefetch-limit**: Consumers that acknowledge by hand set a prefetch, or one consumer can take the whole queue into memory.
- **ordered-consumers**: If order matters, parallel consumers, prefetch above one and requeues cannot break it.
- **changed-queue**: Declaring an existing queue with different arguments fails. Use a policy or a new queue.
- **unroutable-messages**: A message that matches no queue is dropped silently unless it is `mandatory` or the exchange has an alternate.
- **long-work**: Work longer than the acknowledgement timeout, 30 minutes by default, stops the consumer and delivers the message again. From RabbitMQ 4.3 this covers only quorum queues.
- **lost-connection**: The consumer reconnects and subscribes again after a dropped connection. Some clients, such as `amqplib`, do this only when asked.

## Skip
- **queue-names**: Queue and exchange naming style.
