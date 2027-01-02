-- 032: one-time, expiring password reset tokens. Tokens are only accessed by trusted API system context.
CREATE TABLE IF NOT EXISTS public.password_reset_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_password_reset_user_created
  ON public.password_reset_tokens(usuario_id,created_at DESC);
ALTER TABLE public.password_reset_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.password_reset_tokens FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS password_reset_tokens_system ON public.password_reset_tokens;
CREATE POLICY password_reset_tokens_system ON public.password_reset_tokens
  FOR ALL TO beautyflow_runtime
  USING (private.is_system()) WITH CHECK (private.is_system());
GRANT SELECT,INSERT,UPDATE,DELETE ON public.password_reset_tokens TO beautyflow_runtime;
