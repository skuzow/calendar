# Starwind components

`src/components/starwind/` is our own code (ADR-0003). `starwind.config.json` points the CLI there and at `src/styles/starwind.css`. We restyle these files in place to match the Design System in `docs/agents/design.md`. A fix in Starwind's registry has to be ported by hand.

Never run `starwind add --overwrite`, and never answer yes when the CLI offers to overwrite an installed component: it erases the component's look. Never run `starwind init` again either: it rewrites `starwind.css` and drops the Design System's tokens.

## Add a new component

Use `add` only for a component we don't have yet. The CLI changes more than the component, and tests only catch part of the damage, so an addition is finished when every step below is done.

1. Commit your work first, so the working tree is clean and `git status` shows only what the CLI changes. From the repo root, add the component, with the CLI pinned to 3.7.0:

   ```sh
   pnpm dlx starwind@3.7.0 add <component>
   ```

   If `git status` shows an installed component changed, restore that file with `git restore`: your commit holds your own edits, so they come back.

2. Fix what the CLI changed outside `src/components/starwind/`, then run `pnpm install`:
   - **`src/styles/starwind.css`**: undo any import from a third-party host, any token the Design System doesn't describe, and any change to an existing token.
   - **`package.json`**: keep a new dependency the component needs. Undo any change to an existing dependency's version.
   - **`pnpm-workspace.yaml`**: undo any change here, such as a `minimumReleaseAgeExclude` entry.
   - **`starwind.config.json`**: keep the new component in `components`; undo anything else.
3. Swap the component's icons for the Tabler outline icons the Design System names (16px, stroke 1.5), and restyle it to the Design System.
4. Remove the component's comments and any `<style>` block, moving shared CSS into `src/styles/` (ADR-0005).
5. Run `pnpm format:fix`, then `pnpm typecheck`, `pnpm lint`, `pnpm format` and `pnpm test`.
6. Check the component in a browser in both themes, because no test sees styling.
