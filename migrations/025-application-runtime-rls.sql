-- 025: Enforce application-level row isolation for the private Express API.
-- The API logs in with the existing migration connection, then assumes this
-- dedicated NOBYPASSRLS role inside each short transaction. Identity is set only
-- by trusted server middleware after JWT verification and DB role resolution.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='beautyflow_runtime') THEN
    CREATE ROLE beautyflow_runtime NOLOGIN NOBYPASSRLS;
  END IF;
END $$;
ALTER ROLE beautyflow_runtime NOLOGIN NOBYPASSRLS;
GRANT beautyflow_runtime TO postgres;

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA private TO beautyflow_runtime;
GRANT USAGE ON SCHEMA public TO beautyflow_runtime;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO beautyflow_runtime;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO beautyflow_runtime;
REVOKE ALL ON public.schema_migrations FROM beautyflow_runtime;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO beautyflow_runtime;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO beautyflow_runtime;

CREATE OR REPLACE FUNCTION private.current_user_id()
RETURNS uuid LANGUAGE sql STABLE PARALLEL SAFE
AS $$ SELECT NULLIF(current_setting('app.user_id',true),'')::uuid $$;
CREATE OR REPLACE FUNCTION private.current_user_role()
RETURNS text LANGUAGE sql STABLE PARALLEL SAFE
AS $$ SELECT NULLIF(current_setting('app.user_role',true),'') $$;
CREATE OR REPLACE FUNCTION private.is_superadmin()
RETURNS boolean LANGUAGE sql STABLE PARALLEL SAFE
AS $$ SELECT COALESCE(private.current_user_role()='SUPERADMIN',false) $$;
CREATE OR REPLACE FUNCTION private.is_system()
RETURNS boolean LANGUAGE sql STABLE PARALLEL SAFE
AS $$ SELECT COALESCE(current_setting('app.is_system',true)='true',false) $$;

-- Login needs a narrow, exact-email lookup before an authenticated context exists.
-- This function is private, fixed-search-path, parameterized, and executable only
-- by the server's NOBYPASSRLS role. It returns at most one account.
CREATE OR REPLACE FUNCTION private.auth_lookup_user_by_email(p_email text)
RETURNS SETOF public.usuarios
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  SELECT u.* FROM public.usuarios u
  WHERE lower(u.email)=lower(p_email)
  LIMIT 1
$$;
REVOKE ALL ON FUNCTION private.auth_lookup_user_by_email(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.auth_lookup_user_by_email(text) TO beautyflow_runtime;
GRANT EXECUTE ON FUNCTION private.current_user_id() TO beautyflow_runtime;
GRANT EXECUTE ON FUNCTION private.current_user_role() TO beautyflow_runtime;
GRANT EXECUTE ON FUNCTION private.is_superadmin() TO beautyflow_runtime;
GRANT EXECUTE ON FUNCTION private.is_system() TO beautyflow_runtime;

-- RLS is forced on every application table. The migration owner retains its
-- controlled administrative path; the runtime role never owns these tables and
-- cannot bypass the policies.
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'audit_logs','beneficios_especiales','catalogo','catalogo_imagenes',
    'categorias_profesionales','disponibilidad','favoritos','feature_flags',
    'municipios','notificaciones','pagos','perfiles_profesionales','planes',
    'provincias','push_subscriptions','refresh_tokens','reservas','roles',
    'schema_migrations','servicios','solicitudes_profesional','suscripciones',
    'tester_access','tester_feedback','usuarios','valoraciones'
  ] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',t);
    EXECUTE format('ALTER TABLE public.%I FORCE ROW LEVEL SECURITY',t);
  END LOOP;
END $$;

-- Remove stale policies if this migration is re-run manually.
DO $$
DECLARE p record;
BEGIN
  FOR p IN SELECT schemaname,tablename,policyname FROM pg_policies WHERE schemaname='public' LOOP
    EXECUTE format('DROP POLICY %I ON %I.%I',p.policyname,p.schemaname,p.tablename);
  END LOOP;
END $$;

