/** File-system side of project generation. Pure logic lives in ./transform.ts. */
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { basename, isAbsolute, join, relative, sep } from 'node:path';
import {
  composeClaudeMd,
  composeReadme,
  detectModules,
  projectGitignore,
  projectPackageJson,
  projectPrettierignore,
  replaceDisplayName,
  rewriteDocPaths,
  vendorCorePackageJson,
  vendorModulesPackageJson,
  type ProjectMeta,
  type StarterId,
  type StarterManifest,
} from './transform';

export interface GenerateOptions {
  repoRoot: string;
  targetDir: string;
  starterId: StarterId;
  slug: string;
  displayName: string;
  /** Source version label, e.g. git short SHA. */
  source: string;
  now?: Date;
}

export interface GenerateResult {
  modules: string[];
  manifest: StarterManifest;
}

/** Never copied into a project. */
const SKIP_NAMES = new Set([
  'node_modules',
  '.next',
  '.astro',
  'dist',
  'coverage',
  '.turbo',
  '.vercel',
  '.env',
  '.env.local',
  'next-env.d.ts',
  'webscale.starter.json',
]);

/** Shared skills copied from the monorepo root into every project. */
const SHARED_SKILLS = ['review', 'run-tests', 'deploy-prep'];
/** Docs copied into every project. */
const PROJECT_DOCS = ['coding-standards.md', 'deployment.md'];

const readJson = (path: string) =>
  JSON.parse(readFileSync(path, 'utf8')) as Record<string, unknown>;
