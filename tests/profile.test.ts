import { describe, it, expect } from 'vitest';
import { toSlug } from '../backend/src/lib/slug';

describe('slug util', () => {
  it('generates simple slug', () => {
    expect(toSlug('Yeli Nails')).toBe('yeli-nails');
    expect(toSlug('  Mi negocio! ')).toBe('mi-negocio');
    expect(toSlug('Ñandú & Co')).toBe('and-co');
  });
});
