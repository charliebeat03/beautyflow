-- 034: recurring weekly availability and dated days-off exceptions.
ALTER TABLE public.disponibilidad ADD COLUMN IF NOT EXISTS origen TEXT NOT NULL DEFAULT 'MANUAL';
ALTER TABLE public.disponibilidad DROP CONSTRAINT IF EXISTS disponibilidad_origen_check;
ALTER TABLE public.disponibilidad ADD CONSTRAINT disponibilidad_origen_check CHECK(origen IN ('MANUAL','RECURRENTE'));
CREATE INDEX IF NOT EXISTS idx_disponibilidad_recurring_cleanup ON public.disponibilidad(perfil_id,fecha) WHERE origen='RECURRENTE' AND estado='DISPONIBLE';
CREATE TABLE IF NOT EXISTS public.disponibilidad_semanal (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 perfil_id UUID NOT NULL REFERENCES public.perfiles_profesionales(id) ON DELETE CASCADE,
 dia_semana SMALLINT NOT NULL CHECK(dia_semana BETWEEN 0 AND 6),
 hora_inicio TIME NOT NULL,
 hora_fin TIME NOT NULL,
 duracion_slot_minutos SMALLINT NOT NULL DEFAULT 60 CHECK(duracion_slot_minutos BETWEEN 15 AND 240),
 activo BOOLEAN NOT NULL DEFAULT true,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK(hora_inicio<hora_fin),
 UNIQUE(perfil_id,dia_semana,hora_inicio,hora_fin)
);
CREATE TABLE IF NOT EXISTS public.excepciones_disponibilidad (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 perfil_id UUID NOT NULL REFERENCES public.perfiles_profesionales(id) ON DELETE CASCADE,
 fecha DATE NOT NULL,
 tipo TEXT NOT NULL CHECK(tipo IN ('DIA_LIBRE','HORARIO_ESPECIAL')),
 hora_inicio TIME,
 hora_fin TIME,
 nota TEXT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK((tipo='DIA_LIBRE' AND hora_inicio IS NULL AND hora_fin IS NULL) OR (tipo='HORARIO_ESPECIAL' AND hora_inicio<hora_fin)),
 UNIQUE(perfil_id,fecha)
);
CREATE INDEX IF NOT EXISTS idx_disponibilidad_semanal_profile_day ON public.disponibilidad_semanal(perfil_id,dia_semana) WHERE activo=true;
CREATE INDEX IF NOT EXISTS idx_excepciones_profile_date ON public.excepciones_disponibilidad(perfil_id,fecha);
ALTER TABLE public.disponibilidad_semanal ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.disponibilidad_semanal FORCE ROW LEVEL SECURITY;
ALTER TABLE public.excepciones_disponibilidad ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.excepciones_disponibilidad FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS disponibilidad_semanal_owner ON public.disponibilidad_semanal;
CREATE POLICY disponibilidad_semanal_owner ON public.disponibilidad_semanal FOR ALL TO beautyflow_runtime
 USING (private.is_system() OR private.is_superadmin() OR EXISTS(SELECT 1 FROM public.perfiles_profesionales p WHERE p.id=perfil_id AND p.usuario_id=private.current_user_id()))
 WITH CHECK (private.is_system() OR private.is_superadmin() OR EXISTS(SELECT 1 FROM public.perfiles_profesionales p WHERE p.id=perfil_id AND p.usuario_id=private.current_user_id()));
DROP POLICY IF EXISTS excepciones_disponibilidad_owner ON public.excepciones_disponibilidad;
CREATE POLICY excepciones_disponibilidad_owner ON public.excepciones_disponibilidad FOR ALL TO beautyflow_runtime
 USING (private.is_system() OR private.is_superadmin() OR EXISTS(SELECT 1 FROM public.perfiles_profesionales p WHERE p.id=perfil_id AND p.usuario_id=private.current_user_id()))
 WITH CHECK (private.is_system() OR private.is_superadmin() OR EXISTS(SELECT 1 FROM public.perfiles_profesionales p WHERE p.id=perfil_id AND p.usuario_id=private.current_user_id()));
GRANT SELECT,INSERT,UPDATE,DELETE ON public.disponibilidad_semanal,public.excepciones_disponibilidad TO beautyflow_runtime;

DROP POLICY IF EXISTS disponibilidad_semanal_public_read ON public.disponibilidad_semanal;
CREATE POLICY disponibilidad_semanal_public_read ON public.disponibilidad_semanal FOR SELECT TO beautyflow_runtime
 USING (EXISTS(SELECT 1 FROM public.perfiles_profesionales p WHERE p.id=perfil_id AND p.visible=true AND p.estado_publicacion='PUBLICADO'));
DROP POLICY IF EXISTS excepciones_disponibilidad_public_read ON public.excepciones_disponibilidad;
CREATE POLICY excepciones_disponibilidad_public_read ON public.excepciones_disponibilidad FOR SELECT TO beautyflow_runtime
 USING (EXISTS(SELECT 1 FROM public.perfiles_profesionales p WHERE p.id=perfil_id AND p.visible=true AND p.estado_publicacion='PUBLICADO'));
