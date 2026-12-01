-- Migration 005: Catálogo y imágenes de catálogo
CREATE TABLE IF NOT EXISTS catalogo (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  perfil_id UUID REFERENCES perfiles_profesionales(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL,
  descripcion TEXT,
  precio_estimado NUMERIC,
  creado_por UUID REFERENCES usuarios(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS catalogo_imagenes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  catalogo_id UUID REFERENCES catalogo(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  orden INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Performance indexes
CREATE INDEX IF NOT EXISTS idx_catalogo_perfil ON catalogo(perfil_id);
CREATE INDEX IF NOT EXISTS idx_catalogo_imagenes_catalogo ON catalogo_imagenes(catalogo_id);
