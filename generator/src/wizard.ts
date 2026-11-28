/**
 * Interactive input for `bun run new` (keyboard menus via @clack/prompts).
 * Only collects and validates answers; generation stays in generate.ts.
 */
import { existsSync, statSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import type { Readable, Writable } from 'node:stream';
import * as p from '@clack/prompts';
import { assertOutsideRepo, assertTargetUsable } from './generate';
import { toSlug, validateSlug, type StarterId } from './transform';

/** Menu order, labels, and the example name shown (dimmed) in the name prompt. */
export const WIZARD_TYPES: { id: StarterId; label: string; example: string }[] = [
  { id: 'marketing-website', label: 'Marketing Website', example: 'webscale-agency' },
  { id: 'ecommerce', label: 'E-commerce', example: 'webscale-store' },
  { id: 'web-application', label: 'Web Application', example: 'webscale-app' },
];

export const DEFAULT_DESTINATION = '../';

export interface WizardAnswers {
  starterId: StarterId;
  displayName: string;
  slug: string;
  /** Destination as typed (relative to cwd or absolute). */
  destination: string;
  targetDir: string;
}

/** Values already given on the command line; their questions are skipped. */
export interface WizardPrefill {
  starterId?: StarterId;
  displayName?: string;
  /** The positional directory argument, e.g. ../acme-store. */
  dir?: string;
}

export interface WizardOptions {
  repoRoot: string;
  cwd: string;
  /** Starter summaries shown as hints in the type menu. */
  hints?: Partial<Record<StarterId, string>>;
  input?: Readable;
  output?: Writable;
}

export function validateDisplayName(value: string | undefined): string | undefined {
  const name = (value ?? '').trim();
  if (!name) return 'Customer / project name is required';
  if (name.length > 80) return 'Use at most 80 characters';
  if (!toSlug(name)) return 'Use at least one letter or number';
  return undefined;
}

export function validateFolderName(value: string | undefined): string | undefined {
  const slug = (value ?? '').trim();
  return validateSlug(slug) ?? undefined;
}

/** Checks the full project path: outside the starter repo, not an existing non-empty folder or a file. */
export function validateDestination(
  destination: string | undefined,
  slug: string,
  { repoRoot, cwd }: Pick<WizardOptions, 'repoRoot' | 'cwd'>,
): string | undefined {
  const dest = (destination ?? '').trim();
  if (!dest) return 'Destination directory is required';
  const destDir = resolve(cwd, dest);
  if (existsSync(destDir) && !statSync(destDir).isDirectory()) {
    return `Not a directory: ${destDir}`;
  }
  const targetDir = resolve(destDir, slug);
  if (existsSync(targetDir) && !statSync(targetDir).isDirectory()) {
    return `A file with this name already exists: ${targetDir}`;
  }
  try {
    assertOutsideRepo(repoRoot, targetDir);
    assertTargetUsable(targetDir);
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
  return undefined;
}

/** Summary shown before confirmation. */
export function formatSummary(answers: WizardAnswers): string {
  const label = WIZARD_TYPES.find((t) => t.id === answers.starterId)?.label ?? answers.starterId;
  return [
    `  Website type    ${label}`,
    `  Name            ${answers.displayName}`,
    `  Folder          ${answers.slug}`,
    `  Full path       ${answers.targetDir}`,
  ].join('\n');
}

/**
 * Plain prompts: no guide line down the left and no boxes.
 * Applied globally because @clack/prompts reads it from shared settings.
 */
export function usePlainStyle(): void {
  p.updateSettings({ withGuide: false });
}

/** Runs the interactive flow. Returns null when the user cancels; nothing is written in that case. */
export async function runWizard(
  prefill: WizardPrefill,
  options: WizardOptions,
): Promise<WizardAnswers | null> {
  const io = { input: options.input, output: options.output };
  const cancelled = () => {
    p.cancel('Cancelled. No files were created.', io);
    return null;
  };

  usePlainStyle();
  const out = options.output ?? process.stdout;
  out.write('\ncreate-webscale\n\n');

  let starterId = prefill.starterId;
  if (!starterId) {
    const choice = await p.select<StarterId>({
      ...io,
      message: 'Select website type',
      options: WIZARD_TYPES.map((t) => ({
        value: t.id,
        label: t.label,
        hint: options.hints?.[t.id],
      })),
    });
    if (p.isCancel(choice)) return cancelled();
    starterId = choice;
  }

  let displayName = prefill.displayName?.trim();
  if (!displayName || validateDisplayName(displayName)) {
    const answer = await p.text({
      ...io,
      message: 'Customer / Project Name',
      placeholder: WIZARD_TYPES.find((t) => t.id === starterId)?.example,
      initialValue: displayName,
      validate: validateDisplayName,
    });
    if (p.isCancel(answer)) return cancelled();
    displayName = answer.trim();
  }

  // A positional dir (e.g. ../acme-store) answers both folder and destination.
  let slug = prefill.dir ? basename(resolve(options.cwd, prefill.dir)) : undefined;
  let destination = prefill.dir ? dirname(prefill.dir) || '.' : undefined;
  if (!slug || validateFolderName(slug)) {
    const answer = await p.text({
      ...io,
      message: 'Project Folder Name',
      initialValue: slug ? toSlug(slug) : toSlug(displayName),
      validate: validateFolderName,
    });
    if (p.isCancel(answer)) return cancelled();
    slug = answer.trim();
  }

  if (!destination || validateDestination(destination, slug, options)) {
    const answer = await p.text({
      ...io,
      message: 'Destination Directory',
      initialValue: destination ?? DEFAULT_DESTINATION,
      validate: (value) => validateDestination(value, slug, options),
    });
    if (p.isCancel(answer)) return cancelled();
    destination = answer.trim();
  }

  const answers: WizardAnswers = {
    starterId,
    displayName,
    slug,
    destination,
    targetDir: resolve(options.cwd, destination, slug),
  };

  out.write(`\nSummary\n${formatSummary(answers)}\n\n`);
  const ok = await p.confirm({
    ...io,
    message: 'Do you want to generate this project?',
    active: 'Yes',
    inactive: 'No',
    initialValue: true,
  });
  if (p.isCancel(ok) || !ok) return cancelled();
  return answers;
}
