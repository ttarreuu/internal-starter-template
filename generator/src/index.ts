#!/usr/bin/env bun
/**
 * create-webscale: generate an independent customer project from a Webscale starter.
 *
 *   bun run new                                   # interactive, from the starter repo root
 *   bun generator/src/index.ts acme-store --type ecommerce --name "Acme Store" --yes
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { assertOutsideRepo, assertTargetUsable, generate } from './generate';
import {
  resolveStarterId,
  STARTER_IDS,
  toDisplayName,
  toSlug,
  validateSlug,
  type StarterId,
  type StarterManifest,
} from './transform';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

const HELP = `create-webscale [directory] [options]

Options
  -t, --type <type>   marketing | webapp | ecommerce
  -n, --name <name>   Display name (customer / app name)
  -y, --yes           Accept defaults, no prompts (requires directory and --type)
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

async function collect(args: Args) {
  const interactive = !args.yes && process.stdin.isTTY;
  const rl = interactive ? createInterface({ input: process.stdin, output: process.stdout }) : null;
  const ask = async (question: string, fallback = '') => {
    if (!rl) return fallback;
    const answer = (
      await rl.question(fallback ? `${question} (${fallback}): ` : `${question}: `)
    ).trim();
    return answer || fallback;
  };

  try {
    let starterId = args.type ? resolveStarterId(args.type) : null;
    if (args.type && !starterId)
      throw new Error(`Unknown type "${args.type}". Use marketing, webapp or ecommerce.`);
    while (!starterId) {
      if (!rl) throw new Error('--type is required in non-interactive mode');
      console.info('\nProject type:');
      STARTER_IDS.forEach((id, i) =>
        console.info(`  ${i + 1}. ${manifest(id).label}: ${manifest(id).summary}`),
      );
      const choice = await ask('Choose 1-3');
      starterId = STARTER_IDS[Number(choice) - 1] ?? resolveStarterId(choice);
    }

    let slug = args.dir ? toSlug(args.dir.split(/[\\/]/).pop() ?? '') : '';
    let dirArg = args.dir;
    while (validateSlug(slug)) {
      if (!rl) throw new Error(`Invalid project directory name: ${validateSlug(slug)}`);
      const answer = await ask(
        'Project directory (kebab-case, e.g. kopi-nusantara, or a path like ../kopi-nusantara)',
      );
      slug = toSlug(answer);
      if (validateSlug(slug)) console.info(`  ${validateSlug(slug)}`);
      dirArg = slug;
    }
    const targetDir = resolve(process.cwd(), dirArg ?? slug);

    const displayName =
      args.name ?? (await ask('Display name (customer / app name)', toDisplayName(slug)));
    const install =
      args.install && (rl ? !/^n/i.test(await ask('Install dependencies now? [Y/n]', 'Y')) : true);
    const git =
      args.git && (rl ? !/^n/i.test(await ask('Initialize git repository? [Y/n]', 'Y')) : true);
    return { starterId, slug, targetDir, displayName, install, git };
  } finally {
    rl?.close();
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!existsSync(join(repoRoot, 'starters'))) {
    throw new Error(`Starter templates not found next to the generator (${repoRoot}).`);
  }
  const answers = await collect(args);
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
  let installed = !answers.install;
  if (answers.install) {
    console.info('  … bun install');
    installed = run('bun', ['install'], answers.targetDir);
    if (!installed) {
      failures.push('bun install');
      console.warn('  ! bun install failed. Run it manually.');
      if (process.platform === 'win32') console.warn(WINDOWS_PATH_HINT);
    }
  }
  if (answers.git) {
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

  console.info(
    failures.length
      ? `\nProject generated, but ${failures.join(' and ')} failed (see above). Next steps:\n\n  cd ${answers.targetDir}`
      : `\nDone. Next steps:\n\n  cd ${answers.targetDir}`,
  );
  if (!installed) console.info('  bun install');
  for (const step of m.nextSteps) console.info(`  ${step}`);
  console.info(
    '\nOpen the folder in Claude Code; CLAUDE.md and .claude/skills are already set up.\n',
  );
  if (failures.length) process.exitCode = 1;
}

main().catch((error: unknown) => {
  console.error(`\n✗ ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});