-- Identity and account data.
CREATE POLICY usuarios_select ON public.usuarios FOR SELECT TO beautyflow_runtime
USING (
  id=private.current_user_id()
  OR private.is_superadmin() OR private.is_system()
  OR EXISTS (
    SELECT 1 FROM public.perfiles_profesionales pp
    WHERE pp.usuario_id=usuarios.id AND pp.visible=true AND pp.estado_publicacion='PUBLICADO'
  )
  OR EXISTS (
    SELECT 1 FROM public.valoraciones v JOIN public.perfiles_profesionales pp ON pp.usuario_id=v.profesional_id
    WHERE v.cliente_id=usuarios.id AND pp.visible=true AND pp.estado_publicacion='PUBLICADO'
  )
);
CREATE POLICY usuarios_insert ON public.usuarios FOR INSERT TO beautyflow_runtime
WITH CHECK (
  id=private.current_user_id()
  AND rol_id=(SELECT r.id FROM public.roles r WHERE r.nombre='CLIENTE' LIMIT 1)
);
CREATE POLICY usuarios_update ON public.usuarios FOR UPDATE TO beautyflow_runtime
USING (id=private.current_user_id() OR private.is_superadmin() OR private.is_system())
WITH CHECK (id=private.current_user_id() OR private.is_superadmin() OR private.is_system());
CREATE POLICY usuarios_delete ON public.usuarios FOR DELETE TO beautyflow_runtime
USING (private.is_superadmin() OR private.is_system());

CREATE POLICY roles_read ON public.roles FOR SELECT TO beautyflow_runtime USING (true);
CREATE POLICY roles_admin_write ON public.roles FOR ALL TO beautyflow_runtime
USING (private.is_superadmin() OR private.is_system())
WITH CHECK (private.is_superadmin() OR private.is_system());

CREATE POLICY refresh_tokens_owner ON public.refresh_tokens FOR ALL TO beautyflow_runtime
USING (usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system())
WITH CHECK (usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system());

-- Public reference data.
CREATE POLICY categorias_read ON public.categorias_profesionales FOR SELECT TO beautyflow_runtime USING (true);
CREATE POLICY categorias_admin_write ON public.categorias_profesionales FOR ALL TO beautyflow_runtime
USING (private.is_superadmin() OR private.is_system()) WITH CHECK (private.is_superadmin() OR private.is_system());
CREATE POLICY provincias_read ON public.provincias FOR SELECT TO beautyflow_runtime USING (true);
CREATE POLICY provincias_admin_write ON public.provincias FOR ALL TO beautyflow_runtime
USING (private.is_superadmin() OR private.is_system()) WITH CHECK (private.is_superadmin() OR private.is_system());
CREATE POLICY municipios_read ON public.municipios FOR SELECT TO beautyflow_runtime USING (true);
CREATE POLICY municipios_admin_write ON public.municipios FOR ALL TO beautyflow_runtime
USING (private.is_superadmin() OR private.is_system()) WITH CHECK (private.is_superadmin() OR private.is_system());
CREATE POLICY planes_read ON public.planes FOR SELECT TO beautyflow_runtime
USING (activo=true OR private.is_superadmin() OR private.is_system());
CREATE POLICY planes_admin_write ON public.planes FOR ALL TO beautyflow_runtime
USING (private.is_superadmin() OR private.is_system()) WITH CHECK (private.is_superadmin() OR private.is_system());
CREATE POLICY feature_flags_read ON public.feature_flags FOR SELECT TO beautyflow_runtime USING (true);
CREATE POLICY feature_flags_admin_write ON public.feature_flags FOR ALL TO beautyflow_runtime
USING (private.is_superadmin() OR private.is_system()) WITH CHECK (private.is_superadmin() OR private.is_system());

-- Professional profiles and their owned resources.
CREATE POLICY perfiles_select ON public.perfiles_profesionales FOR SELECT TO beautyflow_runtime
USING (
  (visible=true AND estado_publicacion='PUBLICADO')
  OR usuario_id=private.current_user_id()
  OR private.is_superadmin() OR private.is_system()
);
CREATE POLICY perfiles_insert ON public.perfiles_profesionales FOR INSERT TO beautyflow_runtime
WITH CHECK (usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system());
CREATE POLICY perfiles_update ON public.perfiles_profesionales FOR UPDATE TO beautyflow_runtime
USING (usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system())
WITH CHECK (usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system());
CREATE POLICY perfiles_delete ON public.perfiles_profesionales FOR DELETE TO beautyflow_runtime
USING (usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system());

