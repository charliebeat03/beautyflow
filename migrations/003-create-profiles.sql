-- Create categorias_profesionales and perfiles_profesionales

-- categorias_profesionales
CREATE TABLE IF NOT EXISTS categorias_profesionales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  descripcion TEXT,
  activa BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT uq_categorias_profesionales_nombre UNIQUE (nombre)
);

INSERT INTO categorias_profesionales (nombre, descripcion)
VALUES ('Manicurista', 'Profesional de uñas - Manicurista')
ON CONFLICT (nombre) DO NOTHING;

-- perfiles_profesionales
CREATE TABLE IF NOT EXISTS perfiles_profesionales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL,
  categoria_id UUID,
  municipio_id UUID,
  slug TEXT UNIQUE,
  nombre_negocio TEXT,
  descripcion TEXT,
  whatsapp TEXT,
  direccion_referencia TEXT,
  foto_portada TEXT,
  estado_publicacion TEXT,
  visible BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT fk_perfil_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  CONSTRAINT fk_perfil_categoria FOREIGN KEY (categoria_id) REFERENCES categorias_profesionales(id)
);

-- Ensure one profile per usuario
CREATE UNIQUE INDEX IF NOT EXISTS idx_perfiles_usuario_id_unique ON perfiles_profesionales(usuario_id);

-- Indexes for search
CREATE INDEX IF NOT EXISTS idx_perfiles_categoria ON perfiles_profesionales(categoria_id);
CREATE INDEX IF NOT EXISTS idx_perfiles_municipio ON perfiles_profesionales(municipio_id);
