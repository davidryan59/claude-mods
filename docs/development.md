# Development

## Summary

Each folder at the top level is one mod. The marketplace file,
`.claude-plugin/marketplace.json`, lists every mod and its folder.

## Layout

- `.claude-plugin/marketplace.json` – the marketplace, `davidryan59-mods`.
- `<mod>/.claude-plugin/plugin.json` – the mod's name, version and types.
- `<mod>/hooks/hooks.json` – lists the hook modules.
- `<mod>/hooks/register.tsx` – the hook code.
- `<mod>/types/index.d.ts` – the types for the mod's stored state.

## Work on a mod locally

Install from your clone, so a change shows without a push:

```sh
claude plugin marketplace add ~/code/projects/claude-mods
claude plugin install context-meter@davidryan59-mods
```

After a change:

1. Raise `version` in the mod's `plugin.json`.
2. Run `claude plugin validate ./context-meter`.
3. Run `claude plugin marketplace update davidryan59-mods`, then
   `claude plugin update context-meter@davidryan59-mods`.
4. Start a new session and check the band.

## Notes

- Use `$.state.get` and `$.state.set` directly. The `atom` and `update`
  helpers fail `claude plugin validate`.
- The test kit has no `$.state`, so test a state change in a live session.