CREATE POLICY servicios_select ON public.servicios FOR SELECT TO beautyflow_runtime
USING (
  activo=true AND EXISTS (SELECT 1 FROM public.perfiles_profesionales pp WHERE pp.id=servicios.perfil_id AND pp.visible=true AND pp.estado_publicacion='PUBLICADO')
  OR EXISTS (SELECT 1 FROM public.perfiles_profesionales pp WHERE pp.id=servicios.perfil_id AND pp.usuario_id=private.current_user_id())
  OR private.is_superadmin() OR private.is_system()
);
CREATE POLICY servicios_insert ON public.servicios FOR INSERT TO beautyflow_runtime
WITH CHECK (EXISTS (SELECT 1 FROM public.perfiles_profesionales pp WHERE pp.id=servicios.perfil_id AND (pp.usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system())));
CREATE POLICY servicios_update ON public.servicios FOR UPDATE TO beautyflow_runtime
USING (EXISTS (SELECT 1 FROM public.perfiles_profesionales pp WHERE pp.id=servicios.perfil_id AND (pp.usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system())))
WITH CHECK (EXISTS (SELECT 1 FROM public.perfiles_profesionales pp WHERE pp.id=servicios.perfil_id AND (pp.usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system())));
CREATE POLICY servicios_delete ON public.servicios FOR DELETE TO beautyflow_runtime
USING (EXISTS (SELECT 1 FROM public.perfiles_profesionales pp WHERE pp.id=servicios.perfil_id AND (pp.usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system())));

CREATE POLICY disponibilidad_select ON public.disponibilidad FOR SELECT TO beautyflow_runtime
USING (
  (disponibilidad.estado='DISPONIBLE' AND EXISTS (SELECT 1 FROM public.perfiles_profesionales pp WHERE pp.id=disponibilidad.perfil_id AND pp.visible=true AND pp.estado_publicacion='PUBLICADO'))
  OR EXISTS (SELECT 1 FROM public.perfiles_profesionales pp WHERE pp.id=disponibilidad.perfil_id AND pp.usuario_id=private.current_user_id())
  OR private.is_superadmin() OR private.is_system()
);
CREATE POLICY disponibilidad_insert ON public.disponibilidad FOR INSERT TO beautyflow_runtime
WITH CHECK (EXISTS (SELECT 1 FROM public.perfiles_profesionales pp WHERE pp.id=disponibilidad.perfil_id AND (pp.usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system())));
CREATE POLICY disponibilidad_update ON public.disponibilidad FOR UPDATE TO beautyflow_runtime
USING (EXISTS (SELECT 1 FROM public.perfiles_profesionales pp WHERE pp.id=disponibilidad.perfil_id AND (pp.usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system())))
WITH CHECK (EXISTS (SELECT 1 FROM public.perfiles_profesionales pp WHERE pp.id=disponibilidad.perfil_id AND (pp.usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system())));
CREATE POLICY disponibilidad_delete ON public.disponibilidad FOR DELETE TO beautyflow_runtime
USING (EXISTS (SELECT 1 FROM public.perfiles_profesionales pp WHERE pp.id=disponibilidad.perfil_id AND (pp.usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system())));

CREATE POLICY catalogo_select ON public.catalogo FOR SELECT TO beautyflow_runtime
USING (
  EXISTS (SELECT 1 FROM public.perfiles_profesionales pp WHERE pp.id=catalogo.perfil_id AND pp.visible=true AND pp.estado_publicacion='PUBLICADO')
  OR EXISTS (SELECT 1 FROM public.perfiles_profesionales pp WHERE pp.id=catalogo.perfil_id AND pp.usuario_id=private.current_user_id())
  OR private.is_superadmin() OR private.is_system()
);
CREATE POLICY catalogo_insert ON public.catalogo FOR INSERT TO beautyflow_runtime
WITH CHECK (EXISTS (SELECT 1 FROM public.perfiles_profesionales pp WHERE pp.id=catalogo.perfil_id AND (pp.usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system())));
CREATE POLICY catalogo_update ON public.catalogo FOR UPDATE TO beautyflow_runtime
USING (EXISTS (SELECT 1 FROM public.perfiles_profesionales pp WHERE pp.id=catalogo.perfil_id AND (pp.usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system())))
WITH CHECK (EXISTS (SELECT 1 FROM public.perfiles_profesionales pp WHERE pp.id=catalogo.perfil_id AND (pp.usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system())));
CREATE POLICY catalogo_delete ON public.catalogo FOR DELETE TO beautyflow_runtime
USING (EXISTS (SELECT 1 FROM public.perfiles_profesionales pp WHERE pp.id=catalogo.perfil_id AND (pp.usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system())));

