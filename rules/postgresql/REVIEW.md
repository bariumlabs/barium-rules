---
applies_to: PostgreSQL
---
# PostgreSQL

## Naming
- **lowercase-names**: Names are lowercase with underscores. Upper case letters force every query to use double quotes.
- **reserved-words**: No table or column is named after a reserved word, such as `user` or `order`.
- **constraint-names**: Constraints and indexes follow PostgreSQL's own pattern of table, column and ending: `orders_pkey`, `users_email_key`, `orders_user_id_fkey`, `orders_total_check`, `orders_user_id_idx`.
- **name-length**: Names stay within 63 bytes. Longer ones are cut, and two can become the same.
- **schema-convention**: Singular or plural tables, and how keys and dates are named, match the existing schema. PostgreSQL sets no standard.

## Coding style
- **listed-columns**: Queries list their columns. `SELECT *` breaks or leaks when a column is added.
- **parameters-only**: Values are always parameters. A dynamic column or sort order comes from a fixed list.
- **explicit-joins**: Joins use `JOIN ... ON`, not a list of tables with conditions in `WHERE`.
- **no-between-for-time**: Time ranges use `>=` and `<`. `BETWEEN` includes both ends, so midnight counts twice.
- **no-rules**: Rewrite rules (`CREATE RULE`) are not used. Use a trigger.

## Models
- **required-columns**: Columns are `NOT NULL` unless "no value" means something.
- **rules-in-database**: Rules that must always hold are constraints: `UNIQUE`, `CHECK` and foreign keys. Code alone cannot stop two requests at once.
- **delete-behaviour**: Every foreign key chooses what a delete does. `CASCADE` never removes records that must be kept.
- **primary-keys**: New keys are `GENERATED ... AS IDENTITY`, not `serial`, and `bigint` on a table that can grow. For UUIDs, time-ordered ones (`uuidv7()` from version 18) suit large tables better.
- **time-types**: A moment is `timestamptz`, even in UTC, never `timestamp`, `timetz` or `timestamptz(0)`, which rounds.
- **text-types**: Text is `text`, or `varchar(n)` when the limit is a real rule. Never `char(n)`.
- **money-types**: Money is `numeric`, or whole minor units in `bigint`. Never `money` or `float`.
- **fixed-values**: A list that can change uses a lookup table or `CHECK`. Values cannot be removed from an enum type.
- **json-for-loose-data**: `jsonb` is for data without a fixed shape. Fields that are filtered, joined or required are columns.
- **unique-nulls**: A unique constraint allows many `NULL`s unless it says `NULLS NOT DISTINCT`.
- **no-table-inheritance**: Tables do not use `INHERITS`. Use foreign keys, or declarative partitioning.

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
- **applied-migrations**: A migration that has run in a shared environment is never edited. Add a new one.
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
