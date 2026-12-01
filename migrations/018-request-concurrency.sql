CREATE UNIQUE INDEX IF NOT EXISTS uq_professional_request_pending
  ON solicitudes_profesional(usuario_id) WHERE estado='PENDIENTE';
