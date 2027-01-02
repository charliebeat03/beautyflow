-- 036: stable portfolio ordering.
ALTER TABLE public.catalogo ADD COLUMN IF NOT EXISTS orden INTEGER NOT NULL DEFAULT 0;
CREATE INDEX IF NOT EXISTS idx_catalogo_profile_order ON public.catalogo(perfil_id,orden,created_at);
