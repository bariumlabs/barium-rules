# Contributing

Change one technology per pull request.

## What makes a good rule

- It prevents a real problem, or sets a convention that makes code easier to find, read or change.
- A formatter or common linter setup does not already handle it, such as spacing or quotes.
- It can be checked by reading code. "Write clean code" cannot.
- It is not already in `general`, `backend` or `frontend`. A technology file adds only what is special to it.
- In `backend` and `frontend`, it is true in any language or framework, and names none as required.
- It says what to check in one or two plain sentences, with the reason if it is not obvious.
- It follows the technology's official documentation, style guide or generator. Without one, use what its community widely agrees on, or leave the rule out.
- It is not one team's habit, however good. Those belong in that project's own `REVIEW.md`. For example, NestJS does not ask for repository classes, so no rule here does.
- It is correct today. Link to the official documentation in the pull request.

## Add a rule

1. Add a line to the technology's `REVIEW.md`:

   ```markdown
   - **short-id**: What to check, and why.
   ```

2. Put it in the right section. Use the ones you need, in this order:

   | Section | What goes there |
   | --- | --- |
   | **Before reporting** | How to judge the rules. Most files do not need it |
   | **Folder structure** | Where code goes, and which parts may use which |
   | **Naming** | Files, functions, tables, routes, messages |
   | **Coding style** | How code is written |
   | **Models** | Types, input and output shapes, columns, message contents |
   | **Constraints** | What the database itself enforces: keys, unique, required and checked values |
   | **Errors** | How failures are raised, handled and shown |
   | **Parallel work** | Transactions, locks, repeated work and shared state |
   | **Reliability** | Timeouts, retries, shutdown, safe releases |
   | **Security** | Access, input, secrets and private data |
   | **Performance** | Slow queries and wasted work |
   | **Accessibility** | Use by keyboard, screen reader and people with low vision |
   | **Testing** | What tests must cover |
   | **Skip** | What a review should not mention |

3. Run the checker:

   ```bash
   npm run check
   ```

A code block after a rule can show a folder layout. A file holds at most 60 rules and 1,200 words. If it is full, replace the weakest rule. Do not rename an id without a good reason, since projects use it to turn a rule off.

## Add a technology

1. Create a folder in `rules/`, named in lowercase words joined by hyphens, such as `nextjs`.
2. Start its `REVIEW.md` with the exact name `barium` detects, such as `Next.js`:

   ```markdown
   ---
   for: Next.js
   ---
   # Next.js

   ## Folder structure
   ```

   A file can cover several, separated by commas, such as `PostgreSQL, MySQL`. Start a rule that fits only one with its name: `**mysql-engine**: MySQL: ...`.

3. Add a row to the table in `README.md`.

If a rule needs more detail, put it in another file in the same folder and link to it from `REVIEW.md`. Most technologies do not need this.

## Add an architecture

Add a file to `rules/architecture/`, such as `hexagonal.md`, and link to it from the `REVIEW.md` there. It has the same format and limits as a `REVIEW.md`, with these differences:

- `for` is the architecture's name in lowercase, such as `hexagonal architecture`. `barium` does not detect it, so a project turns it on with `add`, such as `architecture/hexagonal`.
- The rules fit any language or framework, and name no folders the pattern itself does not require.
- What is true of every architecture goes in the folder's `REVIEW.md`.
- Use the pattern's original source, and keep to what the main sources agree on.
- "Skip" says what the architecture does not ask for, so a review does not push for more layers than the team wants.

## Change the checker

It lives in `src/`. Add a test first, then run:

```bash
npm test
```

```bash
npm run typecheck
```

## Review

A maintainer reads every rule change, because a bad rule could tell the reviewer to ignore a real problem. "Skip" rules get the most care.
