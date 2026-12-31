-- 029: reconcile production environments that applied 025/026/028 while 027
-- was absent from the live application migration ledger.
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
