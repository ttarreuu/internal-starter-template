# create-webscale

Generates an independent customer project from a starter in this repo. No dependencies; runs on Bun.

## Usage

From the repo root:

```bash
bun run new                          # interactive; enter a path outside the repo, e.g. ../acme-store
bun run new -- ../acme-store --type ecommerce --name "Acme Store" --yes
```

Or from any directory:

```bash
bun /path/to/webscale-internal/generator/src/index.ts acme-store
```

Global command: `cd generator && bun link` registers `create-webscale` on PATH (needs write access to `~/.bun`).

**`bun create webscale`** looks up a `create-webscale` package on the npm registry. It isn't published (internal tool), so that command returns 404 today. To enable it: publish the generator as a private scoped package (e.g. `@webscale-id/create` on GitHub Packages, used as `bun create @webscale-id`) with the templates bundled into the package, and point the scope at that registry in `bunfig.toml`. Not set up yet.

Options: `-t, --type marketing|webapp|ecommerce` · `-n, --name <display name>` · `-y, --yes` (no prompts) · `--no-install` · `--no-git` · `-h, --help`.

The target directory must not exist or must be empty, and must be **outside** this repo (the CLI refuses otherwise). Relative paths resolve from the current directory; `bun run new` runs from the repo root.

If `bun install` or the git setup fails, the project files are still generated and the remaining steps still run, but the CLI exits with code 1 and keeps the failed step in the printed next steps.

**Windows: keep the target path short.** Some dependencies nest deeply in `node_modules`, so a long target path (e.g. a deep folder under `%TEMP%` or `Documents`) can go over Windows' 260-character limit and `bun install` fails with `ENAMETOOLONG`. Generate into something like `C:\projects\<name>`, or enable long paths once per machine: set `HKLM\SYSTEM\CurrentControlSet\Control\FileSystem\LongPathsEnabled` to `1` (admin, then restart) and run `git config --global core.longpaths true`.

## What it does

1. Copies `starters/<type>/` (without `node_modules`, build output, `.env`, generated Prisma client, `webscale.starter.json`).
2. Vendors `core/` → `vendor/webscale-core/` and only the imported modules → `vendor/webscale-modules/` (tests excluded); the project becomes a Bun workspace over `vendor/*`.
3. Writes `package.json` (project name, `workspace:*` for vendored packages), sets the display name in the starter's config file.
4. Writes a project `CLAUDE.md` (starter instructions + vendored foundation), copies shared skills (`review`, `run-tests`, `deploy-prep`) next to the starter's own skills, copies `docs/coding-standards.md` and `docs/deployment.md` with paths rewritten.
5. Writes `README.md`, `.gitignore`, `.prettierignore`, `.gitattributes`, `.editorconfig`, `webscale.json` (starter + source commit).
6. Optionally runs `bun install`, `git init` and an initial commit.

## Adding a starter

Create `starters/<id>/` with `CLAUDE.md`, `README.md`, `.env.example` and `webscale.starter.json` (`label`, `summary`, `displayName.{file,placeholder}`, `nextSteps`), then add the id to `STARTER_IDS` and its aliases in `src/transform.ts`.

## Code

`src/transform.ts` (pure transforms, unit-tested) · `src/generate.ts` (file system; integration test generates every starter into a temp dir) · `src/index.ts` (CLI).
