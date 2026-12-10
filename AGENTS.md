# AGENTS.md

## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues on `skuzow/calendar`, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Comments

Read ADR-0005 in `docs/adr/` before writing code. Comments are banned: move what a comment would say into a name, a test, an ADR or the glossary. Only comments that start with `why:`, ESLint and `@ts-` directives with a ` -- reason`, and `prettier-ignore` and `/// <reference>` comments, which need no reason, pass `pnpm lint`. Add no reason to `prettier-ignore`: Prettier stops recognizing it. Astro `<style>` blocks fail it too.

## Privacy

Read ADR-0001 and ADR-0004 before storing anything in the browser or loading anything from another host. The browser holds only `calendar:v1`, `calendar:theme` and the `lang` cookie.

## Languages

Read ADR-0002 before adding a page, a route or a visible string.

## Design

Read `docs/agents/design.md` before changing how anything looks, and when something visual fails once built.

## Starwind

Read `docs/agents/starwind.md` and ADR-0003 before running the `starwind` CLI or changing a file in `src/components/starwind/`.

## Checks

`pnpm typecheck`, `pnpm lint`, `pnpm format` and `pnpm test` run in CI and must pass. The pre-commit hook runs lint-staged, `pnpm typecheck` and `pnpm test`; `pnpm format:fix` and `pnpm lint:fix` fix what they can.
