-- BeautyFlow 023: tester overlay, notification idempotency and billing guardrails.
-- Tester status is an overlay: usuarios.rol_id remains the user's base CLIENTE/PROFESIONAL role.
CREATE TABLE IF NOT EXISTS public.tester_access (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL UNIQUE REFERENCES public.usuarios(id) ON DELETE CASCADE,
  activo BOOLEAN NOT NULL DEFAULT true,
  asignado_por UUID REFERENCES public.usuarios(id) ON DELETE SET NULL,
  fecha_fin TIMESTAMPTZ,
  motivo TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (fecha_fin IS NULL OR fecha_fin > created_at)
);
CREATE INDEX IF NOT EXISTS idx_tester_access_active_expiry
  ON public.tester_access (activo, fecha_fin) WHERE activo = true;
CREATE INDEX IF NOT EXISTS idx_tester_access_assigned_by
  ON public.tester_access (asignado_por);

ALTER TABLE public.notificaciones ADD COLUMN IF NOT EXISTS event_key TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS uq_notificaciones_event_key
  ON public.notificaciones (event_key) WHERE event_key IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_notificaciones_usuario_unread_created
  ON public.notificaciones (usuario_id, leido, created_at DESC);

-- A second line of defence beyond the row lock used by paymentService.
-- The live audit confirmed there are no duplicate pending payments before applying this index.
CREATE UNIQUE INDEX IF NOT EXISTS uq_pagos_one_pending_per_subscription
  ON public.pagos (suscripcion_id)
  WHERE estado = 'PENDIENTE' AND suscripcion_id IS NOT NULL;

ALTER TABLE public.tester_access ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.tester_access FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tester_access TO service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON TABLES FROM anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO service_role;
