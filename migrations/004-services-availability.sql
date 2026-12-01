-- Create servicios and disponibilidad tables

CREATE TABLE IF NOT EXISTS servicios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  perfil_id UUID NOT NULL,
  nombre TEXT NOT NULL,
  descripcion TEXT,
  precio_base NUMERIC(10,2),
  duracion_minutos INT,
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT fk_servicio_perfil FOREIGN KEY (perfil_id) REFERENCES perfiles_profesionales(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_servicios_perfil ON servicios(perfil_id);

-- disponibilidad table
CREATE TABLE IF NOT EXISTS disponibilidad (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  perfil_id UUID NOT NULL,
  fecha DATE NOT NULL,
  hora_inicio TIME NOT NULL,
  hora_fin TIME NOT NULL,
  estado TEXT NOT NULL DEFAULT 'DISPONIBLE',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT fk_disponibilidad_perfil FOREIGN KEY (perfil_id) REFERENCES perfiles_profesionales(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_disponibilidad_perfil_fecha ON disponibilidad(perfil_id, fecha);

-- Unique constraint for reserved slots will be enforced at reservations creation (DB constraint recommended later)
