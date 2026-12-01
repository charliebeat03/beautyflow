-- Migration 007b: Agregar slug a categorias_profesionales
-- Este cambio permite usar slug en queries y maintain consistency

ALTER TABLE categorias_profesionales
  ADD COLUMN IF NOT EXISTS slug TEXT UNIQUE;

-- Generar slugs automáticos si la columna estaba vacía
UPDATE categorias_profesionales
SET slug = LOWER(REPLACE(nombre, ' ', '-'))
WHERE slug IS NULL;

-- Hacer la columna NOT NULL
ALTER TABLE categorias_profesionales
  ALTER COLUMN slug SET NOT NULL;

-- Crear índice para búsquedas por slug
CREATE INDEX IF NOT EXISTS idx_categorias_slug ON categorias_profesionales(slug);
