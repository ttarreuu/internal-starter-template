#!/usr/bin/env bun
/**
 * create-webscale: generate an independent customer project from a Webscale starter.
 *
 *   bun run new                                   # interactive menu, from the starter repo root
 *   bun generator/src/index.ts acme-store --type ecommerce --name "Acme Store" --yes
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as p from '@clack/prompts';
import { assertOutsideRepo, assertTargetUsable, generate } from './generate';
import {
  resolveStarterId,
  toDisplayName,
  toSlug,
  validateSlug,
  type StarterId,
  type StarterManifest,
} from './transform';
import { runWizard, WIZARD_TYPES } from './wizard';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

const HELP = `create-webscale [directory] [options]

Without --yes (in a terminal), asks for anything not given as an option.

Options
  -t, --type <type>   marketing | webapp | ecommerce
  -n, --name <name>   Display name (customer / app name)
  -y, --yes           No prompts (requires directory and --type)
      --no-install    Skip "bun install"
      --no-git        Skip "git init" and the initial commit
  -h, --help          Show this help
`;

const WINDOWS_PATH_HINT = `    If the error above is ENAMETOOLONG, the path is too long for Windows (260 characters).
    Generate into a short path (e.g. C:\\projects\\<name>) or enable long paths; see generator/README.md.`;

interface Args {
  dir?: string;
  type?: string;
  name?: string;
  yes: boolean;
  install: boolean;
  git: boolean;
}

interface Answers {
  starterId: StarterId;
  slug: string;
  targetDir: string;
  displayName: string;
}

function parseArgs(argv: string[]): Args {
  const args: Args = { yes: false, install: true, git: true };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    const value = () => {
      const v = argv[++i];
      if (!v) throw new Error(`Missing value for ${arg}`);
      return v;
    };
    if (arg === '-h' || arg === '--help') {
      console.info(HELP);
      process.exit(0);
    } else if (arg === '-t' || arg === '--type') args.type = value();
    else if (arg === '-n' || arg === '--name') args.name = value();
    else if (arg === '-y' || arg === '--yes') args.yes = true;
    else if (arg === '--no-install') args.install = false;
    else if (arg === '--no-git') args.git = false;
    else if (arg.startsWith('-')) throw new Error(`Unknown option: ${arg}\n\n${HELP}`);
    else args.dir = arg;
  }
  return args;
}

function manifest(id: StarterId): StarterManifest {
  return JSON.parse(readFileSync(join(repoRoot, 'starters', id, 'webscale.starter.json'), 'utf8'));
}

function sourceVersion(): string {
  const run = (cmd: string[]) =>
    spawnSync('git', cmd, { cwd: repoRoot, encoding: 'utf8' }).stdout?.trim() ?? '';
  const sha = run(['rev-parse', '--short', 'HEAD']);
  if (!sha) return 'unversioned';
  return run(['status', '--porcelain']) ? `${sha}-dirty` : sha;
}

function run(cmd: 'bun' | 'git', cmdArgs: string[], cwd: string): boolean {
  // Windows: bun is often a .cmd shim, which needs a shell. git.exe doesn't, and a shell
  // would split arguments that contain spaces (e.g. the commit message).
  const shell = process.platform === 'win32' && cmd === 'bun';
  const result = spawnSync(cmd, cmdArgs, { cwd, stdio: 'inherit', shell });
  return result.status === 0;
}

function resolveType(type: string | undefined): StarterId | undefined {
  if (!type) return undefined;
  const id = resolveStarterId(type);
  if (!id) throw new Error(`Unknown type "${type}". Use marketing, webapp or ecommerce.`);
  return id;
}

/** Non-interactive: everything comes from the arguments (unchanged behaviour). */
function fromArgs(args: Args): Answers {
  const starterId = resolveType(args.type);
  if (!starterId) throw new Error('--type is required in non-interactive mode');
  const slug = args.dir ? toSlug(args.dir.split(/[\\/]/).pop() ?? '') : '';
  const invalid = validateSlug(slug);
  if (invalid) throw new Error(`Invalid project directory name: ${invalid}`);
  return {
    starterId,
    slug,
    targetDir: resolve(process.cwd(), args.dir ?? slug),
    displayName: args.name ?? toDisplayName(slug),
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!existsSync(join(repoRoot, 'starters'))) {
    throw new Error(`Starter templates not found next to the generator (${repoRoot}).`);
  }

  const interactive = !args.yes && Boolean(process.stdin.isTTY);
  let answers: Answers;
  if (interactive) {
    const result = await runWizard(
      { starterId: resolveType(args.type), displayName: args.name, dir: args.dir },
      {
        repoRoot,
        cwd: process.cwd(),
        hints: Object.fromEntries(WIZARD_TYPES.map((t) => [t.id, manifest(t.id).summary])),
      },
    );
    if (!result) return; // cancelled: nothing written
    answers = result;
  } else {
    answers = fromArgs(args);
  }
  // Re-checked right before writing (the folder may have appeared since the prompt).
  assertOutsideRepo(repoRoot, answers.targetDir);
  assertTargetUsable(answers.targetDir);

  console.info(`\nCreating ${answers.displayName} (${answers.starterId}) in ${answers.targetDir}`);
  const { modules, manifest: m } = generate({
    repoRoot,
    targetDir: answers.targetDir,
    starterId: answers.starterId,
    slug: answers.slug,
    displayName: answers.displayName,
    source: sourceVersion(),
  });
  console.info(
    `  ✓ starter copied, foundation vendored (core${modules.length ? ` + ${modules.join(', ')}` : ''})`,
  );

  // A failed step doesn't stop the rest (the files are already generated), but it makes
  // the run exit non-zero so scripts and CI don't mistake it for success.
  const failures: string[] = [];
  let installed = !args.install;
  if (args.install) {
    console.info('  … bun install');
    installed = run('bun', ['install'], answers.targetDir);
    if (!installed) {
      failures.push('bun install');
      console.warn('  ! bun install failed. Run it manually.');
      if (process.platform === 'win32') console.warn(WINDOWS_PATH_HINT);
    }
  }
  if (args.git) {
    const ok =
      run('git', ['init', '-q', '-b', 'main'], answers.targetDir) &&
      run('git', ['add', '-A'], answers.targetDir) &&
      run(
        'git',
        ['commit', '-q', '-m', `chore: initial commit from create-webscale (${answers.starterId})`],
        answers.targetDir,
      );
    console.info(
      ok
        ? '  ✓ git repository initialized'
        : '  ! git setup incomplete (see the git error above; often missing `git config user.name/email`)',
    );
    if (!ok) failures.push('git setup');
  }

  const nextSteps = [
    `cd ${answers.targetDir}`,
    ...(installed ? [] : ['bun install']),
    ...m.nextSteps,
  ];
  const closing =
    'Open the folder in Claude Code; CLAUDE.md and .claude/skills are already set up.';
  const problem = failures.length ? `${failures.join(' and ')} failed (see above)` : '';

  if (interactive) {
    const label = WIZARD_TYPES.find((t) => t.id === answers.starterId)?.label;
    p.note(
      [
        `Customer:  ${answers.displayName}`,
        `Starter:   ${label} (${answers.starterId})`,
        `Path:      ${answers.targetDir}`,
        '',
        'Next steps:',
        ...nextSteps.map((s) => `  ${s}`),
      ].join('\n'),
      problem ? 'Project generated with problems' : 'Project generated',
    );
    if (problem) p.log.warn(problem);
    p.outro(closing);
  } else {
    console.info(
      problem ? `\nProject generated, but ${problem}. Next steps:\n` : `\nDone. Next steps:\n`,
    );
    for (const step of nextSteps) console.info(`  ${step}`);
    console.info(`\n${closing}\n`);
  }
  if (failures.length) process.exitCode = 1;
}

main().catch((error: unknown) => {
  console.error(`\n✗ ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});
