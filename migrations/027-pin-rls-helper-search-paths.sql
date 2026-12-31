-- 027: pin helper search paths and make the migration ledger explicitly deny-all.
ALTER FUNCTION private.current_user_id() SET search_path = pg_catalog, private;
ALTER FUNCTION private.current_user_role() SET search_path = pg_catalog, private;
ALTER FUNCTION private.is_superadmin() SET search_path = pg_catalog, private;
ALTER FUNCTION private.is_system() SET search_path = pg_catalog, private;

CREATE POLICY schema_migrations_deny_all
ON public.schema_migrations
FOR ALL TO beautyflow_runtime
USING (false)
WITH CHECK (false);
