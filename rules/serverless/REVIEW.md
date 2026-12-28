---
applies_to: Serverless Framework
---
# Serverless Framework

## Before reporting
- **provider-and-version**: Rules here are for AWS Lambda. Version 4 supports only AWS, and version 3 also other providers. Check `frameworkVersion` and `provider` first.

## Folder structure
- **service-per-area**: A service has one `serverless.yml`, its code, and the resources that change with it. A growing one is split by workflow or data model, as the documentation shows:

```text
users/
  serverless.yml     user functions and the users table
posts/
  serverless.yml     post functions and the posts table
serverless-compose.yml
```

- **thin-handlers**: A handler reads the event, calls business code and shapes the answer. That code does not depend on the event.
- **data-that-lasts**: Databases and buckets shared by several services are in their own service, so removing one service does not delete them.

## Naming
- **function-names**: Functions say what they do: `createOrder`, not `handler1`. Renaming one or its service creates new resources and removes the old.
- **stage-in-names**: Fixed names for tables, queues, buckets and functions include `${sls:stage}`, or two stages in one account clash.

## Coding style
- **stage-settings**: What differs between stages is under `stages.<stage>.params` and read with `${param:name}`, not repeated or decided in code.
- **references-not-names**: Resources refer to each other with `Ref` and `Fn::GetAtt`, not a copied ARN or account number.
- **built-in-build**: Version 4 builds TypeScript with esbuild itself. Older bundling plugins are removed, or `build.esbuild` is `false`.
- **needed-plugins**: A plugin does something the framework cannot, and is still maintained.

## Models
- **checked-events**: `event.body` is text and can be missing or base64. Query and path values can be missing too. All are checked before use.
- **event-version**: Code matches its event: `httpApi` sends payload version 2.0 by default, and `http` sends 1.0. Their fields differ.

## Errors
- **http-errors**: An HTTP handler returns the right status. An error that escapes becomes a plain 500 or 502.
- **failed-events**: A handler for a queue or stream throws, or reports the failed items. Catching and logging marks the work as done.
- **partial-batches**: SQS handlers use `functionResponseType: ReportBatchItemFailures` and return the failed ids. Otherwise one failure repeats the whole batch.
- **dead-letters**: Queues have a dead-letter queue. Asynchronous functions and streams have an `onFailure` destination, or lost events go unnoticed.

## Parallel work
- **repeated-events**: Lambda can deliver any event more than once, so handling it again is safe.
- **database-connections**: Each running copy opens its own connections. Use a pooler such as RDS Proxy, or limit concurrency.
- **concurrency-limits**: Functions that call a limited service set `reservedConcurrency`, or `maximumConcurrency` on the queue.
- **function-loops**: A function does not trigger itself, such as by writing to the bucket that starts it.
- **unfinished-work**: All work is awaited before the handler returns. What is left is paused, and may never finish.

## Reliability
- **timeouts-that-fit**: The default is 6 seconds. The function's timeout is longer than those of the calls it makes. For `httpApi`, it is under 30 seconds.
- **queue-visibility**: The queue's `VisibilityTimeout` is six times the function's timeout, plus any batching window.
- **kept-data**: Tables, buckets and user pools set `DeletionPolicy: Retain` and `UpdateReplacePolicy: Retain`. Otherwise removing one from the file deletes its data.
- **full-deploys**: Production is deployed from CI with `serverless deploy --stage`, never `deploy function`, which bypasses CloudFormation.
- **fixed-versions**: `frameworkVersion` and `runtime` are set, and the runtime is still supported by AWS.
- **memory-between-runs**: Variables outside the handler may survive to the next run, or not. They hold clients, never one user's data.

## Security
- **least-permissions**: `iam` statements name the actions and resources. No `Action: '*'` or `Resource: '*'` where a narrower one works.
- **role-per-function**: By default, all functions share one role. Functions with sensitive access have their own.
- **secrets**: Secrets are not in `serverless.yml` or `.env` files in git. `${ssm:...}` puts the value into the function's settings at deploy, so sensitive ones are read while running.
- **protected-routes**: Every `httpApi` or `http` event has an `authorizer` or is public on purpose. Function URLs are public unless they set one.
- **cors-origins**: `cors: true` allows every site. APIs for one site name it.
- **logged-events**: Whole events are not logged, since they hold tokens and personal data.

## Performance
- **clients-outside-handler**: SDK clients and connections are created outside the handler and reused.
- **small-packages**: Packages leave out tests and unused files. Large dependencies are imported only where needed.
- **log-retention**: `logRetentionInDays` is set. By default, logs are kept and charged for forever.

## Testing
- **real-events**: Handlers are tested with realistic events for each trigger, including a repeated one and a batch that fails in part.

## Skip
- **tool-choice**: Suggestions to move to AWS SAM, CDK, Terraform or containers.
- **cold-starts**: Provisioned concurrency without a measured problem.
