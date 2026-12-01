-- BeautyFlow 015: subscription lifecycle metadata.
ALTER TABLE suscripciones ADD COLUMN IF NOT EXISTS renovacion_manual BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE suscripciones ADD COLUMN IF NOT EXISTS cancelled_at TIMESTAMPTZ;
CREATE INDEX IF NOT EXISTS idx_suscripciones_history_usuario ON suscripciones(usuario_id, created_at DESC);
