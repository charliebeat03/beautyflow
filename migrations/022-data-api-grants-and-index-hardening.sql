-- BeautyFlow 022: harden Supabase Data API exposure and cover foreign keys.
-- BeautyFlow's public application traffic is served by Express using a private PostgreSQL
-- connection. The Supabase Data API is not an application surface for this product.
-- RLS remains enabled on all public tables and no public/authenticated policies are
-- created: this is an intentional fail-closed boundary, not an incomplete policy set.

BEGIN;

-- Remove the implicit PUBLIC schema path and keep only the trusted server-side role.
REVOKE USAGE ON SCHEMA public FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA public TO postgres, service_role;

-- Keep service_role usable for trusted server-side integrations, but remove DDL-like
-- privileges such as TRUNCATE, REFERENCES and TRIGGER.
REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO service_role;

REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public FROM anon, authenticated, service_role;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO service_role;

-- Prevent newly created public objects from becoming reachable automatically.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON TABLES FROM anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON SEQUENCES FROM anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO service_role;

-- Cover foreign keys that previously had no leading/covering index.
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

-- Retain the constraint-backed/established copy of each duplicate unique index.
DROP INDEX IF EXISTS public.uq_categorias_nombre;
DROP INDEX IF EXISTS public.uq_professional_request_pending;

-- btree_gist is relocatable and the extensions schema already exists in Supabase.
ALTER EXTENSION btree_gist SET SCHEMA extensions;

INSERT INTO public.schema_migrations (filename)
VALUES ('022-data-api-grants-and-index-hardening.sql')
ON CONFLICT (filename) DO NOTHING;

COMMIT;
