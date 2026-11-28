import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { AppError } from '../errors';
import {
  formDataToObject,
  normalizeIndonesianPhone,
  parseInput,
  parseJsonBody,
  safeParseInput,
  schemas,
} from '.';

const contact = z.object({ name: schemas.nonEmpty, email: schemas.email });

describe('parseInput', () => {
  it('returns typed data on success', () => {
    expect(parseInput(contact, { name: 'Budi', email: ' BUDI@Mail.com ' })).toEqual({
      name: 'Budi',
      email: 'budi@mail.com',
    });
  });

  it('throws VALIDATION_ERROR with field details', () => {
    try {
      parseInput(contact, { name: '', email: 'nope' });
      expect.unreachable();
    } catch (e) {
      expect(e).toBeInstanceOf(AppError);
      const error = e as AppError;
      expect(error.code).toBe('VALIDATION_ERROR');
      expect(Object.keys(error.details ?? {})).toEqual(['name', 'email']);
    }
  });
});

describe('safeParseInput', () => {
  it('returns field errors without throwing', () => {
    const result = safeParseInput(contact, { name: 'A' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.email).toBeDefined();
  });
});

describe('formDataToObject', () => {
  it('handles repeated keys and empty strings', () => {
    const fd = new FormData();
    fd.append('tag', 'a');
    fd.append('tag', 'b');
    fd.append('note', '');
    expect(formDataToObject(fd)).toEqual({ tag: ['a', 'b'], note: undefined });
  });
});

describe('parseJsonBody', () => {
  it('rejects malformed JSON with BAD_REQUEST', async () => {
    const req = new Request('http://x', { method: 'POST', body: '{oops' });
    await expect(parseJsonBody(req, contact)).rejects.toMatchObject({ code: 'BAD_REQUEST' });
  });
});

describe('Indonesian phone', () => {
  it.each([
    ['0812-3456-7890', '+6281234567890'],
    ['62812 3456 7890', '+6281234567890'],
    ['+6281234567890', '+6281234567890'],
  ])('normalizes %s', (input, expected) => {
    expect(normalizeIndonesianPhone(input)).toBe(expected);
    expect(schemas.phoneId.parse(input)).toBe(expected);
  });

  it('rejects non-mobile numbers', () => {
    expect(schemas.phoneId.safeParse('021-555-1234').success).toBe(false);
  });
});

describe('pagination schema', () => {
  it('coerces query strings and applies defaults and limits', () => {
    expect(schemas.pagination.parse({})).toEqual({ page: 1, pageSize: 20 });
    expect(schemas.pagination.parse({ page: '3', pageSize: '50' })).toEqual({
      page: 3,
      pageSize: 50,
    });
    expect(schemas.pagination.safeParse({ pageSize: '500' }).success).toBe(false);
  });
});
