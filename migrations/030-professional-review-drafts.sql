-- 030: professional review requests remain drafts until explicitly submitted.
ALTER TABLE solicitudes_profesional
  DROP CONSTRAINT IF EXISTS solicitudes_profesional_estado_check;

ALTER TABLE solicitudes_profesional
  ADD CONSTRAINT solicitudes_profesional_estado_check
  CHECK (estado IN ('BORRADOR','PENDIENTE','APROBADA','RECHAZADA'));

CREATE INDEX IF NOT EXISTS idx_solicitudes_profesional_draft
  ON solicitudes_profesional(usuario_id, updated_at DESC)
  WHERE estado='BORRADOR';
