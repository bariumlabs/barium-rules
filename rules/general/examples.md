# General examples

## reuse-existing

Catch:

```ts
// src/shared/money.ts already exports formatMoney(amount, currency).
const label = `${currency} ${(amount / 100).toFixed(2)}`;
```

Leave alone:

```ts
import { formatMoney } from '../shared/money';
const label = formatMoney(amount, currency);
```

## follow-patterns

Catch:

```ts
// Every other service throws NotFoundError, which becomes a 404.
if (!invoice) return { error: 'no invoice' };
```

Leave alone:

```ts
if (!invoice) throw new NotFoundError('invoice', id);
```

## access-check

Catch:

```ts
app.get('/invoices/:id', requireLogin, async (req, res) => {
  res.json(await invoices.findById(req.params.id));
});
```

Leave alone:

```ts
app.get('/invoices/:id', requireLogin, async (req, res) => {
  res.json(await invoices.findOne({ id: req.params.id, accountId: req.user.accountId }));
});
```

## untrusted-input

Catch:

```ts
await db.query(`SELECT * FROM users WHERE email = '${req.query.email}'`);
```

Leave alone:

```ts
const { email } = searchSchema.parse(req.query);
await db.query('SELECT * FROM users WHERE email = $1', [email]);
```

## private-data

Catch:

```ts
logger.info('Login attempt', { body: req.body });
```

Leave alone:

```ts
logger.info('Login attempt', { userId: user.id });
```

## lost-errors

Catch:

```ts
try {
  await sendReceipt(order);
} catch {}
return { sent: true };
```

Leave alone:

```ts
try {
  await sendReceipt(order);
} catch (error) {
  logger.error('Receipt not sent', { orderId: order.id, error });
  return { sent: false };
}
return { sent: true };
```

## check-then-act

Catch:

```ts
const coupon = await coupons.find(code);
if (coupon.used) throw new CouponUsedError(code);
await coupons.markUsed(code);
```

Leave alone:

```ts
// UPDATE coupons SET used = true WHERE code = $1 AND used = false
const changed = await coupons.markUsedIfUnused(code);
if (!changed) throw new CouponUsedError(code);
```

## breaking-change

Catch:

```ts
// Before: { userId }. Messages in the old shape may still be waiting.
const handle = ({ customerId }: OrderPlaced) => notify(customerId);
```

Leave alone:

```ts
const handle = ({ customerId, userId }: OrderPlaced) => notify(customerId ?? userId);
```

## partial-writes

Catch:

```ts
await accounts.debit(from, amount);
await accounts.credit(to, amount);
```

Leave alone:

```ts
await db.transaction(async (tx) => {
  await accounts.debit(from, amount, tx);
  await accounts.credit(to, amount, tx);
});
```

## lock-order

Catch:

```ts
// Two opposite transfers at once wait for each other.
await lockAccount(from, tx);
await lockAccount(to, tx);
```

Leave alone:

```ts
for (const id of [from, to].sort()) await lockAccount(id, tx);
```

## missing-index

Catch:

```sql
-- events grows by a million rows a day and is indexed only by id.
SELECT * FROM events WHERE device_id = $1 ORDER BY created_at DESC LIMIT 20;
```

Leave alone:

```sql
CREATE INDEX events_device_created ON events (device_id, created_at);
SELECT * FROM events WHERE device_id = $1 ORDER BY created_at DESC LIMIT 20;
```

## outside-calls

Catch:

```ts
const rate = await fetch(`${RATES_URL}/${currency}`);
```

Leave alone:

```ts
const rate = await fetch(`${RATES_URL}/${currency}`, { signal: AbortSignal.timeout(3_000) });
```

## slow-in-sequence

Catch:

```ts
const user = await loadUser(id);
const plans = await loadPlans();
```

Leave alone:

```ts
const [user, plans] = await Promise.all([loadUser(id), loadPlans()]);
```
