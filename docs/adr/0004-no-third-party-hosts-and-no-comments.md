# No third-party hosts, and comments are banned unless they say why

## No third-party hosts

Pages load nothing from a third-party host: fonts are self-hosted (Geist and Geist Mono from `public/fonts/`), there are no analytics, no CDN scripts or styles, and no embeds. The browser holds only three things:

| Kind         | Key              | Value                      |
| ------------ | ---------------- | -------------------------- |
| localStorage | `calendar:v1`    | `{ "YYYY-MM-DD": "text" }` |
| localStorage | `calendar:theme` | `"light" \| "dark"`        |
| cookie       | `lang`           | `"en" \| "es"`             |

The product promises that nothing is sent anywhere. Every third-party request tells someone else that a person visited, and the site has no account, consent banner or privacy policy to cover it.

A new font, image, script or stylesheet from another host, analytics of any kind, or a new cookie or storage entry needs this ADR changed first. The CSP in `vercel.json` allows only the site itself and the hash of the inline theme script, so such a change also fails in production. The build never inlines stylesheets or small scripts (`astro.config.mjs`), because the CSP would block them, and a test fails when an inline script's hash is missing from the CSP.

## Comments are banned unless they say why

Code carries no comments: comments drift from the code, few people read them, and nothing checks them, so a rule that matters becomes a lint rule, a type, a test or a name instead. Knowledge goes into the code first: a clearer name or an extracted helper, then a test that fails when the behaviour changes, then an ADR or a `GLOSSARY.md` entry when the decision or term qualifies. If none of those can carry it, it is deleted, and git history keeps it.

A local ESLint rule (`eslint/comments.mjs`) fails `pnpm lint` on any comment in TypeScript, JavaScript, Astro frontmatter, Astro templates and CSS, in app code, tests, test helpers, configs and scripts alike. CSS files are linted through `@eslint/css` with `tailwind-csstree`, so the rule reads them too. Astro `<style>` blocks fail lint, because their CSS is text the rule cannot read; components style with Tailwind classes, and shared CSS lives in `.css` files under `src/styles/`.

Two kinds of comment pass:

- An ESLint or TypeScript (`@ts-*`) directive passes when it gives its reason after `--`. An unused ESLint directive fails. `prettier-ignore` passes without a reason, because Prettier stops reading it as a directive once text follows it. A `/// <reference>` directive passes without one too.
- A comment that starts with `why:` passes. It is kept only for a reason that no name, type, test or ADR can hold, such as a browser quirk, and the PR that adds it lists it for review.

JSDoc falls under the same rule.

## Considered Options

- Load Geist from Google Fonts or a CDN. Rejected: it tells the font host about every visit.
- Privacy-friendly analytics. Rejected: any third-party request breaks the promise, and a personal calendar doesn't need visit counts.
- Comment the why, delete the what. Rejected: every kept comment still drifts unchecked, and agents copy comments that excuse quick fixes into new code.
- Guidance in AGENTS.md only. Rejected: nothing fails, so comments return.
