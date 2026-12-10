# Locale routes with a Vercel language redirect

English lives at `/` and Spanish at `/es/`, one statically built page per locale. A Vercel redirect rule on `/` only picks the language before any HTML is sent, in this order:

1. a `lang=en` cookie stays on `/`;
2. a `lang=es` cookie redirects to `/es/`;
3. with no cookie, an `Accept-Language` whose first language is `es` (any region) redirects to `/es/`;
4. anything else stays on `/`.

`/es/` never redirects, and the redirect keeps the query string, so `?month` survives. The language switch is a pair of links that set the `lang` cookie (long-lived, `SameSite=Lax`, path `/`) and keep `?month`.

A route per language gives each page its own canonical URL, hreflang alternates and OG image, and the server-side redirect lands the visitor in their language with no flash of the wrong one.

## Considered Options

- One page that picks its language in the browser from localStorage, as the prototype does. Rejected: the first paint is in the wrong language for Spanish visitors, and search engines see only English.
- A client-side redirect script on `/`. Rejected: it paints English before redirecting, and it needs an inline script the CSP has to allow.
- Redirect on every Spanish `Accept-Language`, wherever it appears in the list. Rejected: a visitor who prefers English but also lists Spanish should stay in English.

## Consequences

- The redirect only works on Vercel. `astro preview` and the tests serve both pages without it.
- Every visible string comes from a dictionary per locale, so a new locale is a new dictionary, a new route and a new redirect rule.
- The `lang` cookie is one of the three things the browser holds (ADR-0004).
- The 404 page is the one page that picks its language in the browser. Vercel serves one static `404.html` for every missing address, so nothing can choose a language before it is sent. The page renders both languages, and its script shows one, in this order: the `/es/` address prefix, the `lang` cookie, then the browser's first language. Without scripts both stay on screen.