const writeJson = (path: string, data: unknown) =>
  writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`);

function copyFiltered(from: string, to: string, { skipTests = false } = {}) {
  cpSync(from, to, {
    recursive: true,
    filter: (src) => {
      const name = basename(src);
      if (SKIP_NAMES.has(name) || name.endsWith('.tsbuildinfo')) return false;
      if (src.split(sep).join('/').includes('/src/generated')) return false;
      if (skipTests && /\.test\.tsx?$/.test(name)) return false;
      return true;
    },
  });
}

function listSourceFiles(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    if (SKIP_NAMES.has(entry) || entry === 'generated') continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) listSourceFiles(full, out);
    else if (/\.(ts|tsx|astro|mjs)$/.test(entry)) out.push(full);
  }
  return out;
}

export function assertTargetUsable(targetDir: string) {
  if (existsSync(targetDir) && readdirSync(targetDir).length > 0) {
    throw new Error(`Target directory is not empty: ${targetDir}`);
  }
}

/** Projects inside the starter repo would be picked up by its workspace and break both. */
export function assertOutsideRepo(repoRoot: string, targetDir: string) {
  const rel = relative(repoRoot, targetDir);
  if (rel === '' || (!rel.startsWith('..') && !isAbsolute(rel))) {
    throw new Error(
      `Target is inside the starter repo (${targetDir}). Create projects elsewhere, e.g. ../${basename(targetDir)}`,
    );
  }
}

export function generate(options: GenerateOptions): GenerateResult {
  const { repoRoot, targetDir, starterId } = options;
  const starterDir = join(repoRoot, 'starters', starterId);
  if (!existsSync(starterDir)) throw new Error(`Unknown starter: ${starterId}`);
  assertOutsideRepo(repoRoot, targetDir);
  assertTargetUsable(targetDir);

  const manifest = readJson(
    join(starterDir, 'webscale.starter.json'),
  ) as unknown as StarterManifest;
  const meta: ProjectMeta = {
    starter: starterId,
    source: options.source,
    generatedAt: (options.now ?? new Date()).toISOString(),
  };
  const rootPkg = readJson(join(repoRoot, 'package.json'));
  const rootDevDeps = (rootPkg.devDependencies ?? {}) as Record<string, string>;

  // 1. Starter files
  mkdirSync(targetDir, { recursive: true });
  copyFiltered(starterDir, targetDir);

  // 2. Vendored foundation: core always, only the modules the starter imports
  const modules = detectModules(
    listSourceFiles(join(targetDir, 'src')).map((f) => readFileSync(f, 'utf8')),
  );
  const vendorCore = join(targetDir, 'vendor', 'webscale-core');
  copyFiltered(join(repoRoot, 'core', 'src'), join(vendorCore, 'src'), { skipTests: true });
  copyFiltered(join(repoRoot, 'core', 'configs'), join(vendorCore, 'configs'));
  cpSync(join(repoRoot, 'core', 'theme.css'), join(vendorCore, 'theme.css'));
  writeJson(
    join(vendorCore, 'package.json'),
    vendorCorePackageJson(readJson(join(repoRoot, 'core', 'package.json'))),
  );

  // Starter files are already copied, so docs can link to paths that exist in this project.
  const inProject = (path: string) => existsSync(join(targetDir, path));
  if (modules.length) {
    const vendorModules = join(targetDir, 'vendor', 'webscale-modules');
    for (const name of modules) {
      const from = join(repoRoot, 'modules', name);
      if (!existsSync(from)) throw new Error(`Starter imports unknown module: ${name}`);
      copyFiltered(from, join(vendorModules, name), { skipTests: true });
      const readme = join(vendorModules, name, 'README.md');
      if (existsSync(readme)) {
        writeFileSync(readme, rewriteDocPaths(readFileSync(readme, 'utf8'), starterId, inProject));
      }
    }
    writeJson(
      join(vendorModules, 'package.json'),
      vendorModulesPackageJson(readJson(join(repoRoot, 'modules', 'package.json')), modules),
    );
  }

  // 3. package.json
  writeJson(
    join(targetDir, 'package.json'),
    projectPackageJson(readJson(join(starterDir, 'package.json')), {
      slug: options.slug,
      usesModules: modules.length > 0,
      packageManager: String(rootPkg.packageManager ?? 'bun@1'),
      prettierVersion: rootDevDeps.prettier ?? '^3',
    }),
  );

  // 4. Display name
  const nameFile = join(targetDir, manifest.displayName.file);
  writeFileSync(
    nameFile,
    replaceDisplayName(
      readFileSync(nameFile, 'utf8'),
      manifest.displayName.placeholder,
      options.displayName,
    ),
  );

  // 5. Claude Code: project CLAUDE.md + shared skills (starter skills came with the starter copy)
  writeFileSync(
    join(targetDir, 'CLAUDE.md'),
    composeClaudeMd({
      displayName: options.displayName,
      manifest,
      starterClaudeMd: readFileSync(join(starterDir, 'CLAUDE.md'), 'utf8'),
      modules,
      meta,
    }),
  );
  for (const skill of SHARED_SKILLS) {
    cpSync(
      join(repoRoot, '.claude', 'skills', skill),
      join(targetDir, '.claude', 'skills', skill),
      {
        recursive: true,
      },
    );
  }

  // 6. Docs, README, repo dotfiles
  mkdirSync(join(targetDir, 'docs'), { recursive: true });
  for (const doc of PROJECT_DOCS) {
    const content = readFileSync(join(repoRoot, 'docs', doc), 'utf8');
    writeFileSync(join(targetDir, 'docs', doc), rewriteDocPaths(content, starterId, inProject));
  }
  writeFileSync(
    join(targetDir, 'README.md'),
    composeReadme(readFileSync(join(starterDir, 'README.md'), 'utf8'), options.displayName, meta),
  );
  writeFileSync(
    join(targetDir, '.gitignore'),
    projectGitignore(readFileSync(join(repoRoot, '.gitignore'), 'utf8')),
  );
  writeFileSync(
    join(targetDir, '.prettierignore'),
    projectPrettierignore(readFileSync(join(repoRoot, '.prettierignore'), 'utf8'), starterId),
  );
  for (const dotfile of ['.gitattributes', '.editorconfig']) {
    cpSync(join(repoRoot, dotfile), join(targetDir, dotfile));
  }

  // 7. Provenance (for porting later foundation fixes: diff vendor/ against this source version)
  writeJson(join(targetDir, 'webscale.json'), { ...meta, modules });

  return { modules, manifest };
}

/** Paths in the project that still point into the monorepo (should be none). */
export function findMonorepoLeaks(targetDir: string): string[] {
  const leaks: string[] = [];
  for (const file of listSourceFiles(targetDir).concat(join(targetDir, 'package.json'))) {
    const text = readFileSync(file, 'utf8');
    // workspace:* is fine here: it points at the project's own vendor/* packages.
    if (/\.\.\/\.\.\/(core|modules)\b|internal-starter-template/.test(text)) {
      leaks.push(relative(targetDir, file));
    }
  }
  return leaks;
}
