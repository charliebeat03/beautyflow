-- Add token_hash to refresh_tokens and index for usuario_id
ALTER TABLE refresh_tokens
  ADD COLUMN IF NOT EXISTS token_hash TEXT;

-- Create index for fast lookup by usuario_id
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_usuario_id ON refresh_tokens(usuario_id);

-- Create index for token_hash lookup
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token_hash ON refresh_tokens(token_hash);

-- Optionally drop plain token column in future after migration
-- ALTER TABLE refresh_tokens DROP COLUMN token;
