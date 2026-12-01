-- Migration 007: Iteraciones 8-15
-- 8: Disponibilidad Dinámica enhacements (disponibilidad exists)
-- 9: Favoritos
CREATE TABLE IF NOT EXISTS favoritos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID REFERENCES usuarios(id) ON DELETE CASCADE,
  perfil_id UUID REFERENCES perfiles_profesionales(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (usuario_id, perfil_id)
);

-- 10: Valoraciones / Reviews
CREATE TABLE IF NOT EXISTS valoraciones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reserva_id UUID REFERENCES reservas(id) ON DELETE CASCADE,
  cliente_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  profesional_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  puntuacion INT CHECK (puntuacion >= 1 AND puntuacion <= 5),
  comentario TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_valoraciones_profesional ON valoraciones(profesional_id);

-- 11: Notificaciones
CREATE TABLE IF NOT EXISTS notificaciones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID REFERENCES usuarios(id) ON DELETE CASCADE,
  tipo TEXT,
  payload JSONB,
  leido BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notificaciones_usuario ON notificaciones(usuario_id);

-- 12: Directorio (ubicaciones y categorías base)
CREATE TABLE IF NOT EXISTS provincias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS municipios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provincia_id UUID REFERENCES provincias(id) ON DELETE CASCADE,
  nombre TEXT NOT NULL
);

-- NOTA: categorias_profesionales ya existe desde 003-create-profiles.sql
-- No redefinir aquí. Agregar 'slug' via migración 007b si es necesario.

-- 13: Suscripciones y planes
CREATE TABLE IF NOT EXISTS planes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL UNIQUE,
  descripcion TEXT,
  precio_monthly NUMERIC DEFAULT 0,
  beneficios JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS suscripciones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID REFERENCES usuarios(id) ON DELETE CASCADE,
  plan_id UUID REFERENCES planes(id) ON DELETE SET NULL,
  estado TEXT DEFAULT 'ACTIVE',
  inicio TIMESTAMPTZ,
  vence TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- seed plans
INSERT INTO planes (nombre, descripcion, precio_monthly) VALUES ('FREE','Plan gratuito', 0) ON CONFLICT (nombre) DO NOTHING;
INSERT INTO planes (nombre, descripcion, precio_monthly) VALUES ('PRO','Plan Profesional', 19.99) ON CONFLICT (nombre) DO NOTHING;
INSERT INTO planes (nombre, descripcion, precio_monthly) VALUES ('PRO_PLUS','Plan Profesional Plus', 49.99) ON CONFLICT (nombre) DO NOTHING;

-- 14: Pagos
CREATE TABLE IF NOT EXISTS pagos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  suscripcion_id UUID REFERENCES suscripciones(id) ON DELETE SET NULL,
  monto NUMERIC,
  moneda TEXT DEFAULT 'EUR',
  proveedor TEXT,
  proveedor_id TEXT,
  estado TEXT,
  creado_en TIMESTAMPTZ DEFAULT now()
);

-- 15: Auditoría / logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  accion TEXT,
  meta JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Safety indexes
CREATE INDEX IF NOT EXISTS idx_favoritos_usuario ON favoritos(usuario_id);
CREATE INDEX IF NOT EXISTS idx_reservas_disponibilidad_safe ON reservas(disponibilidad_id);
