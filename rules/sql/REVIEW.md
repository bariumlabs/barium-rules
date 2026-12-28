---
applies_to: SQL, PostgreSQL, MySQL, MariaDB, SQLite, SQL Server
---
# SQL

## Before reporting
- **right-database**: A rule that starts with a database's name is only for that database. Check which one the project uses first. MariaDB shares most MySQL rules, but not all.

## Naming
- **existing-names**: The existing schema's style wins. SQL has no single standard, so the names below are for a new schema.
- **lowercase-names**: Tables and columns are lowercase with underscores: `order_items`. Upper case needs quotes in PostgreSQL, and depends on the operating system in MySQL.
- **table-names**: Tables are all plural or all singular, without a prefix such as `tbl_`. A join table names both sides: `order_products`.
- **key-names**: A foreign key is the singular table name and `_id`: `customer_id`. Where a table is linked twice, the name says why: `billing_address_id`.
- **column-names**: Moments end in `_at`, dates in `_on` or `_date`, and yes or no columns start with `is_` or `has_`. Units are included: `weight_grams`.
- **constraint-names**: Constraints and indexes name the table, columns and kind: `orders_pkey`, `users_email_key`, `orders_customer_id_fkey`, `orders_total_check`, `orders_customer_id_idx`. This is PostgreSQL's default. In MySQL, name foreign keys and checks yourself, since `orders_ibfk_1` explains nothing.
- **reserved-words**: No name is a reserved word, such as `user`, `order` or `group`.
- **name-length**: Names fit the limit: 63 bytes in PostgreSQL, which cuts longer ones silently, and 64 characters in MySQL.

## Coding style
- **listed-columns**: Queries and inserts list their columns, not `SELECT *`.
- **explicit-joins**: Joins use `JOIN ... ON`, not tables separated by commas.
- **time-ranges**: Time ranges use `>=` and `<`. `BETWEEN` includes both ends, so midnight counts twice.
- **not-in-null**: `NOT IN (subquery)` matches nothing if the subquery returns a `NULL`. Use `NOT EXISTS`.

## Models
- **soft-delete**: Suggest a `deleted_at` column over `DELETE` for records people may need back, or that others refer to, such as customers and orders. It is empty while the record is live.
- **filter-deleted**: Every read, join, count and update leaves out deleted rows, best in one shared scope or view.
- **deleted-children**: Setting `deleted_at` does not trigger `ON DELETE`. Child records are handled in the same transaction.
- **real-deletes**: Real deletes suit sessions, temporary data, join rows and old logs. Personal data that must be erased is deleted or made anonymous, not only marked.
- **primary-keys**: Every table has a primary key that never changes, with `bigint` on tables that can grow. Random UUIDs slow large tables, above all in MySQL, so prefer time-ordered ones.
- **money-types**: Money is `numeric` or `decimal`, or whole minor units. Never `float`, or PostgreSQL's `money`.
- **json-for-loose-data**: JSON columns hold data without a fixed shape. Fields that are filtered, joined or required are columns.
- **postgresql-types**: PostgreSQL: moments are `timestamptz`, text is `text`, and new keys are `GENERATED ... AS IDENTITY`, not `serial`.
- **mysql-times**: MySQL: `TIMESTAMP` ends in 2038 and converts with the connection's time zone. `DATETIME` keeps no zone, so store UTC.
- **mysql-text**: MySQL: text uses `utf8mb4`. `utf8mb3`, also called `utf8`, cannot store emoji.

