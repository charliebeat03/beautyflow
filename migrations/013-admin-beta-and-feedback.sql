-- BeautyFlow 013: documented admin/special-access/tester infrastructure.
CREATE TABLE IF NOT EXISTS beneficios_especiales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  perfil_id UUID NOT NULL REFERENCES perfiles_profesionales(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL CHECK (tipo IN ('TESTER','PROMOCIONAL','INVITADO','EXENTO_PAGO')),
  motivo TEXT,
  fecha_inicio TIMESTAMPTZ NOT NULL DEFAULT now(),
  fecha_fin TIMESTAMPTZ,
  activo BOOLEAN NOT NULL DEFAULT true,
  creado_por UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (fecha_fin IS NULL OR fecha_fin > fecha_inicio)
);
CREATE INDEX IF NOT EXISTS idx_beneficios_perfil_activo ON beneficios_especiales(perfil_id, activo, fecha_fin);

CREATE TABLE IF NOT EXISTS feature_flags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clave TEXT NOT NULL UNIQUE CHECK (clave ~ '^[A-Za-z0-9._-]{1,100}$'),
  nombre TEXT NOT NULL,
  descripcion TEXT,
  habilitada BOOLEAN NOT NULL DEFAULT false,
  beta BOOLEAN NOT NULL DEFAULT true,
  creado_por UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_feature_flags_enabled_beta ON feature_flags(habilitada,beta);

CREATE TABLE IF NOT EXISTS tester_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  feature_key TEXT,
  tipo TEXT NOT NULL DEFAULT 'GENERAL' CHECK (tipo IN ('GENERAL','BUG','IDEA','UX')),
  comentario TEXT NOT NULL CHECK (char_length(trim(comentario)) BETWEEN 1 AND 3000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_tester_feedback_created ON tester_feedback(created_at DESC);

ALTER TABLE planes ADD COLUMN IF NOT EXISTS periodo TEXT NOT NULL DEFAULT 'MENSUAL';
ALTER TABLE planes DROP CONSTRAINT IF EXISTS planes_periodo_check;
ALTER TABLE planes ADD CONSTRAINT planes_periodo_check CHECK (periodo IN ('MENSUAL','TRIMESTRAL','SEMESTRAL','ANUAL','PERSONALIZADO'));