CREATE POLICY catalogo_imagenes_select ON public.catalogo_imagenes FOR SELECT TO beautyflow_runtime
USING (
  EXISTS (SELECT 1 FROM public.catalogo c JOIN public.perfiles_profesionales pp ON pp.id=c.perfil_id WHERE c.id=catalogo_imagenes.catalogo_id AND pp.visible=true AND pp.estado_publicacion='PUBLICADO')
  OR EXISTS (SELECT 1 FROM public.catalogo c JOIN public.perfiles_profesionales pp ON pp.id=c.perfil_id WHERE c.id=catalogo_imagenes.catalogo_id AND pp.usuario_id=private.current_user_id())
  OR private.is_superadmin() OR private.is_system()
);
CREATE POLICY catalogo_imagenes_write ON public.catalogo_imagenes FOR ALL TO beautyflow_runtime
USING (EXISTS (SELECT 1 FROM public.catalogo c JOIN public.perfiles_profesionales pp ON pp.id=c.perfil_id WHERE c.id=catalogo_imagenes.catalogo_id AND (pp.usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system())))
WITH CHECK (EXISTS (SELECT 1 FROM public.catalogo c JOIN public.perfiles_profesionales pp ON pp.id=c.perfil_id WHERE c.id=catalogo_imagenes.catalogo_id AND (pp.usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system())));

-- Customer-owned data.
CREATE POLICY favoritos_owner ON public.favoritos FOR ALL TO beautyflow_runtime
USING (usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system())
WITH CHECK (usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system());
CREATE POLICY notificaciones_select ON public.notificaciones FOR SELECT TO beautyflow_runtime
USING (usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system());
CREATE POLICY notificaciones_insert ON public.notificaciones FOR INSERT TO beautyflow_runtime
WITH CHECK (private.current_user_id() IS NOT NULL OR private.is_system());
CREATE POLICY notificaciones_update ON public.notificaciones FOR UPDATE TO beautyflow_runtime
USING (usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system())
WITH CHECK (usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system());
CREATE POLICY notificaciones_delete ON public.notificaciones FOR DELETE TO beautyflow_runtime
USING (usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system());

CREATE POLICY reservas_select ON public.reservas FOR SELECT TO beautyflow_runtime
USING (
  cliente_id=private.current_user_id()
  OR profesional_id=private.current_user_id()
  OR EXISTS (SELECT 1 FROM public.perfiles_profesionales pp WHERE pp.id=reservas.perfil_id AND pp.usuario_id=private.current_user_id())
  OR private.is_superadmin() OR private.is_system()
);
CREATE POLICY reservas_insert ON public.reservas FOR INSERT TO beautyflow_runtime
WITH CHECK (
  cliente_id=private.current_user_id()
  AND EXISTS (SELECT 1 FROM public.perfiles_profesionales pp WHERE pp.id=reservas.perfil_id AND pp.visible=true AND pp.estado_publicacion='PUBLICADO')
);
CREATE POLICY reservas_update ON public.reservas FOR UPDATE TO beautyflow_runtime
USING (
  cliente_id=private.current_user_id()
  OR profesional_id=private.current_user_id()
  OR EXISTS (SELECT 1 FROM public.perfiles_profesionales pp WHERE pp.id=reservas.perfil_id AND pp.usuario_id=private.current_user_id())
  OR private.is_superadmin() OR private.is_system()
)
WITH CHECK (
  cliente_id=private.current_user_id()
  OR profesional_id=private.current_user_id()
  OR EXISTS (SELECT 1 FROM public.perfiles_profesionales pp WHERE pp.id=reservas.perfil_id AND pp.usuario_id=private.current_user_id())
  OR private.is_superadmin() OR private.is_system()
);
CREATE POLICY reservas_delete ON public.reservas FOR DELETE TO beautyflow_runtime
USING (private.is_superadmin() OR private.is_system());

CREATE POLICY valoraciones_select ON public.valoraciones FOR SELECT TO beautyflow_runtime USING (true);
CREATE POLICY valoraciones_insert ON public.valoraciones FOR INSERT TO beautyflow_runtime
WITH CHECK (
  cliente_id=private.current_user_id()
  AND EXISTS (SELECT 1 FROM public.reservas r WHERE r.id=valoraciones.reserva_id AND r.cliente_id=private.current_user_id() AND r.estado IN ('COMPLETADA','COMPLETADO'))
);
CREATE POLICY valoraciones_update ON public.valoraciones FOR UPDATE TO beautyflow_runtime
USING (cliente_id=private.current_user_id() OR private.is_superadmin() OR private.is_system())
WITH CHECK (cliente_id=private.current_user_id() OR private.is_superadmin() OR private.is_system());
CREATE POLICY valoraciones_delete ON public.valoraciones FOR DELETE TO beautyflow_runtime
USING (cliente_id=private.current_user_id() OR private.is_superadmin() OR private.is_system());

