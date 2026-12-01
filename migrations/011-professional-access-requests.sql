-- BeautyFlow 011: explicit professional access workflow.
-- A normal CLIENTE must request professional access; only SUPERADMIN approves it.
CREATE TABLE IF NOT EXISTS solicitudes_profesional (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  categoria_id UUID REFERENCES categorias_profesionales(id) ON DELETE SET NULL,
  municipio_id UUID REFERENCES municipios(id) ON DELETE SET NULL,
  nombre_negocio TEXT NOT NULL,
  descripcion TEXT,
  whatsapp TEXT,
  estado TEXT NOT NULL DEFAULT 'PENDIENTE',
  motivo_revision TEXT,
  revisado_por UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  revisado_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT solicitudes_profesional_estado_check CHECK (estado IN ('PENDIENTE','APROBADA','RECHAZADA'))
);
CREATE INDEX IF NOT EXISTS idx_solicitudes_profesional_usuario ON solicitudes_profesional(usuario_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_solicitudes_profesional_estado ON solicitudes_profesional(estado, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS uq_solicitud_profesional_pendiente ON solicitudes_profesional(usuario_id) WHERE estado = 'PENDIENTE';
