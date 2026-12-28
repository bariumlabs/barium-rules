# Contributing

Change one technology per pull request.

## What makes a good rule

- It names a real problem: lost data, a security hole, an outage or a costly mistake.
- A linter cannot catch it. Say why in the pull request.
- It says what to check in one or two plain sentences, with the reason if it is not obvious.
- It is true for most projects. Rules for one team belong in that project's own `REVIEW.md`.
- It is correct today. Link to the official documentation in the pull request.

## Add a rule

1. Add a line to the technology's `REVIEW.md`:

   ```markdown
   - **short-id**: What to check, and why.
   ```

2. Put it in the right section:
   - **Always check**: matters in almost every change to this technology.
   - **Only when it applies**: matters in some situations, which the rule names.
   - **Skip**: what a review should not mention.
3. Add an example with the same id to `examples.md`. "Skip" rules do not need one.

   ````markdown
   ## short-id

   Catch:

   ```ts
   // code with the problem
   ```

   Leave alone:

   ```ts
   // similar code without it
   ```
   ````

4. Run the checker:

   ```bash
   npm run check
   ```

A file holds at most 15 rules and 400 words. If it is full, replace the weakest rule. Do not rename an id without a good reason, since projects use it to turn a rule off.

## Add a technology

1. Create a folder in `rules/`, named in lowercase words joined by hyphens, such as `nextjs`.
2. Start its `REVIEW.md` with the exact name `barium` detects, such as `Next.js`:

   ```markdown
   ---
   applies_to: Next.js
   ---
   # Next.js

   ## Always check
   ```

3. Add its `examples.md`, and a row to the table in `README.md`.

If a rule needs more detail, put it in another file in the same folder and link to it from `REVIEW.md`. Most technologies do not need this.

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
