---
name: new-module
description: Create a reusable feature module in modules/ of the Webscale starter system (interface + pure logic + adapter + tests + README). Use when a feature is needed by 2+ starters or projects and should be shared, e.g. booking, file upload, shipping rates. Only for the webscale-internal monorepo.
---

# New reusable module

First confirm it belongs in `modules/` (see `docs/module-guide.md` → "When to create a module"). If only one starter needs it, build it as `src/features/<name>` in that starter instead and stop here.

## Steps

1. Read `docs/module-guide.md` (contract) and one existing module as the model: `modules/payment/` (interface + default implementation) or `modules/notification/` (channels).
2. Create `modules/<name>/`:
   - `index.ts`: types, the interface external services implement, pure functions/factories. **No SDK imports.** Config via function arguments, not `process.env`.
   - `<provider>.ts` (optional): one adapter per external service; the only file importing its SDK. Add the SDK to `modules/package.json` as optional `peerDependencies` + `devDependencies`.
   - `<name>.test.ts`: tests against the interface with fakes; no network/DB.
   - `README.md`: purpose · dependencies · public API table · config · usage · integration · testing. Keep it under ~60 lines.
3. Register exports in `modules/package.json` (`"./<name>": "./<name>/index.ts"`).
4. Add a row to `modules/README.md`.
5. Wire it into the starter(s) that need it: `src/lib/<name>.ts` creates the configured instance; feature code imports that.
6. Verify: `cd modules && bun run typecheck && bun run test && bun run lint`, then typecheck/build the starters that use it.