## Constraints
- **not-null**: Columns are `NOT NULL` unless "no value" means something.
- **foreign-keys**: Columns that refer to another table have a foreign key, with a chosen `ON DELETE`. Prefer `RESTRICT`. `CASCADE` never reaches records that must be kept.
- **unique-rules**: What must be unique has a unique constraint. A check in code does not stop two requests at once.
- **check-rules**: Simple limits are `CHECK` constraints, such as `quantity > 0`. A `NULL` passes, so add `NOT NULL`.
- **unique-and-deleted**: With soft delete, unique rules cover only live rows, or a deleted email cannot be used again. PostgreSQL: a unique index `WHERE deleted_at IS NULL`. MySQL: a unique index that adds an expression which is `NULL` for deleted rows.
- **unique-nulls**: Unique constraints allow many `NULL`s in PostgreSQL and MySQL. A column that is part of the rule is `NOT NULL`.
- **fixed-values**: Lists that can change use a lookup table or `CHECK`, not `ENUM`, which is hard to change.
- **mysql-foreign-keys**: MySQL: before version 9, `REFERENCES` written beside a column is ignored. Use a separate `FOREIGN KEY` line, and InnoDB tables.
- **mysql-strict-mode**: MySQL: strict mode stays on. Without it, values that do not fit are cut or changed.

## Errors
- **error-codes**: Errors are recognised by code, not text. Duplicate: `23505` in PostgreSQL, `1062` in MySQL. A broken constraint becomes a clear error, not a 500.
- **retried-transactions**: Deadlocks (`40P01`, or `1213` in MySQL) and serialization failures (`40001`) retry the whole transaction.
- **after-an-error**: PostgreSQL refuses everything until a rollback. MySQL can carry on, so a lock timeout (`1205`) may leave half the work ready to commit. Roll back.

## Parallel work
- **lost-update**: Reading, changing in code and writing back loses updates. Use one `UPDATE`, `FOR UPDATE` or a version column.
- **insert-or-update**: "Look first, then insert" is one statement: `ON CONFLICT` in PostgreSQL, `ON DUPLICATE KEY UPDATE` in MySQL. MySQL's `REPLACE` deletes the old row first.
- **claimed-rows**: Workers that take jobs from a table use `FOR UPDATE SKIP LOCKED`.
- **isolation-level**: PostgreSQL's default is `READ COMMITTED`, and MySQL's `REPEATABLE READ`. Code does not assume the other.
- **mysql-wide-locks**: MySQL: an `UPDATE` or `DELETE` without a fitting index can lock every row.

## Reliability
- **staged-column-change**: Columns are added, filled, switched to, then dropped in a later release. Applied migrations are never edited.
- **batched-changes**: Large updates run in small batches, each with its own commit.
- **migration-locks**: Migrations on busy tables set a short lock wait, `lock_timeout` or MySQL's `lock_wait_timeout`, since waiting blocks every query behind them.
- **postgresql-migrations**: PostgreSQL: large tables use `CREATE INDEX CONCURRENTLY`, outside a transaction, and `NOT VALID` constraints that are validated later.
- **mysql-migrations**: MySQL: schema changes commit at once and cannot be rolled back, so each migration makes one. State `ALGORITHM=INSTANT`, or `ALGORITHM=INPLACE, LOCK=NONE`, so it fails rather than blocks.
- **query-timeouts**: The app limits how long a query runs, such as with `statement_timeout`, or `max_execution_time` for reads in MySQL.
- **postgresql-poolers**: PostgreSQL: with a pooler in transaction mode, use `SET LOCAL` and `pg_advisory_xact_lock`, since session settings do not carry over.

## Security
- **parameters-only**: Values are always parameters. Column names and sort orders come from a fixed list.
- **least-privilege**: The app's user can read and write its tables, not change the schema.
- **tenant-filter**: Queries on shared tables filter by owner or tenant.

## Performance
- **index-foreign-keys**: PostgreSQL does not index foreign keys itself. MySQL does.
- **index-that-fits**: An index starts with the columns the query filters on, then sorts by, and is not already covered by another.
- **unused-indexes**: A function on a column, or in MySQL comparing text with a number, stops its index being used.
- **page-by-key**: Deep pages continue after the last key, not with a large `OFFSET`.

## Testing
- **real-database**: Queries and migrations are tested on the same database as production.

## Skip
- **small-tables**: Missing indexes on tables that stay small.
- **missing-soft-delete**: Soft delete where the project has chosen real deletes.
