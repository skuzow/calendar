# Design system

The Design System artifact https://claude.ai/artifact/DMW1BRnSvu4RF7JsE38y2R is the source of truth for how Calendar looks and reads. When the app and the artifact disagree, the artifact is right.

The prototype https://claude.ai/artifact/KJN4RG8hUnq88G8eYSfg5g is a behaviour reference only. Take no value, string or look from it that the Design System doesn't also describe. Where they differ, follow the Design System and the spec (issue #1).

## Read it

Both artifacts are private to the person who runs Calendar and open only with their login. An agent in their session reads them through its artifact tool (`action: "read"`). If you can't open them, stop and ask: don't guess the design from the code.

1. Read `project/README.md` first. It holds the principles, the voice, the tokens' meaning, the type, the icons and how the system maps onto Astro without islands.
2. Read `project/Producto.md` for what the product does and doesn't do, and `project/Exportar.md` before touching the Month Image or Export.
3. Take exact values from `project/tokens.json`.

The artifacts are written in Spanish. Code, docs and the glossary stay in English and use the terms in `GLOSSARY.md`.

## Change it

A visual change goes into the Design System first and then into code. So does anything that fails once built, such as a contrast that doesn't hold or a layout that breaks on a phone. Never let the code carry a look the Design System doesn't describe.

Style with Tailwind classes, and put shared CSS in a `.css` file under `src/styles/`. Astro `<style>` blocks fail `pnpm lint` (ADR-0005).

The Design System's tokens live in `src/styles/starwind.css`: raw tokens (`--paper`, `--ink`, …) in `:root` and `.dark`, and Starwind's semantic variables mapped onto them once. Add or change a token there, under the same name the Design System uses.
