-- 038: one-time verification tokens for account email changes.
CREATE TABLE IF NOT EXISTS public.email_change_tokens (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 usuario_id UUID NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,
 email_nuevo TEXT NOT NULL,
 token_hash TEXT NOT NULL UNIQUE,
 expires_at TIMESTAMPTZ NOT NULL,
 used_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_email_change_user_created ON public.email_change_tokens(usuario_id,created_at DESC);
ALTER TABLE public.email_change_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_change_tokens FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS email_change_tokens_system ON public.email_change_tokens;
CREATE POLICY email_change_tokens_system ON public.email_change_tokens FOR ALL TO beautyflow_runtime
 USING(private.is_system()) WITH CHECK(private.is_system());
GRANT SELECT,INSERT,UPDATE,DELETE ON public.email_change_tokens TO beautyflow_runtime;
