---
applies_to: PostgreSQL
---
# PostgreSQL

## Always check
- **index-foreign-keys**: PostgreSQL does not index foreign keys itself. Add one when parent rows are deleted or the column is joined on.
- **index-that-fits**: The index can serve the query: leading columns match the filter, and `lower(email)` needs an index on that expression.
- **lost-update**: Reading a value, changing it in code and writing it back loses updates. Use one `UPDATE`, `FOR UPDATE` or a version column.
- **unique-in-database**: Uniqueness is held by a unique constraint, not by looking first.
- **not-in-null**: `NOT IN (subquery)` matches nothing when the subquery returns a `NULL`. Use `NOT EXISTS`.
- **short-transactions**: No network call or slow work runs while a transaction is open, since it holds locks and a connection.

## Only when it applies
- **concurrent-index**: A new index on a large live table uses `CREATE INDEX CONCURRENTLY`, outside a transaction, or it blocks writes.
- **blocking-migration**: On a large table, add a constraint as `NOT VALID` and validate it later. Changing a column's type usually rewrites the table.
- **staged-column-change**: Renaming or dropping a column breaks the version still running. Add, copy, switch, then drop in a later release.
- **claimed-rows**: Workers that take jobs from a table use `FOR UPDATE SKIP LOCKED`, so they do not wait or take the same job.
- **moments-in-time**: A moment is stored as `timestamptz`, not `timestamp`.
- **pooled-session**: With a pooler in transaction mode, `SET` and session advisory locks do not carry over. Use `SET LOCAL` and `pg_advisory_xact_lock`.

## Skip
- **small-tables**: Missing indexes on tables that stay small.
