---
for: everything
---
# General audit

## Steps
- **whole-codebase**: An audit looks at old and new code. Rules that limit a review to changed lines or new code do not apply. All other review rules say what good looks like.
- **learn-the-style**: Read the project's `REVIEW.md` and other written standards. Where they are silent, count what the code does. The common way is the project's convention, and the exceptions are the finding.
- **make-a-map**: List the folders, what each is for, the largest files and the ones that change most often. Leave out generated, copied-in and built files, lock files and old migrations.
- **choose-files**: Read first the files that are both large and often changed, then the ones many others use, then two typical files from each main folder.
- **search-then-read**: Search the whole codebase for a pattern, then open several matches before calling it a problem. A search result alone proves nothing.
- **stay-in-scope**: Asked about one folder or topic, such as naming, report only that. Look outside it only to understand it.
- **count-coverage**: Keep a list of the files opened and the folders only searched, for the report.

## Commands
- **read-only**: Commands only read. Do not install, download, format, fix or generate anything. Use a tool only if the project already has it. Without commands, judge from file lists and reading.
- **often-changed**: Files by number of changes in the last year:

```bash
git log --since="1 year ago" --format= --name-only | sort | uniq -c | sort -rn | head -30
```

- **largest-files**: Tracked files by number of lines:

```bash
git ls-files -z | xargs -0 wc -l | sort -rn | head -30
```

## Folder structure
- **two-layouts**: The same kind of file lives in different places, such as some validators beside their feature and some in one folder. Name the layout most files use.
- **catch-all-folders**: `utils`, `helpers`, `common` or `shared` hold business rules, or many unrelated things. List what each part really is and where it belongs.
- **wrong-direction**: Business code depends on a web, database or screen detail, or two areas depend on each other. Show the imports.

## Naming
- **many-words-for-one-idea**: List the main ideas of the business, then search for other words for each, in code, tables, routes and events. Suggest the word used most by the database, API or users.
- **one-word-many-ideas**: One name, such as `status` or `account`, means different things in different places.
- **mixed-patterns**: Similar things are named in different ways, such as `getUser`, `fetchOrder` and `loadInvoice` for the same kind of read. Count each.
- **vague-names**: `data`, `info`, `manager`, `process` or `handle` on something many files use. One in a five-line function does not matter.
- **untrue-names**: A name says less than the code does, such as `validateOrder` that also saves. This causes bugs, so it comes before style.

## Splitting logic
- **separate-jobs**: List the jobs a large file, class or function does, each in a few words. Split it when they change for different reasons, are used by different callers, or need different things to run.
- **size-is-a-hint**: Length only shows where to look. A long file with one clear job, such as a list of routes, can stay.
- **changed-together**: Files that always change in the same commits may be one idea spread out. A file changed for many unrelated reasons may be several ideas in one.
- **mixed-steps**: One function checks input, decides, saves and sends. Suggest one function that lists the steps, and one for each step that has a name of its own.
- **flags-and-long-lists**: A function with many parameters, or one that behaves differently by flag, is often several functions.
- **split-too-far**: Following one simple action takes many tiny files, or layers that only pass a call on. Suggest joining them.
- **safe-first-step**: Say which lines move first, to where, who calls them, and which tests cover them. Without tests, the first step is a test of what the code does today.

## Repeated code
- **same-rule-twice**: The same business rule is written in several places. Show where the copies already differ, since that is likely a bug.
- **only-looks-alike**: Similar lines that change for different reasons stay separate. Do not report them.
- **own-version**: Code that the language, framework or an installed library already offers.
- **unused-code**: Before calling code unused, search for its name as text too, since routes, settings, jobs and tests can refer to it that way.

## Report
- **ten-at-most**: Report up to ten findings, the most useful for the least work first. Fewer is fine, and so is none. Mention smaller ones in a line.
- **one-problem-once**: The same problem in many places is one finding, with a count and up to five places.
- **each-finding**: Give a title, the value and work as high, medium or low, the places, why it hurts, and a first step small enough for one pull request:

```text
1. OrderService does four jobs            Value: high   Work: medium
   src/orders/order.service.ts:1-840
   Why: pricing, stock, email and refunds change for different reasons.
        It changed in 41 commits this year, and 9 of them were fixes.
   First step: move pricing (lines 210-390) to its own file. Tests cover it.
```

- **real-harm**: "Why" names a cost this project pays, such as a bug, a slow change or a rule that already differs. "Not best practice" is not a reason.
- **serious-problems**: A security hole, lost data or clear bug noticed on the way is reported first and apart from the rest, even when it is outside the topic.
- **say-what-was-read**: End with how many files were read, what was only searched, and what was not looked at.
- **change-nothing**: An audit reports. It does not edit files unless asked afterwards.

## Skip
- **full-rewrites**: Rewriting the project, or moving it to another language, framework or architecture.
- **quiet-code**: Ugly code that works, is rarely changed and has one caller.
- **linter-work**: Single problems the project's formatter or linter reports. A rule it has turned off can be worth one line.
- **scores**: Marks or grades for the codebase. They hide what to do next.
