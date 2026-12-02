-- Bootstrap the application's own migration ledger for existing and fresh databases.
-- This lets the API start against an already-provisioned Supabase database without
-- trying to replay the schema migrations on every startup.
CREATE TABLE IF NOT EXISTS public.schema_migrations (
  filename TEXT PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO public.schema_migrations(filename) VALUES
  ('001-init.sql'),
  ('002-refresh-token-hash.sql'),
  ('003-create-profiles.sql'),
  ('004-services-availability.sql'),
  ('005-catalogo.sql'),
  ('006-reservas-cancelaciones.sql'),
  ('007-iteraciones-8-15.sql'),
  ('007b-add-slug-categories.sql'),
  ('008-push-subscriptions.sql'),
  ('009-security-and-schema-hardening.sql'),
  ('010-integrity-hardening.sql'),
  ('011-professional-access-requests.sql'),
  ('012-final-integrity-and-domain.sql'),
  ('013-admin-beta-and-feedback.sql'),
  ('014-concurrency-and-audit.sql'),
  ('015-subscription-history.sql'),
  ('016-plan-currency.sql'),
  ('017-history-retention.sql'),
  ('018-request-concurrency.sql'),
  ('019-reservation-reference-image.sql'),
  ('020-enable-rls-public-tables.sql')
ON CONFLICT (filename) DO NOTHING;

ALTER TABLE public.schema_migrations ENABLE ROW LEVEL SECURITY;
