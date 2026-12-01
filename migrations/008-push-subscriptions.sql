CREATE TABLE IF NOT EXISTS push_subscriptions (
  id SERIAL PRIMARY KEY,
  usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  subscription JSONB NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT now(),
  UNIQUE(usuario_id, subscription)
);

CREATE INDEX IF NOT EXISTS idx_push_subs_usuario_id ON push_subscriptions(usuario_id);
