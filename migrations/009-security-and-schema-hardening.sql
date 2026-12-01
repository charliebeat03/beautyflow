-- BeautyFlow 009: hardening and additive schema compatibility.
-- Safe to run after migrations 001-008.

-- Refresh tokens are stored only as hashes. Existing sessions will be invalidated.
ALTER TABLE refresh_tokens DROP COLUMN IF EXISTS token;

-- Subscription plan metadata needed for configurable billing periods.
ALTER TABLE planes ADD COLUMN IF NOT EXISTS duracion_dias INTEGER NOT NULL DEFAULT 30;
ALTER TABLE planes ADD COLUMN IF NOT EXISTS descuento_porcentaje NUMERIC(5,2) NOT NULL DEFAULT 0;
ALTER TABLE planes ADD COLUMN IF NOT EXISTS activo BOOLEAN NOT NULL DEFAULT true;

-- Manual-payment audit data. Existing columns remain for backward compatibility.
ALTER TABLE pagos ADD COLUMN IF NOT EXISTS metodo_pago TEXT;
ALTER TABLE pagos ADD COLUMN IF NOT EXISTS referencia TEXT;
ALTER TABLE pagos ADD COLUMN IF NOT EXISTS aprobado_por UUID REFERENCES usuarios(id) ON DELETE SET NULL;
ALTER TABLE pagos ADD COLUMN IF NOT EXISTS fecha_pago TIMESTAMPTZ;

-- Reservation metadata for cancellation/reference workflows.
ALTER TABLE reservas ADD COLUMN IF NOT EXISTS cancelada_por UUID REFERENCES usuarios(id) ON DELETE SET NULL;
ALTER TABLE reservas ADD COLUMN IF NOT EXISTS foto_referencia TEXT;
ALTER TABLE reservas ADD COLUMN IF NOT EXISTS notas_cliente TEXT;

-- Notification display fields are optional because payload remains supported.
ALTER TABLE notificaciones ADD COLUMN IF NOT EXISTS titulo TEXT;
ALTER TABLE notificaciones ADD COLUMN IF NOT EXISTS mensaje TEXT;

-- A reservation can be reviewed at most once.
CREATE UNIQUE INDEX IF NOT EXISTS uq_valoraciones_reserva ON valoraciones(reserva_id);

-- Useful integrity indexes.
CREATE INDEX IF NOT EXISTS idx_reservas_profesional_estado ON reservas(profesional_id, estado);
CREATE INDEX IF NOT EXISTS idx_reservas_cliente_estado ON reservas(cliente_id, estado);
CREATE INDEX IF NOT EXISTS idx_disponibilidad_estado ON disponibilidad(perfil_id, fecha, estado);
