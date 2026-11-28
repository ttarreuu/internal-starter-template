import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { createEnv, EnvError } from '.';

const schema = z.object({
  DATABASE_URL: z.url(),
  SECRET_KEY: z.string().min(10),
  PORT: z.coerce.number().default(3000),
});

describe('createEnv', () => {
  it('parses and coerces values', () => {
    const env = createEnv(schema, {
      DATABASE_URL: 'postgres://localhost/db',
      SECRET_KEY: '0123456789',
    });
    expect(env.PORT).toBe(3000);
  });

  it('lists invalid keys without leaking values', () => {
    try {
      createEnv(schema, { DATABASE_URL: 'not-a-url', SECRET_KEY: 'short-secret' });
      expect.unreachable();
    } catch (e) {
      expect(e).toBeInstanceOf(EnvError);
      const error = e as EnvError;
      expect(error.invalidKeys).toEqual(['DATABASE_URL']);
      expect(error.message).not.toContain('not-a-url');
    }
  });
});
