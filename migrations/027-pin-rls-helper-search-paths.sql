-- 027: pin security helper search paths and deny runtime access to migration history.
-- Idempotent so an operator can safely reconcile an environment where the
-- original migration was partially applied outside the application ledger.
ALTER FUNCTION private.current_user_id() SET search_path TO pg_catalog, private;
ALTER FUNCTION private.current_user_role() SET search_path TO pg_catalog, private;
ALTER FUNCTION private.is_superadmin() SET search_path TO pg_catalog, private;
ALTER FUNCTION private.is_system() SET search_path TO pg_catalog, private;

DROP POLICY IF EXISTS schema_migrations_deny_all ON public.schema_migrations;
CREATE POLICY schema_migrations_deny_all
ON public.schema_migrations
FOR ALL TO beautyflow_runtime
USING (false)
WITH CHECK (false);
