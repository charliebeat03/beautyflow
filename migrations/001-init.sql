-- INIT DB for BeautyFlow (roles, usuarios, refresh_tokens)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- roles
CREATE TABLE IF NOT EXISTS roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL UNIQUE,
  descripcion TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

INSERT INTO roles (nombre, descripcion)
VALUES
('SUPERADMIN','Superadmin'),
('PROFESIONAL','Profesional'),
('CLIENTE','Cliente'),
('TESTER','Tester')
ON CONFLICT (nombre) DO NOTHING;

-- usuarios
CREATE TABLE IF NOT EXISTS usuarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rol_id UUID REFERENCES roles(id),
  nombre TEXT,
  apellido TEXT,
  email TEXT UNIQUE NOT NULL,
  telefono TEXT,
  password_hash TEXT,
  foto_perfil TEXT,
  activo BOOLEAN DEFAULT true,
  email_verificado BOOLEAN DEFAULT false,
  ultimo_acceso TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_usuarios_email ON usuarios(email);

-- refresh_tokens
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID REFERENCES usuarios(id) ON DELETE CASCADE,
  token TEXT NOT NULL,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);
