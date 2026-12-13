# A static site with Notes only in localStorage

Calendar is a static Astro site with no backend, no accounts and no sync. Every Note lives in the person's own browser, in localStorage under `calendar:v1`, as one object mapping `YYYY-MM-DD` to text. The product promise is a private month written in place, with nothing to set up and nothing sent anywhere, and a server would add accounts, a privacy policy and running costs to serve one person's notes back to that same person.

## Considered Options

- A backend with accounts and sync between devices. Rejected: it needs sign-in, which the product rules out, and a data store we would have to secure and explain.
- Notes encoded in the URL, so a link carries the month. Rejected: the Month Image is how a month is shared, long Notes make unwieldy links, and a link would leak Notes into histories and chat previews.
- IndexedDB. Rejected: one small object per browser doesn't need it, and localStorage's `storage` event already keeps tabs in step.

## Consequences

- Notes don't follow the person to another browser or device, and clearing site data deletes them. The footer stamps them as stored in this browser.
- Two tabs share one store. A change in one tab reaches the other through the `storage` event, which never overwrites the Day being edited. Clearing site data is the exception: a tab drops its unsaved edits, the Day being edited included, so they can't bring the Notes back. Edits typed after the clear are kept, even when its `storage` event arrives late, but only the text typed: a field still showing a cleared Note keeps just what was typed over it. Another tab removing `calendar:v1` counts as a clear.
- A change to the stored shape needs a new key (`calendar:v2`) and a migration from the old one, because there is no server to migrate.
