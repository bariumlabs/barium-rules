---
for: MVC
---
# MVC

## Before reporting
- **framework-words**: Names differ. In Django, a view does most of the controller's work and a template is the view. In an API, the view is the code that shapes the response, such as a serializer or resource.
- **model-means-more**: The model is all the business data and rules, not only database classes. Services can be part of it.

## Folder structure
- **framework-layout**: Models, views and controllers are where the framework puts them. MVC itself sets no folders.
- **model-knows-neither**: Models do not import controllers, views, requests or sessions. Views and controllers may depend on models.

## Naming
- **controller-names**: A controller is named after the thing it handles, using the framework's style, and its actions use the framework's usual names.

## Coding style
- **thin-controllers**: A controller action reads input, calls the model and picks the response. Business rules, long queries and calculations belong in the model.
- **simple-views**: Views only present data. They do not query the database, change data or make business decisions.
- **one-subject**: A controller handles one subject. Unrelated actions belong in another.
- **no-controller-calls**: Controllers do not call each other. What they share moves to the model.
- **shared-steps**: Steps repeated before or after many actions, such as sign-in checks, use the framework's filters or middleware.
- **split-large-models**: A model that has grown to cover unrelated rules is split by subject.

## Models
- **view-data**: A view gets the data it needs, ready to show, not a whole record with private fields.
- **no-hidden-queries**: Showing a list does not run a query for each row. The controller or model loads related data first.
- **rules-in-model**: Rules that must always hold are in the model, so a job, command or second controller cannot skip them. Checking the shape of input can stay at the edge.

## Errors
- **model-errors**: The model reports what went wrong in business terms. The controller turns it into a status, message or page.

## Security
- **checked-on-server**: Hiding a button in a view protects nothing. The server checks permission before the action runs.
- **escaped-views**: Views keep the framework's automatic escaping on. Raw output needs a safe, known source.

## Testing
- **models-alone**: Business rules are tested on the model, without a request or a page.
- **actions-through-requests**: Controllers are tested through a request, for the response and for refused access.

## Skip
- **service-layer**: Asking for services, repositories or other layers when a small action or model is clear without them.
