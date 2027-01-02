-- 037: private CRM notes owned by the professional profile.
CREATE TABLE IF NOT EXISTS public.notas_clientes (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 perfil_id UUID NOT NULL REFERENCES public.perfiles_profesionales(id) ON DELETE CASCADE,
 cliente_id UUID NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,
 nota TEXT NOT NULL CHECK(char_length(nota) BETWEEN 1 AND 2000),
 creado_por UUID NOT NULL REFERENCES public.usuarios(id),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_notas_clientes_profile_client ON public.notas_clientes(perfil_id,cliente_id,created_at DESC);
ALTER TABLE public.notas_clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notas_clientes FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS notas_clientes_owner ON public.notas_clientes;
CREATE POLICY notas_clientes_owner ON public.notas_clientes FOR ALL TO beautyflow_runtime
 USING(private.is_system() OR private.is_superadmin() OR EXISTS(SELECT 1 FROM public.perfiles_profesionales p WHERE p.id=perfil_id AND p.usuario_id=private.current_user_id()))
 WITH CHECK(private.is_system() OR private.is_superadmin() OR EXISTS(SELECT 1 FROM public.perfiles_profesionales p WHERE p.id=perfil_id AND p.usuario_id=private.current_user_id()));
GRANT SELECT,INSERT,UPDATE,DELETE ON public.notas_clientes TO beautyflow_runtime;
