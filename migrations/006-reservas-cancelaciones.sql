-- Migration 006: Reservas y reglas de cancelación
CREATE TABLE IF NOT EXISTS reservas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cliente_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  profesional_id UUID REFERENCES usuarios(id) ON DELETE CASCADE,
  servicio_id UUID REFERENCES servicios(id) ON DELETE SET NULL,
  disponibilidad_id UUID REFERENCES disponibilidad(id) ON DELETE SET NULL,
  estado TEXT DEFAULT 'CONFIRMADA',
  notas TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  cancelled_at TIMESTAMPTZ
);

-- Ensure a disponibilidad slot can be reserved only once (application-level + DB index helps)
CREATE UNIQUE INDEX IF NOT EXISTS uq_reservas_disponibilidad ON reservas(disponibilidad_id);

CREATE INDEX IF NOT EXISTS idx_reservas_profesional ON reservas(profesional_id);
CREATE INDEX IF NOT EXISTS idx_reservas_cliente ON reservas(cliente_id);
