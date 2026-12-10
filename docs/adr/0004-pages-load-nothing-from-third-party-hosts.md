# Pages load nothing from third-party hosts

Pages load nothing from a third-party host: fonts are self-hosted (Geist and Geist Mono from `public/fonts/`), there are no analytics, no CDN scripts or styles, and no embeds. The browser holds only three things:

| Kind         | Key              | Value                      |
| ------------ | ---------------- | -------------------------- |
| localStorage | `calendar:v1`    | `{ "YYYY-MM-DD": "text" }` |
| localStorage | `calendar:theme` | `"light" \| "dark"`        |
| cookie       | `lang`           | `"en" \| "es"`             |

The product promises that nothing is sent anywhere. Every third-party request tells someone else that a person visited, and the site has no account, consent banner or privacy policy to cover it.

A new font, image, script or stylesheet from another host, analytics of any kind, or a new cookie or storage entry needs this ADR changed first. The CSP in `vercel.json` allows only the site itself and the hash of the inline theme script, so such a change also fails in production. The build never inlines stylesheets or small scripts (`astro.config.mjs`), because the CSP would block them, and a test fails when an inline script's hash is missing from the CSP.

## Considered Options

- Load Geist from Google Fonts or a CDN. Rejected: it tells the font host about every visit.
- Privacy-friendly analytics. Rejected: any third-party request breaks the promise, and a personal calendar doesn't need visit counts.
