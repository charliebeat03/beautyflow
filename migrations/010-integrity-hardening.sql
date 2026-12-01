-- BeautyFlow 010: integrity fixes discovered during deep audit.
-- Cancelled reservations must release a slot for future booking.
DROP INDEX IF EXISTS uq_reservas_disponibilidad;
CREATE UNIQUE INDEX IF NOT EXISTS uq_reservas_disponibilidad_active
  ON reservas(disponibilidad_id)
  WHERE estado <> 'CANCELADA' AND disponibilidad_id IS NOT NULL;

-- Prevent invalid reservation/availability states at the database boundary.
ALTER TABLE disponibilidad DROP CONSTRAINT IF EXISTS disponibilidad_estado_check;
ALTER TABLE disponibilidad
  ADD CONSTRAINT disponibilidad_estado_check
  CHECK (estado IN ('DISPONIBLE', 'RESERVADO', 'BLOQUEADO'));

ALTER TABLE reservas DROP CONSTRAINT IF EXISTS reservas_estado_check;
ALTER TABLE reservas
  ADD CONSTRAINT reservas_estado_check
  CHECK (estado IN ('CONFIRMADA', 'COMPLETADA', 'CANCELADA', 'PENDIENTE'));

ALTER TABLE pagos DROP CONSTRAINT IF EXISTS pagos_estado_check;
ALTER TABLE pagos
  ADD CONSTRAINT pagos_estado_check
  CHECK (estado IN ('PENDIENTE', 'APROBADO', 'RECHAZADO', 'REEMBOLSADO'));

CREATE INDEX IF NOT EXISTS idx_suscripciones_usuario_estado
  ON suscripciones(usuario_id, estado, vence);
CREATE INDEX IF NOT EXISTS idx_pagos_suscripcion_estado
  ON pagos(suscripcion_id, estado);

-- Email addresses are case-insensitive for authentication and registration.
CREATE UNIQUE INDEX IF NOT EXISTS uq_usuarios_email_lower ON usuarios (LOWER(email));

ALTER TABLE pagos ADD COLUMN IF NOT EXISTS razon_rechazo TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS uq_suscripciones_usuario_active ON suscripciones(usuario_id) WHERE estado = 'ACTIVE';
