# PostgreSQL examples

## index-foreign-keys

Catch:

```sql
-- Deleting an order reads every row of order_items.
CREATE TABLE order_items (
  id bigint PRIMARY KEY,
  order_id bigint NOT NULL REFERENCES orders (id) ON DELETE CASCADE
);
```

Leave alone:

```sql
CREATE TABLE order_items (
  id bigint PRIMARY KEY,
  order_id bigint NOT NULL REFERENCES orders (id) ON DELETE CASCADE
);
CREATE INDEX order_items_order_id ON order_items (order_id);
```

## index-that-fits

Catch:

```sql
CREATE INDEX users_email ON users (email);
SELECT * FROM users WHERE lower(email) = lower($1);
```

Leave alone:

```sql
CREATE INDEX users_lower_email ON users (lower(email));
SELECT * FROM users WHERE lower(email) = lower($1);
```

## lost-update

Catch:

```ts
const { rows: [item] } = await db.query('SELECT stock FROM items WHERE id = $1', [id]);
await db.query('UPDATE items SET stock = $1 WHERE id = $2', [item.stock - 1, id]);
```

Leave alone:

```ts
await db.query('UPDATE items SET stock = stock - 1 WHERE id = $1 AND stock > 0', [id]);
```

## unique-in-database

Catch:

```ts
const { rowCount } = await db.query('SELECT 1 FROM users WHERE email = $1', [email]);
if (!rowCount) await db.query('INSERT INTO users (email) VALUES ($1)', [email]);
```

Leave alone:

```ts
// users.email has a UNIQUE constraint.
await db.query('INSERT INTO users (email) VALUES ($1) ON CONFLICT (email) DO NOTHING', [email]);
```

## not-in-null

Catch:

```sql
-- orders.user_id can be NULL.
SELECT * FROM users WHERE id NOT IN (SELECT user_id FROM orders);
```

Leave alone:

```sql
SELECT * FROM users u WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.id);
```

## short-transactions

Catch:

```ts
await client.query('BEGIN');
await client.query('UPDATE orders SET status = $1 WHERE id = $2', ['paying', id]);
await paymentProvider.charge(id);
await client.query('COMMIT');
```

Leave alone:

```ts
await client.query('UPDATE orders SET status = $1 WHERE id = $2', ['paying', id]);
await paymentProvider.charge(id, { idempotencyKey: id });
await client.query('UPDATE orders SET status = $1 WHERE id = $2', ['paid', id]);
```

## concurrent-index

Catch:

```sql
-- events is large and written to all day.
CREATE INDEX events_user_id ON events (user_id);
```

Leave alone:

```sql
CREATE INDEX CONCURRENTLY events_user_id ON events (user_id);
```

## blocking-migration

Catch:

```sql
ALTER TABLE events ADD CONSTRAINT events_user_fk FOREIGN KEY (user_id) REFERENCES users (id);
```

Leave alone:

```sql
ALTER TABLE events ADD CONSTRAINT events_user_fk FOREIGN KEY (user_id) REFERENCES users (id) NOT VALID;
-- In a later migration:
ALTER TABLE events VALIDATE CONSTRAINT events_user_fk;
```

## staged-column-change

Catch:

```sql
ALTER TABLE users RENAME COLUMN name TO full_name;
```

Leave alone:

```sql
-- The code writes both columns until every row is copied and the old version is gone.
ALTER TABLE users ADD COLUMN full_name text;
```

## claimed-rows

Catch:

```sql
SELECT id FROM jobs WHERE status = 'waiting' ORDER BY id LIMIT 1;
```

Leave alone:

```sql
SELECT id FROM jobs WHERE status = 'waiting' ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED;
```

## moments-in-time

Catch:

```sql
ALTER TABLE orders ADD COLUMN paid_at timestamp;
```

Leave alone:

```sql
ALTER TABLE orders ADD COLUMN paid_at timestamptz;
```

## pooled-session

Catch:

```sql
-- Through PgBouncer in transaction mode, the lock can stay on a connection someone else gets.
SELECT pg_advisory_lock(42);
```

Leave alone:

```sql
BEGIN;
SELECT pg_advisory_xact_lock(42);
-- The work happens here.
COMMIT;
```
