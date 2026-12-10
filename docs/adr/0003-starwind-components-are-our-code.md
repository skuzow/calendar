# Starwind components are our code

Components added from Starwind UI's registry land in `src/components/starwind/` as source, and we restyle them in place to the Design System. From then on they are our own code: we never re-add an installed component with `--overwrite`, and the registry is only a starting point for a component we don't have yet.

The Design System rewrites the look of every component it uses, so a reinstall would erase that look and restoring it would mean applying the design again by hand.

## Considered Options

- Keep components as the registry ships them and reinstall to pick up fixes. Rejected: each reinstall would undo the restyle.
- Leave the registry's files untouched and restyle them from a stylesheet that targets their `data-slot` attributes. Rejected: that stylesheet has to beat the components' own Tailwind classes, so it would lean on `!important`, and classes passed at call sites would lose to it.

## Consequences

- `docs/agents/starwind.md` holds the routine for adding a new component.
- Fixes in the registry no longer arrive through a reinstall, so they have to be ported by hand.
