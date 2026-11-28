#!/usr/bin/env node
/**
 * Verifies that file paths mentioned in AI instruction files and docs exist.
 * Wrong paths in CLAUDE.md / skills send Claude searching (wasted tokens) or mislead it.
 *
 * Checks inline `code` spans that look like paths, in: CLAUDE.md files, .claude/skills/**,
 * docs/*.md, README.md files. Fenced code blocks are ignored (they contain examples).
 * A path passes if it exists relative to the repo root, the file's starter, or any starter
 * (shared docs describe paths inside generated projects).
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const IGNORE_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  '.next',
  '.astro',
  '.tmp',
  'coverage',
  'generated',
]);
const starters = readdirSync(join(root, 'starters')).map((s) => join(root, 'starters', s));

/** Prefixes that legitimately don't exist in this repo. */
const SKIP_PREFIXES = [
  'vendor/',
  'node_modules/',
  'dist/',
  '.next/',
  'src/generated',
  'http',
  '~/',
  '/',
];
const PATH_LIKE = /^[\w@.\-[\]()/]+$/;
const HAS_EXTENSION = /\.(ts|tsx|mjs|js|json|md|astro|css|prisma|toml|svg|yml|yaml)$/;

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    if (IGNORE_DIRS.has(entry)) continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (entry.endsWith('.md')) out.push(full);
  }
  return out;
}

function isDocFile(file) {
  const rel = relative(root, file).split(sep).join('/');
  return (
    rel.endsWith('CLAUDE.md') ||
    rel.endsWith('README.md') ||
    rel.includes('.claude/skills/') ||
    rel.startsWith('docs/')
  );
}

function candidates(markdown) {
  const withoutFences = markdown.replace(/```[\s\S]*?```/g, '');
  const found = new Set();
  for (const [, raw] of withoutFences.matchAll(/`([^`\n]+)`/g)) {
    const value = raw.trim().replace(/#.*$/, '');
    if (!value.includes('/') || !PATH_LIKE.test(value)) continue;
    if (SKIP_PREFIXES.some((p) => value.startsWith(p))) continue;
    if (value.startsWith('@') && !value.startsWith('@/')) continue; // package import
    if (!HAS_EXTENSION.test(value) && !value.endsWith('/') && !value.startsWith('@/')) continue;
    found.add(value);
  }
  return found;
}

function bases(file) {
  const starter = starters.find((s) => file.startsWith(s + sep));
  // The doc's own folder too: package READMEs use package-relative paths.
  return [dirname(file), ...(starter ? [starter, root] : [root, ...starters])];
}

function exists(base, path) {
  if (path.startsWith('@/')) {
    const p = join(base, 'src', path.slice(2));
    return ['', '.ts', '.tsx', '/index.ts', '.astro'].some((ext) => existsSync(p + ext));
  }
  return existsSync(join(base, path));
}

const files = [...walk(root).filter(isDocFile)];
const problems = [];
let checked = 0;
for (const file of files) {
  for (const path of candidates(readFileSync(file, 'utf8'))) {
    checked++;
    if (!bases(file).some((b) => exists(b, path))) {
      problems.push(`${relative(root, file)}: \`${path}\` not found`);
    }
  }
}

if (problems.length) {
  console.error(`Docs reference missing paths (${problems.length}):\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.info(`docs:check ok (${checked} path references in ${files.length} files)`);
