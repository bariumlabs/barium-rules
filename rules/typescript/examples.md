# TypeScript examples

## unchecked-outside-data

Catch:

```ts
const order = (await response.json()) as Order;
```

Leave alone:

```ts
const order = orderSchema.parse(await response.json());
```

## hidden-mismatch

Catch:

```ts
// find returns undefined for an id that was deleted.
const plan = plans.find((p) => p.id === id)!;
return plan.price;
```

Leave alone:

```ts
const plan = plans.find((p) => p.id === id);
if (!plan) throw new Error(`Unknown plan ${id}`);
return plan.price;
```

## falsy-values

Catch:

```ts
// A discount of 0 becomes 10.
const discount = options.discount || 10;
```

Leave alone:

```ts
const discount = options.discount ?? 10;
```

## new-cases

Catch:

```ts
type Status = 'paid' | 'failed' | 'refunded'; // 'refunded' is new
const label = (status: Status) => {
  switch (status) {
    case 'paid': return 'Paid';
    default: return 'Failed';
  }
};
```

Leave alone:

```ts
type Status = 'paid' | 'failed' | 'refunded'; // 'refunded' is new
const LABELS: Record<Status, string> = { paid: 'Paid', failed: 'Failed', refunded: 'Refunded' };
const label = (status: Status) => LABELS[status];
```

## shared-mutation

Catch:

```ts
const newest = (posts: Post[]) => posts.sort((a, b) => b.at - a.at)[0];
```

Leave alone:

```ts
const newest = (posts: Post[]) => [...posts].sort((a, b) => b.at - a.at)[0];
```

## missing-item

Catch:

```ts
const [first] = await findMatches(query);
return first.name;
```

Leave alone:

```ts
const [first] = await findMatches(query);
return first?.name ?? null;
```

## unsafe-numbers

Catch:

```ts
const total = 0.1 + 0.2; // 0.30000000000000004
const tweetId = Number('1234567890123456789');
```

Leave alone:

```ts
const totalCents = 10 + 20;
const tweetId = '1234567890123456789';
```

## partial-parallel

Catch:

```ts
// One failed email reports the whole batch as failed while others are still being sent.
await Promise.all(users.map(sendEmail));
```

Leave alone:

```ts
const results = await Promise.allSettled(users.map(sendEmail));
const failed = users.filter((_, i) => results[i]?.status === 'rejected');
```

## undefined-overwrites

Catch:

```ts
// connect({ timeout: undefined }) has no timeout at all.
const settings = { ...{ timeout: 5_000 }, ...options };
```

Leave alone:

```ts
const settings = { ...options, timeout: options.timeout ?? 5_000 };
```

## date-parsing

Catch:

```ts
// The day before, anywhere west of UTC.
const day = new Date('2026-01-31').getDate();
```

Leave alone:

```ts
const day = new Date('2026-01-31').getUTCDate();
```

## cleanup-on-failure

Catch:

```ts
const timer = setInterval(reportProgress, 1_000);
await importFile(path);
clearInterval(timer);
```

Leave alone:

```ts
const timer = setInterval(reportProgress, 1_000);
try {
  await importFile(path);
} finally {
  clearInterval(timer);
}
```

## public-types

Catch:

```ts
// In a minor release of a published package.
export interface Options {
  retries: number; // was optional
}
```

Leave alone:

```ts
export interface Options {
  retries?: number;
  timeout?: number; // new
}
```
