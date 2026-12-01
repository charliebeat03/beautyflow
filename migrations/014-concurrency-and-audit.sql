-- BeautyFlow 014: concurrency protections and audit timestamps.
CREATE UNIQUE INDEX IF NOT EXISTS uq_suscripciones_usuario_pending
  ON suscripciones(usuario_id) WHERE estado='PENDING_PAYMENT';
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor_created ON audit_logs(actor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reservas_created ON reservas(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pagos_created ON pagos(creado_en DESC);
