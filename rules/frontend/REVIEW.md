---
applies_to: frontend
---
# Frontend

## Folder structure
- **shared-or-local**: A component used in one place sits next to it. One used by several features is in the shared folder. No standard sets the folders, so follow the framework or project.
- **logic-outside-display**: Requests and business rules sit apart from what is drawn, so each can be tested alone.
- **one-api-client**: Requests go through the project's shared client, which adds the address, sign-in and error handling.

## Naming
- **component-names**: Components are named after what they show, `OrderSummary`, not how they look, `BlueBox`.
- **event-names**: An event says what happened, and its handler what it does: `onSelect` and `selectOrder`.

## Coding style
- **design-values**: Colours, spacing and text sizes come from the project's theme, not fixed values.
- **existing-components**: Buttons, inputs and dialogs come from the shared set before new ones are made.
- **contained-styles**: A style change affects only what it means to. No new global selectors or `!important` without a reason.
- **translated-text**: If the project is translated, new text is too. Sentences are not joined from pieces.
- **local-formats**: Dates, numbers and money are formatted for the user's language and time zone, such as with `Intl`.

## Models
- **one-source**: Each piece of data lives in one place. What can be calculated is not stored as well.
- **closest-state**: State is kept as near as possible to where it is used, and is global only when far apart parts need it.
- **server-data**: Data from the server is treated as a copy that goes out of date, and is refreshed after a change.
- **state-in-url**: Filters, tabs, pages and searches worth sharing are in the URL, and the back button works.
- **stable-keys**: List items are tracked by their id, not their position.

## Errors
- **every-state**: Each view that loads data handles loading, empty, failed and loaded.
- **way-forward**: An error says what happened in plain words and offers a next step, such as trying again.
- **kept-input**: A failed form keeps what the user typed, and shows each error next to its field.
- **contained-failures**: One broken part does not blank the page, and the failure is reported.
- **expired-session**: When sign-in expires, the user is asked to sign in again and returns to the same place.

## Parallel work
- **late-answers**: An older request that finishes last does not replace newer results. Cancel or ignore it.
- **double-submit**: A form cannot be sent twice while waiting. The server still guards against it.
- **undone-guesses**: A change shown before the server confirms it is undone if the server refuses.
- **left-the-page**: Requests, timers, listeners and subscriptions stop when the view closes.

## Reliability
- **supported-browsers**: New browser features work in the browsers the project supports, or have a fallback.
- **all-screen-sizes**: The layout works on small screens, with long text and with text enlarged to 200%.
- **server-and-browser-match**: Pages drawn on the server do not use the time, random values or browser storage in ways that change the first draw.

## Security
- **unsafe-html**: User content is shown as text. If HTML is needed, a maintained library cleans it first.
- **unsafe-links**: Addresses from users allow only expected schemes, never `javascript:`. Redirects go only to known places.
- **no-secrets-in-browser**: Everything sent to the browser is public, including keys built into the code.
- **hidden-is-not-secure**: Hiding a button is not an access check. The server checks too.
- **stored-tokens**: Session tokens are not in `localStorage`, where any script on the page can read them. Prefer `HttpOnly` cookies.
- **checked-messages**: `postMessage` names its target, and the receiver compares `origin` exactly.

## Performance
- **small-downloads**: A large new library needs a reason. Code for rarely used pages loads when needed.
- **right-sized-images**: Images fit their display size. Those below the screen load lazily, and the main one does not.
- **no-jumping**: Images, adverts and late content have space reserved.
- **smooth-typing**: Search waits for a pause in typing. Long lists draw only what is visible, and heavy work does not block the page.
- **requests-in-a-chain**: Requests that do not need each other start together.

## Accessibility
- **native-elements**: Actions are `button`, and navigation is `a` with `href`, not a clickable `div`. ARIA is for what HTML cannot do.
- **keyboard-use**: Everything works with a keyboard, and focus is visible. A dialog takes focus, keeps it, and gives it back.
- **named-controls**: Inputs have a label, not only a placeholder. Icon buttons have a name. Images have `alt`, empty when decorative.
- **readable-contrast**: Text has a contrast of 4.5:1, or 3:1 when large. Colour is never the only signal.
- **announced-changes**: Errors and updates that appear without a page load are announced, such as with `role="alert"` or `aria-live`.
- **reduced-motion**: Large movement respects `prefers-reduced-motion`.

## Testing
- **as-a-user**: Tests find elements by role, label or text and act as a user would, not by class name or internal state.
- **failure-views**: Tests cover the loading, empty and failed views.

## Skip
- **taste**: Opinions on visual design, or on which framework, state or styling library to use.
