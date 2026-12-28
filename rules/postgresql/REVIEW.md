---
applies_to: PostgreSQL
---
# PostgreSQL

## Folder structure
- **one-change-per-migration**: A migration makes one change and says so in its name, such as `add_orders_paid_at`.
- **applied-migrations**: A migration that has run anywhere shared is never edited. Add a new one.
- **data-apart-from-schema**: Large data changes do not share a migration with schema changes.
- **queries-in-one-layer**: SQL lives in the data access layer, not in controllers or business code.

## Naming
- **snake-case**: Names are lowercase `snake_case`, with no quotes needed.
- **table-names**: Tables are all plural or all singular, matching the schema. Join tables name both sides, such as `user_roles`.
- **column-names**: Foreign keys are `<table>_id`, moments end in `_at`, dates in `_on`, and booleans start with `is_` or `has_`.
- **reserved-words**: No table or column is named `user`, `order` or another reserved word.
- **named-constraints**: Constraints and indexes have readable names: `orders_user_id_idx`, `orders_total_check`, `users_email_key`.

## Coding style
- **listed-columns**: Queries list their columns. `SELECT *` breaks or leaks when a column is added.
- **parameters-only**: Values are always parameters. A dynamic column or sort order comes from a fixed list.
- **explicit-joins**: Joins use `JOIN ... ON`, not a list of tables with conditions in `WHERE`.
- **readable-queries**: A long query is split into named `WITH` parts, and short aliases still make sense.

## Models
- **required-columns**: Columns are `NOT NULL` unless "no value" means something.
- **rules-in-database**: Rules that must always hold are constraints: `UNIQUE`, `CHECK` and foreign keys. Code alone cannot stop two requests at once.
- **delete-behaviour**: Every foreign key chooses what a delete does. `CASCADE` never removes records that must be kept.
- **primary-keys**: Keys are `bigint` identity columns or UUIDs, never `integer` on a table that can grow. Time-ordered UUIDs suit large tables better than random ones.
- **right-types**: Money is `numeric` or whole cents in `bigint`, never `float` or `money`. A moment is `timestamptz`. Text is `text`, with a `CHECK` if a limit matters.
- **fixed-values**: A list that can change uses a lookup table or `CHECK`. Values cannot be removed from an enum type.
- **json-for-loose-data**: `jsonb` is for data without a fixed shape. Fields that are filtered, joined or required are columns.
- **unique-nulls**: A unique constraint allows many `NULL`s unless it says `NULLS NOT DISTINCT`.
- **soft-deletes**: With `deleted_at`, unique indexes cover only live rows, and every query leaves deleted rows out.

## Errors
- **error-codes**: Errors are recognised by code, such as `23505` for a duplicate, never by message text.
- **constraint-to-meaning**: A broken constraint becomes a clear business error, not a 500.
- **retry-whole-transaction**: Serialization failures (`40001`) and deadlocks (`40P01`) retry the whole transaction, not its last statement.
- **aborted-transaction**: After an error, everything else in the transaction fails until it is rolled back. To carry on, use a savepoint.
- **released-connections**: A connection returns to the pool in `finally`, after a rollback on failure.

## Parallel work
- **lost-update**: Reading a value, changing it in code and writing it back loses updates. Use one `UPDATE`, `FOR UPDATE` or a version column.
- **insert-or-update**: "Look first, then insert" is one `INSERT ... ON CONFLICT`.
- **short-transactions**: No network call or slow work runs inside a transaction, since it holds locks and a connection.
- **claimed-rows**: Workers that take jobs from a table use `FOR UPDATE SKIP LOCKED`.
- **pooled-session**: With a pooler in transaction mode, `SET` and session advisory locks do not carry over. Use `SET LOCAL` and `pg_advisory_xact_lock`.

## Reliability
- **concurrent-index**: An index on a large live table uses `CREATE INDEX CONCURRENTLY`, outside a transaction. If it fails, the invalid index it leaves is dropped.
- **blocking-migration**: On a large table, add constraints as `NOT VALID` and validate later. Changing a type or adding a column with a volatile default usually rewrites the table.
- **migration-lock-timeout**: A migration on a busy table sets `lock_timeout`. While it waits for a lock, it blocks every query behind it.
- **staged-column-change**: Renaming or dropping a column breaks the version still running. Add, copy, switch, then drop in a later release.
- **batched-backfill**: Updating many rows runs in small batches, each with its own commit.
- **query-timeouts**: The app sets `statement_timeout` and a limit on waiting for a connection.

## Security
- **least-privilege**: The app's role can read and write its tables, not change the schema or act as superuser.
- **tenant-filter**: Every query on shared tables filters by owner or tenant, or row level security does.

## Performance
- **index-foreign-keys**: PostgreSQL does not index foreign keys itself. Add an index when parents are deleted or the column is joined on.
- **index-that-fits**: The index can serve the query: its first columns match the filter, then the sort. `lower(email)` needs an index on that expression.
- **unneeded-index**: A new index is not already covered by the start of another, since each one slows writes.
- **page-by-key**: Deep pages continue after the last key seen, since a large `OFFSET` reads every row it skips.
- **not-in-null**: `NOT IN (subquery)` matches nothing if the subquery returns a `NULL`. Use `NOT EXISTS`.

## Testing
- **real-database**: Queries and migrations are tested on PostgreSQL, not SQLite or a fake.

## Skip
- **small-tables**: Missing indexes on tables that stay small.
- **keyword-case**: Upper or lower case SQL keywords.
