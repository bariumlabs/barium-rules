# RabbitMQ examples

## ack-after-work

Catch:

```ts
channel.consume('orders', async (message) => {
  channel.ack(message);
  await saveOrder(JSON.parse(message.content.toString()));
});
```

Leave alone:

```ts
channel.consume('orders', async (message) => {
  await saveOrder(JSON.parse(message.content.toString()));
  channel.ack(message);
});
```

## safe-to-repeat

Catch:

```ts
async function handlePayment(event: PaymentReceived) {
  await accounts.credit(event.accountId, event.amount);
}
```

Leave alone:

```ts
async function handlePayment(event: PaymentReceived) {
  await db.transaction(async (tx) => {
    const isNew = await handledEvents.insertIfMissing(event.id, tx);
    if (isNew) await accounts.credit(event.accountId, event.amount, tx);
  });
}
```

## endless-retry

Catch:

```ts
try {
  await handle(message);
  channel.ack(message);
} catch {
  channel.nack(message, false, true);
}
```

Leave alone:

```ts
try {
  await handle(message);
} catch (error) {
  // Waits in a delay queue, then goes to the dead letter queue after five attempts.
  await retryLater(message, { mostAttempts: 5, error });
}
channel.ack(message);
```

## dropped-on-reject

Catch:

```ts
await channel.assertQueue('orders');
channel.nack(message, false, false);
```

Leave alone:

```ts
await channel.assertQueue('orders', { deadLetterExchange: 'orders.dead' });
channel.nack(message, false, false);
```

## publish-after-commit

Catch:

```ts
await db.transaction(async (tx) => {
  await orders.save(order, tx);
  channel.publish('orders', 'placed', toBuffer(order));
});
```

Leave alone:

```ts
// A separate worker publishes the rows of the outbox table.
await db.transaction(async (tx) => {
  await orders.save(order, tx);
  await outbox.add('orders', 'placed', order, tx);
});
```

## confirmed-publish

Catch:

```ts
const channel = await connection.createChannel();
channel.publish('payments', 'received', content, { persistent: true });
await outbox.markSent(id);
```

Leave alone:

```ts
const channel = await connection.createConfirmChannel();
channel.publish('payments', 'received', content, { persistent: true });
await channel.waitForConfirms();
await outbox.markSent(id);
```

## survives-restart

Catch:

```ts
await channel.assertQueue('orders', { durable: true });
channel.sendToQueue('orders', content);
```

Leave alone:

```ts
await channel.assertQueue('orders', { durable: true });
channel.sendToQueue('orders', content, { persistent: true });
```

## prefetch-limit

Catch:

```ts
await channel.consume('images', resizeImage);
```

Leave alone:

```ts
await channel.prefetch(10);
await channel.consume('images', resizeImage);
```

## ordered-consumers

Catch:

```ts
// Account updates must be applied in order, but ten are handled at once.
await channel.prefetch(10);
await channel.consume('account-updates', applyUpdate);
```

Leave alone:

```ts
await channel.assertQueue('account-updates', { arguments: { 'x-single-active-consumer': true } });
await channel.prefetch(1);
await channel.consume('account-updates', applyUpdate);
```

## changed-queue

Catch:

```ts
// The queue already exists in production without a message TTL.
await channel.assertQueue('orders', { messageTtl: 60_000 });
```

Leave alone:

```ts
await channel.assertQueue('orders.v2', { messageTtl: 60_000 });
```

## unroutable-messages

Catch:

```ts
channel.publish('orders', 'order.placd', content);
```

Leave alone:

```ts
channel.on('return', (message) => logger.error('No queue for message', { key: message.fields.routingKey }));
channel.publish('orders', 'order.placed', content, { mandatory: true });
```

## long-work

Catch:

```ts
channel.consume('videos', async (message) => {
  await encodeVideo(message); // up to two hours
  channel.ack(message);
});
```

Leave alone:

```ts
channel.consume('videos', async (message) => {
  await videoJobs.save(parseVideo(message)); // a worker encodes it later
  channel.ack(message);
});
```

## lost-connection

Catch:

```ts
const connection = await amqplib.connect(url);
const channel = await connection.createChannel();
await channel.consume('orders', handleOrder);
```

Leave alone:

```ts
// amqp-connection-manager reconnects and runs setup again.
const connection = connect([url]);
connection.createChannel({ setup: (channel) => channel.consume('orders', handleOrder) });
```
