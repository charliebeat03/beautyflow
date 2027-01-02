-- 035: business profile fields for social contact, experience and service location.
ALTER TABLE public.perfiles_profesionales ADD COLUMN IF NOT EXISTS instagram TEXT;
ALTER TABLE public.perfiles_profesionales ADD COLUMN IF NOT EXISTS anios_experiencia SMALLINT NOT NULL DEFAULT 0;
ALTER TABLE public.perfiles_profesionales ADD COLUMN IF NOT EXISTS modalidad_servicio TEXT NOT NULL DEFAULT 'LOCAL';
ALTER TABLE public.perfiles_profesionales DROP CONSTRAINT IF EXISTS perfiles_profesionales_modalidad_servicio_check;
ALTER TABLE public.perfiles_profesionales ADD CONSTRAINT perfiles_profesionales_modalidad_servicio_check CHECK(modalidad_servicio IN ('LOCAL','DOMICILIO','AMBOS'));
ALTER TABLE public.perfiles_profesionales DROP CONSTRAINT IF EXISTS perfiles_profesionales_anios_experiencia_check;
ALTER TABLE public.perfiles_profesionales ADD CONSTRAINT perfiles_profesionales_anios_experiencia_check CHECK(anios_experiencia BETWEEN 0 AND 80);
