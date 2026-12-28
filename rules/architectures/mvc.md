---
for: MVC
---
# MVC

## Before reporting
- **framework-words**: Names differ. In Django, a view does most of the controller's work and a template is the view. In an API, the view is the code that shapes the response, such as a serializer or resource.
- **model-means-more**: The model is all the business data and rules, not only database classes. Services, actions and domain classes are part of it, so logic there is in the right place.

## Folder structure
- **framework-layout**: Files are where the framework puts them. MVC itself sets no folders. One example:

```text
app/
  controllers/orders_controller   reads input, picks the response
  models/order                    data and business rules
  views/orders/show               presents the data
```

- **model-knows-neither**: Look at what model code imports or receives. A request, response, session, cookie, controller or template there is a problem, because a job or command could not use it. Pass plain values, such as the user's id.

## Naming
- **controller-names**: A controller is named after the thing it handles, and its actions use the framework's usual names, such as `index`, `show` and `store`. An action called `process` or `handle2` hides what it does.

## Coding style
- **thin-controllers**: An action reads input, checks access, calls the model and picks the response. Length alone is not the problem. Report it when an action works out prices, decides what is allowed by business rules, changes several records or holds a long query. Suggest a named model method or service.

```ts
// Wrong: the controller holds the business rule
async cancel(req, res) {
  const order = await Order.find(req.params.id);
  if (order.shippedAt || order.total > 500) return res.status(409).send();
  order.status = 'cancelled';
  await order.save();
  await Stock.increase(order.items);
}

// Right: it asks the model, then answers
async cancel(req, res) {
  const order = await orders.cancel(req.params.id, req.user.id);
  res.json(showOrder(order));
}
```

- **simple-views**: Views may loop, format and show or hide. Report a view that queries the database, changes data or repeats a business rule, such as `if total > 500 and not shipped`. Give it a ready answer, such as `canCancel`.
- **one-subject**: A controller handles one subject. When a change adds an unrelated action, suggest its own controller.
- **no-controller-calls**: A controller does not create or call another. What they share belongs in the model.
- **shared-steps**: The same check copied into several actions, such as sign-in or loading the account, belongs in the framework's filter or middleware.
- **no-dumping-ground**: Moving everything into one model or an `OrderService` with unrelated methods only moves the problem. Split by what the business does, such as pricing and delivery.
- **no-hidden-work**: Saving a model does not secretly send email or call another service. Callers, tests and imports would trigger it without knowing. Make it a visible step.

## Models
- **rules-in-model**: A rule that must always hold is enforced in the model. If it is only in a controller or form, look for a job, command, import or second controller that skips it.
- **view-data**: A view or API response gets chosen fields. Passing a whole record can expose private ones, now or when a column is added.
- **no-hidden-queries**: Look for a relation read inside a loop in a view or serializer, such as `order.customer.name`. That is one query per row. Load it first, in the controller or model.

## Errors
- **model-errors**: The model reports what went wrong in business terms, such as `OrderAlreadyShipped`. A status code, redirect or page message in the model is a problem.
- **shown-errors**: After invalid input, a form is shown again with what the user typed and what to fix, never passwords.

## Security
- **checked-on-server**: Hiding a button protects nothing. The action, or a filter that runs before it, checks permission too.
- **named-input**: An action passes chosen fields to the model. Passing the whole request lets a caller set fields such as `role` or `owner_id`.
- **escaped-views**: Turning off the framework's escaping, such as with `raw`, `safe` or `{!! !!}`, needs a source that no user can change.

## Testing
- **models-alone**: Business rules are tested on the model, without a request or page.
- **actions-through-requests**: Controllers are tested through a request: the response, refused access and invalid input. They do not repeat every business case.

## Skip
- **service-layer**: Asking for services, repositories or other layers when a small action or model is clear without them.
- **short-logic**: A single simple condition in a controller, or formatting in a view.
