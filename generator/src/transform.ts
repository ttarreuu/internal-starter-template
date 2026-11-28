/** Pure transformations used by the generator. No file system access here (easy to test). */

export const STARTER_IDS = ['marketing-website', 'web-application', 'ecommerce'] as const;
export type StarterId = (typeof STARTER_IDS)[number];

const ALIASES: Record<string, StarterId> = {
  marketing: 'marketing-website',
  website: 'marketing-website',
  'marketing-website': 'marketing-website',
  webapp: 'web-application',
  app: 'web-application',
  'web-application': 'web-application',
  ecommerce: 'ecommerce',
  'e-commerce': 'ecommerce',
  shop: 'ecommerce',
  store: 'ecommerce',
};

export function resolveStarterId(input: string): StarterId | null {
  return ALIASES[input.trim().toLowerCase()] ?? null;
}

export interface StarterManifest {
  label: string;
  summary: string;
  displayName: { file: string; placeholder: string };
  nextSteps: string[];
}

type Json = Record<string, unknown>;

/** Returns an error message, or null when valid. Used for the directory and package name. */
export function validateSlug(slug: string): string | null {
  if (!slug) return 'Name is required';
  if (slug.length > 64) return 'Use at most 64 characters';
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    return 'Use lowercase letters, numbers and single dashes (e.g. kopi-nusantara)';
  }
  return null;
}

export function toSlug(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64)
    .replace(/-+$/, '');
}

export function toDisplayName(slug: string): string {
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

/** Module names imported by the starter, e.g. "@webscale/modules/auth/supabase" → "auth". */
export function detectModules(sources: string[]): string[] {
  const found = new Set<string>();
  for (const source of sources) {
    for (const match of source.matchAll(/@webscale\/modules\/([a-z0-9-]+)/g)) found.add(match[1]!);
  }
  return [...found].sort();
}

const VENDOR_KEEP = ['name', 'version', 'private', 'type', 'description', 'exports'] as const;

function pick(pkg: Json, keys: readonly string[]): Json {
  return Object.fromEntries(keys.filter((k) => k in pkg).map((k) => [k, pkg[k]]));
}

/** package.json for vendor/webscale-core: runtime fields only (no scripts/devDependencies). */
export function vendorCorePackageJson(corePkg: Json): Json {
  return {
    ...pick(corePkg, VENDOR_KEEP),
    ...pick(corePkg, ['dependencies', 'peerDependencies', 'peerDependenciesMeta']),
  };
}

/**
 * package.json for vendor/webscale-modules with only the selected modules exported.
 * The project is a Bun workspace over vendor/*, so `@webscale/core: workspace:*` resolves to the
 * project's single (symlinked) copy. Two copies would break `instanceof AppError` across packages.
 */
export function vendorModulesPackageJson(modulesPkg: Json, modules: string[]): Json {
  const exportsMap = (modulesPkg.exports ?? {}) as Record<string, string>;
  const exports = Object.fromEntries(
    Object.entries(exportsMap).filter(([key]) =>
      modules.some((m) => key === `./${m}` || key.startsWith(`./${m}/`)),
    ),
  );
  return {
    ...pick(modulesPkg, VENDOR_KEEP),
    exports,
    dependencies: { ...((modulesPkg.dependencies ?? {}) as Json), '@webscale/core': 'workspace:*' },
    ...pick(modulesPkg, ['peerDependencies', 'peerDependenciesMeta']),
  };
}

const VENDORED = new Set(['@webscale/core', '@webscale/modules']);

/**
 * Turns a starter package.json into an independent project package.json.
 * The project is its own small Bun workspace over `vendor/*`: vendored packages are symlinked,
 * so edits under vendor/ apply immediately (file: deps would be copied into node_modules).
 */
export function projectPackageJson(
  starterPkg: Json,
  options: { slug: string; usesModules: boolean; packageManager: string; prettierVersion: string },
): Json {
  const dependencies = { ...((starterPkg.dependencies ?? {}) as Record<string, string>) };
  const devDependencies = { ...((starterPkg.devDependencies ?? {}) as Record<string, string>) };

  dependencies['@webscale/core'] = 'workspace:*';
  if (options.usesModules) dependencies['@webscale/modules'] = 'workspace:*';
  else delete dependencies['@webscale/modules'];
  devDependencies.prettier ??= options.prettierVersion;

  for (const [name, version] of Object.entries({ ...dependencies, ...devDependencies })) {
    if (version.startsWith('workspace:') && !VENDORED.has(name)) {
      throw new Error(`Unresolved workspace dependency: ${name}`);
    }
  }

  const scripts = { ...((starterPkg.scripts ?? {}) as Record<string, string>) };
  scripts.format ??= 'prettier --write .';
  scripts.check ??= ['lint', 'typecheck', 'test']
    .filter((s) => s in scripts)
    .map((s) => `bun run ${s}`)
    .join(' && ');

  const sorted = (o: Record<string, string>) =>
    Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));

  const result: Json = {
    name: options.slug,
    version: '0.1.0',
    private: true,
    type: starterPkg.type ?? 'module',
    packageManager: options.packageManager,
    engines: { node: '>=22.12' },
    workspaces: ['vendor/*'],
    scripts,
    dependencies: sorted(dependencies),
    devDependencies: sorted(devDependencies),
  };
  // Next.js starters rely on the monorepo root's `prettier` key; give projects their own.
  if (!('prettier' in starterPkg)) result.prettier = '@webscale/core/prettier';
  return result;
}

