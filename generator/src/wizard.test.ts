import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { PassThrough, Writable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  formatSummary,
  runWizard,
  validateDestination,
  validateDisplayName,
  validateFolderName,
  type WizardPrefill,
} from './wizard';

const repoRoot = resolve(fileURLToPath(import.meta.url), '..', '..', '..');

const KEY = {
  down: '\x1b[B',
  enter: '\r',
  backspace: '\x7f',
  ctrlC: '\x03',
  left: '\x1b[D',
  right: '\x1b[C',
};

let base: string;
let cwd: string;

beforeEach(() => {
  // cwd = <tmp>/work, so the default destination "../" is <tmp>.
  base = mkdtempSync(join(tmpdir(), 'wizard-'));
  cwd = join(base, 'work');
  mkdirSync(cwd);
});
afterEach(() => rmSync(base, { recursive: true, force: true }));

/** Runs the wizard and feeds it keystrokes, one chunk at a time. */
async function drive(keys: string[], prefill: WizardPrefill = {}) {
  const input = new PassThrough();
  let screen = '';
  const output = new Writable({
    write(chunk, _enc, done) {
      screen += chunk.toString();
      done();
    },
  });
  Object.assign(output, { columns: 120, rows: 40 });
  const result = runWizard(prefill, { repoRoot, cwd, input, output });
  for (const key of keys) {
    await new Promise((r) => setTimeout(r, 15));
    input.write(key);
  }
  const answers = await result;
  return { answers, screen };
}

const erase = (n: number) => Array<string>(n).fill(KEY.backspace).join('');

describe('validators', () => {
  it('validates the customer name', () => {
    expect(validateDisplayName('')).toMatch(/required/);
    expect(validateDisplayName('   ')).toMatch(/required/);
    expect(validateDisplayName('!!!')).toMatch(/letter or number/);
    expect(validateDisplayName('x'.repeat(81))).toMatch(/80/);
    expect(validateDisplayName('ABC Digital Agency')).toBeUndefined();
  });

  it('validates the folder name', () => {
    expect(validateFolderName('')).toBeDefined();
    expect(validateFolderName('ABC Agency')).toBeDefined();
    expect(validateFolderName('abc--agency')).toBeDefined();
    expect(validateFolderName('abc-digital-agency')).toBeUndefined();
  });

  it('validates the destination', () => {
    const opts = { repoRoot, cwd };
    expect(validateDestination('', 'abc', opts)).toMatch(/required/);
    expect(validateDestination('../', 'abc', opts)).toBeUndefined();
    // inside the starter repo
    expect(validateDestination(repoRoot, 'abc', opts)).toMatch(/inside the starter repo/);
    // existing non-empty folder is never overwritten
    mkdirSync(join(base, 'taken'));
    writeFileSync(join(base, 'taken', 'index.html'), 'x');
    expect(validateDestination('../', 'taken', opts)).toMatch(/not empty/);
    // existing empty folder is fine
    mkdirSync(join(base, 'empty'));
    expect(validateDestination('../', 'empty', opts)).toBeUndefined();
    // destination or target is a file
    writeFileSync(join(base, 'file.txt'), 'x');
    expect(validateDestination('../file.txt', 'abc', opts)).toMatch(/Not a directory/);
    expect(validateDestination('../', 'file.txt', opts)).toMatch(/already exists/);
  });

  it('formats the summary with the full path', () => {
    const summary = formatSummary({
      starterId: 'ecommerce',
      displayName: 'Toko Batik',
      slug: 'toko-batik',
      destination: '../',
      targetDir: '/x/toko-batik',
    });
    expect(summary).toContain('E-commerce');
    expect(summary).toContain('/x/toko-batik');
  });
});

describe('runWizard', () => {
  it('walks through all steps with defaults', async () => {
    const { answers, screen } = await drive([
      KEY.down, // Marketing Website → E-commerce
      KEY.enter,
      'ABC Digital Agency',
      KEY.enter,
      KEY.enter, // folder: default abc-digital-agency
      KEY.enter, // destination: default ../
      KEY.enter, // confirm: Yes
    ]);
    expect(answers).toEqual({
      starterId: 'ecommerce',
      displayName: 'ABC Digital Agency',
      slug: 'abc-digital-agency',
      destination: '../',
      targetDir: join(base, 'abc-digital-agency'),
    });
    expect(screen).toContain('Do you want to generate this project?');
    expect(screen).toContain(join(base, 'abc-digital-agency'));
    // Plain style: no guide line or boxes, type-specific example name.
    expect(screen).not.toMatch(/[│┌└┐┘─]/);
    expect(screen).toContain('webscale-store');
  });

  it('offers the three types in order', async () => {
    const { answers: web } = await drive([
      KEY.down,
      KEY.down,
      KEY.enter,
      'Klinik',
      KEY.enter,
      KEY.enter,
      KEY.enter,
      KEY.enter,
    ]);
    expect(web?.starterId).toBe('web-application');
    const { answers: marketing } = await drive([
      KEY.enter,
      'Kopi',
      KEY.enter,
      KEY.enter,
      KEY.enter,
      KEY.enter,
    ]);
    expect(marketing?.starterId).toBe('marketing-website');
  });

  it('rejects invalid input and accepts the corrected value', async () => {
    mkdirSync(join(base, 'taken'));
    writeFileSync(join(base, 'taken', 'a.txt'), 'x');
    const { answers, screen } = await drive([
      KEY.enter, // marketing
      KEY.enter, // empty name → rejected
      'Taken',
      KEY.enter,
      erase(5), // clear default "taken"
      'Bad Name',
      KEY.enter, // rejected
      erase(8),
      'taken',
      KEY.enter, // valid slug
      KEY.enter, // ../taken is not empty → rejected
      erase(3),
      '.',
      KEY.enter, // current folder → <tmp>/work/taken
      KEY.enter, // confirm
    ]);
    expect(screen).toContain('Customer / project name is required');
    expect(screen).toContain('Use lowercase letters');
    expect(screen).toContain('not empty');
    expect(answers?.slug).toBe('taken');
    expect(answers?.targetDir).toBe(join(base, 'work', 'taken'));
  });

  it('returns null and creates nothing when the user answers No', async () => {
    const { answers, screen } = await drive([
      KEY.enter,
      'Nope Co',
      KEY.enter,
      KEY.enter,
      KEY.enter,
      KEY.right, // Yes → No
      KEY.enter,
    ]);
    expect(answers).toBeNull();
    expect(screen).toContain('No files were created');
    expect(existsSync(join(base, 'nope-co'))).toBe(false);
  });

  it('returns null on Ctrl+C', async () => {
    const { answers } = await drive([KEY.enter, 'Half', KEY.ctrlC]);
    expect(answers).toBeNull();
    expect(existsSync(join(base, 'half'))).toBe(false);
  });

  it('skips questions answered by arguments', async () => {
    const { answers, screen } = await drive([KEY.enter], {
      starterId: 'ecommerce',
      displayName: 'Toko Batik',
      dir: '../toko-batik',
    });
    expect(screen).not.toContain('Select website type');
    expect(answers).toMatchObject({
      starterId: 'ecommerce',
      displayName: 'Toko Batik',
      slug: 'toko-batik',
      targetDir: join(base, 'toko-batik'),
    });
  });
});
