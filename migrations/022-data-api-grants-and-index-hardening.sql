-- BeautyFlow 022: harden Supabase Data API exposure and cover foreign keys.
-- Express/private PostgreSQL is the only application data surface. Supabase Data API
-- is intentionally not used by the browser. RLS remains enabled and fail-closed.
-- This migration is portable to the vanilla PostgreSQL service used by CI.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='anon') THEN
    CREATE ROLE anon NOLOGIN;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN
    CREATE ROLE authenticated NOLOGIN;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='service_role') THEN
    CREATE ROLE service_role NOLOGIN BYPASSRLS;
  END IF;
END
$$;

REVOKE USAGE ON SCHEMA public FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA public TO postgres, service_role;
-- PostgREST introspects the schema through authenticator before SET ROLE. It receives
-- schema visibility only; anon/authenticated still have no schema/table access.
DO $grant_auth$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='authenticator') THEN
    GRANT USAGE ON SCHEMA public TO authenticator;
  END IF;
END
$grant_auth$;

REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO service_role;
REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public FROM anon, authenticated, service_role;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO service_role;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO service_role;

CREATE INDEX IF NOT EXISTS idx_beneficios_creado_por ON public.beneficios_especiales (creado_por);
CREATE INDEX IF NOT EXISTS idx_catalogo_creado_por ON public.catalogo (creado_por);
CREATE INDEX IF NOT EXISTS idx_favoritos_perfil_id ON public.favoritos (perfil_id);
CREATE INDEX IF NOT EXISTS idx_feature_flags_creado_por ON public.feature_flags (creado_por);
CREATE INDEX IF NOT EXISTS idx_municipios_provincia_id ON public.municipios (provincia_id);
CREATE INDEX IF NOT EXISTS idx_pagos_aprobado_por ON public.pagos (aprobado_por);
CREATE INDEX IF NOT EXISTS idx_pagos_usuario_id ON public.pagos (usuario_id);
CREATE INDEX IF NOT EXISTS idx_reservas_disponibilidad_perfil ON public.reservas (disponibilidad_id, perfil_id);
CREATE INDEX IF NOT EXISTS idx_reservas_perfil_profesional ON public.reservas (perfil_id, profesional_id);
CREATE INDEX IF NOT EXISTS idx_reservas_servicio_perfil ON public.reservas (servicio_id, perfil_id);
CREATE INDEX IF NOT EXISTS idx_reservas_cancelada_por ON public.reservas (cancelada_por);
CREATE INDEX IF NOT EXISTS idx_reservas_servicio_id ON public.reservas (servicio_id);
CREATE INDEX IF NOT EXISTS idx_solicitudes_profesional_categoria_id ON public.solicitudes_profesional (categoria_id);
CREATE INDEX IF NOT EXISTS idx_solicitudes_profesional_municipio_id ON public.solicitudes_profesional (municipio_id);
CREATE INDEX IF NOT EXISTS idx_solicitudes_profesional_revisado_por ON public.solicitudes_profesional (revisado_por);
CREATE INDEX IF NOT EXISTS idx_suscripciones_plan_id ON public.suscripciones (plan_id);
CREATE INDEX IF NOT EXISTS idx_tester_feedback_usuario_id ON public.tester_feedback (usuario_id);
CREATE INDEX IF NOT EXISTS idx_usuarios_rol_id ON public.usuarios (rol_id);
CREATE INDEX IF NOT EXISTS idx_valoraciones_cliente_id ON public.valoraciones (cliente_id);

DROP INDEX IF EXISTS public.uq_categorias_nombre;
DROP INDEX IF EXISTS public.uq_professional_request_pending;

CREATE SCHEMA IF NOT EXISTS extensions;
DO $$
DECLARE current_extension_schema text;
BEGIN
  SELECT n.nspname INTO current_extension_schema
  FROM pg_extension e
  JOIN pg_namespace n ON n.oid=e.extnamespace
  WHERE e.extname='btree_gist';
  IF current_extension_schema IS NOT NULL AND current_extension_schema <> 'extensions' THEN
    ALTER EXTENSION btree_gist SET SCHEMA extensions;
  END IF;
END
$$;