/** Replaces the starter's placeholder display name (a single-quoted TS string) with the project's. */
export function replaceDisplayName(source: string, placeholder: string, name: string): string {
  const literal = `'${placeholder}'`;
  if (!source.includes(literal)) throw new Error(`Placeholder ${literal} not found`);
  const escaped = name.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  return source.replace(literal, `'${escaped}'`);
}

/**
 * Rewrites monorepo paths in docs copied into a project:
 * `core/…` → `vendor/webscale-core/…`, `modules/…` → `vendor/webscale-modules/…`,
 * `starters/<this-starter>/…` → `…`. Paths of other starters become local when the file also
 * exists in this project (`existsInProject`); otherwise they keep their full path, labelled
 * "in the Webscale starter repo".
 */
export function rewriteDocPaths(
  markdown: string,
  starterId: StarterId,
  existsInProject: (path: string) => boolean = () => false,
): string {
  const tick = '`';
  return markdown
    .replace(/`starters\/([a-z-]+)\/?([^`]*)`/g, (_whole, starter: string, rest: string) => {
      if (starter === starterId) return rest ? tick + rest + tick : 'this project';
      if (rest && existsInProject(rest)) return tick + rest + tick;
      // Keep the full repo path (a bare `src/…` would look local) and no parentheses
      // (the path often already sits inside some).
      return `${tick}starters/${starter}/${rest}${tick} in the Webscale starter repo`;
    })
    .replace(/`core\//g, '`vendor/webscale-core/')
    .replace(/`modules\//g, '`vendor/webscale-modules/');
}

export interface ProjectMeta {
  starter: StarterId;
  source: string;
  generatedAt: string;
}

/** Project CLAUDE.md = header + starter instructions + vendored foundation summary. */
export function composeClaudeMd(input: {
  displayName: string;
  manifest: StarterManifest;
  starterClaudeMd: string;
  modules: string[];
  meta: ProjectMeta;
}): string {
  const body = input.starterClaudeMd.replace(/^# .*\n+/, '');
  const moduleRows = input.modules.length
    ? `| \`vendor/webscale-modules/\` | \`@webscale/modules\`: ${input.modules.join(', ')} (README per module) |\n`
    : '';
  return `# ${input.displayName}

${input.manifest.label} project. Generated from the Webscale \`${input.meta.starter}\` starter (${input.meta.source}, ${input.meta.generatedAt.slice(0, 10)}). Independent: nothing here is shared with other customer projects.

${body.trimEnd()}

## Webscale foundation (vendored)

| Path | What |
|---|---|
| \`vendor/webscale-core/\` | \`@webscale/core\`: errors, API envelope, validation, env, SEO, utils, theme tokens, lint/format configs |
${moduleRows}
- Import as \`@webscale/core/*\` / \`@webscale/modules/*\`. Reuse these before writing new helpers.
- Vendored code may be changed for this project. Port generic fixes back to the Webscale starter repo.
- Validate external input with Zod; throw \`AppError\`; secrets only via env (+ \`.env.example\`); money as integer rupiah; no new dependency without a reason.
- More: \`docs/coding-standards.md\`, \`docs/deployment.md\`.
`;
}

/** Project README: starter README with the project's title and provenance. */
export function composeReadme(
  starterReadme: string,
  displayName: string,
  meta: ProjectMeta,
): string {
  const body = starterReadme.replace(/^# .*\n+/, '');
  return `# ${displayName}\n\n_Generated from the Webscale \`${meta.starter}\` starter (${meta.source})._\n\n${body}`;
}

/** Root .gitignore minus monorepo-only lines. */
export function projectGitignore(rootGitignore: string): string {
  return rootGitignore.replace(/\n# Local temp[^\n]*\n\.tmp\/\n?/, '\n');
}

/** Root .prettierignore with starter-specific paths made project-relative. */
export function projectPrettierignore(rootIgnore: string, starterId: StarterId): string {
  const lines = rootIgnore.split('\n').flatMap((line) => {
    const m = line.match(/^starters\/([a-z-]+)\/(.*)$/);
    if (!m) return [line];
    return m[1] === starterId ? [m[2]!] : [];
  });
  return `${lines.join('\n').trimEnd()}\nvendor\n`;
}
