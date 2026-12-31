import { describe, it, expect } from 'vitest';
import fs from 'fs';

const migration = fs.readFileSync('migrations/022-data-api-grants-and-index-hardening.sql', 'utf8');
const rlsMigration = fs.readFileSync('migrations/020-enable-rls-public-tables.sql', 'utf8');

describe('Supabase public Data API hardening', () => {
  it('keeps RLS enabled and removes anonymous/authenticated schema access', () => {
    expect(rlsMigration).toContain('ALTER TABLE public.usuarios ENABLE ROW LEVEL SECURITY');
    expect(migration).toContain('REVOKE USAGE ON SCHEMA public FROM PUBLIC, anon, authenticated');
    expect(migration).toContain('GRANT USAGE ON SCHEMA public TO authenticator');
    expect(migration).toContain('REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM anon, authenticated, service_role');
  });

  it('retains only the minimal server-side table and sequence grants', () => {
    expect(migration).toContain('GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO service_role');
    expect(migration).toContain('GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO service_role');
    expect(migration).not.toContain('GRANT ALL PRIVILEGES');
  });

  it('hardens default privileges for future public tables and sequences', () => {
    expect(migration).toContain('ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated, service_role');
    expect(migration).toContain('ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon, authenticated, service_role');
  });

  it('is portable and repeatable in vanilla PostgreSQL CI', () => {
    expect(migration).toContain("CREATE ROLE anon NOLOGIN");
    expect(migration).toContain('CREATE SCHEMA IF NOT EXISTS extensions');
    expect(migration).toContain('CREATE INDEX IF NOT EXISTS');
    expect(migration).not.toContain('BEGIN;');
    expect(migration).not.toContain('COMMIT;');
    expect(migration).not.toContain('INSERT INTO public.schema_migrations');
  });
});
