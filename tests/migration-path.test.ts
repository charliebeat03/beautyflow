import { existsSync } from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { MIGRATIONS_DIR } from '../backend/src/db/migrate';

describe('migration directory', () => {
  it('resolves the repository migrations folder from the backend source', () => {
    expect(existsSync(MIGRATIONS_DIR)).toBe(true);
    expect(existsSync(path.join(MIGRATIONS_DIR, '001-init.sql'))).toBe(true);
    expect(existsSync(path.join(MIGRATIONS_DIR, '019-reservation-reference-image.sql'))).toBe(true);
  });
});