-- Billing, operations and administration.
CREATE POLICY suscripciones_select ON public.suscripciones FOR SELECT TO beautyflow_runtime
USING (usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system());
CREATE POLICY suscripciones_insert ON public.suscripciones FOR INSERT TO beautyflow_runtime
WITH CHECK (usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system());
CREATE POLICY suscripciones_update ON public.suscripciones FOR UPDATE TO beautyflow_runtime
USING (usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system())
WITH CHECK (usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system());
CREATE POLICY suscripciones_delete ON public.suscripciones FOR DELETE TO beautyflow_runtime
USING (private.is_superadmin() OR private.is_system());

CREATE POLICY pagos_select ON public.pagos FOR SELECT TO beautyflow_runtime
USING (usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system());
CREATE POLICY pagos_insert ON public.pagos FOR INSERT TO beautyflow_runtime
WITH CHECK (usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system());
CREATE POLICY pagos_update ON public.pagos FOR UPDATE TO beautyflow_runtime
USING (private.is_superadmin() OR private.is_system())
WITH CHECK (private.is_superadmin() OR private.is_system());
CREATE POLICY pagos_delete ON public.pagos FOR DELETE TO beautyflow_runtime
USING (private.is_superadmin() OR private.is_system());

CREATE POLICY audit_logs_select ON public.audit_logs FOR SELECT TO beautyflow_runtime
USING (actor_id=private.current_user_id() OR private.is_superadmin() OR private.is_system());
CREATE POLICY audit_logs_insert ON public.audit_logs FOR INSERT TO beautyflow_runtime
WITH CHECK (actor_id=private.current_user_id() OR private.is_superadmin() OR private.is_system());
CREATE POLICY audit_logs_update ON public.audit_logs FOR UPDATE TO beautyflow_runtime
USING (private.is_superadmin() OR private.is_system())
WITH CHECK (private.is_superadmin() OR private.is_system());
CREATE POLICY audit_logs_delete ON public.audit_logs FOR DELETE TO beautyflow_runtime
USING (private.is_superadmin() OR private.is_system());

CREATE POLICY solicitudes_select ON public.solicitudes_profesional FOR SELECT TO beautyflow_runtime
USING (usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system());
CREATE POLICY solicitudes_insert ON public.solicitudes_profesional FOR INSERT TO beautyflow_runtime
WITH CHECK (usuario_id=private.current_user_id());
CREATE POLICY solicitudes_update ON public.solicitudes_profesional FOR UPDATE TO beautyflow_runtime
USING (usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system())
WITH CHECK (usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system());
CREATE POLICY solicitudes_delete ON public.solicitudes_profesional FOR DELETE TO beautyflow_runtime
USING (private.is_superadmin() OR private.is_system());

CREATE POLICY beneficios_select ON public.beneficios_especiales FOR SELECT TO beautyflow_runtime
USING (
  EXISTS (SELECT 1 FROM public.perfiles_profesionales pp WHERE pp.id=beneficios_especiales.perfil_id AND pp.usuario_id=private.current_user_id())
  OR private.is_superadmin() OR private.is_system()
);
CREATE POLICY beneficios_admin_write ON public.beneficios_especiales FOR ALL TO beautyflow_runtime
USING (private.is_superadmin() OR private.is_system())
WITH CHECK (private.is_superadmin() OR private.is_system());

CREATE POLICY tester_access_select ON public.tester_access FOR SELECT TO beautyflow_runtime
USING (usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system());
CREATE POLICY tester_access_admin_write ON public.tester_access FOR ALL TO beautyflow_runtime
USING (private.is_superadmin() OR private.is_system())
WITH CHECK (private.is_superadmin() OR private.is_system());
CREATE POLICY tester_feedback_select ON public.tester_feedback FOR SELECT TO beautyflow_runtime
USING (usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system());
CREATE POLICY tester_feedback_insert ON public.tester_feedback FOR INSERT TO beautyflow_runtime
WITH CHECK (usuario_id=private.current_user_id());
CREATE POLICY tester_feedback_admin_write ON public.tester_feedback FOR UPDATE TO beautyflow_runtime
USING (private.is_superadmin() OR private.is_system())
WITH CHECK (private.is_superadmin() OR private.is_system());
CREATE POLICY tester_feedback_admin_delete ON public.tester_feedback FOR DELETE TO beautyflow_runtime
USING (private.is_superadmin() OR private.is_system());

CREATE POLICY push_subscriptions_owner ON public.push_subscriptions FOR ALL TO beautyflow_runtime
USING (usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system())
WITH CHECK (usuario_id=private.current_user_id() OR private.is_superadmin() OR private.is_system());

-- The API must never read or alter its own migration ledger.
REVOKE ALL ON public.schema_migrations FROM beautyflow_runtime;
