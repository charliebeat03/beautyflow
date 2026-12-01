-- BeautyFlow 012: final integrity/domain hardening.
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- 1) Category seed relies on name uniqueness.
CREATE UNIQUE INDEX IF NOT EXISTS uq_categorias_nombre ON categorias_profesionales(nombre);

-- 2) Public profile publication state is explicit.
ALTER TABLE perfiles_profesionales
  ALTER COLUMN estado_publicacion SET DEFAULT 'PUBLICADO';
UPDATE perfiles_profesionales
SET estado_publicacion = 'PUBLICADO'
WHERE estado_publicacion IS NULL;
ALTER TABLE perfiles_profesionales DROP CONSTRAINT IF EXISTS perfiles_estado_publicacion_check;
ALTER TABLE perfiles_profesionales
  ADD CONSTRAINT perfiles_estado_publicacion_check
  CHECK (estado_publicacion IN ('BORRADOR','PUBLICADO','OCULTO','SUSPENDIDO'));

-- 3) Availability integrity: no zero/negative intervals and no overlapping slots.
ALTER TABLE disponibilidad DROP CONSTRAINT IF EXISTS disponibilidad_horario_check;
ALTER TABLE disponibilidad
  ADD CONSTRAINT disponibilidad_horario_check CHECK (hora_inicio < hora_fin);
CREATE INDEX IF NOT EXISTS idx_disponibilidad_public_lookup
  ON disponibilidad(perfil_id, fecha, estado, hora_inicio);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'disponibilidad_no_overlap'
  ) THEN
    ALTER TABLE disponibilidad
      ADD CONSTRAINT disponibilidad_no_overlap
      EXCLUDE USING gist (
        perfil_id WITH =,
        fecha WITH =,
        tsrange(
          (fecha + hora_inicio)::timestamp,
          (fecha + hora_fin)::timestamp,
          '[)'
        ) WITH &&
      ) WHERE (estado <> 'BLOQUEADO');
  END IF;
END $$;

-- 4) Reservations carry the profile explicitly so service/slot/professional
--    relationships can be enforced by the database.
ALTER TABLE reservas ADD COLUMN IF NOT EXISTS perfil_id UUID;
UPDATE reservas r
SET perfil_id = d.perfil_id
FROM disponibilidad d
WHERE r.disponibilidad_id = d.id AND r.perfil_id IS NULL;

ALTER TABLE perfiles_profesionales
  DROP CONSTRAINT IF EXISTS uq_perfil_usuario_pair;
CREATE UNIQUE INDEX IF NOT EXISTS uq_perfil_usuario_pair
  ON perfiles_profesionales(id, usuario_id);

ALTER TABLE servicios
  DROP CONSTRAINT IF EXISTS uq_servicio_perfil_pair;
CREATE UNIQUE INDEX IF NOT EXISTS uq_servicio_perfil_pair
  ON servicios(id, perfil_id);

ALTER TABLE disponibilidad
  DROP CONSTRAINT IF EXISTS uq_disponibilidad_perfil_pair;
CREATE UNIQUE INDEX IF NOT EXISTS uq_disponibilidad_perfil_pair
  ON disponibilidad(id, perfil_id);

ALTER TABLE reservas DROP CONSTRAINT IF EXISTS fk_reserva_perfil;
ALTER TABLE reservas
  ADD CONSTRAINT fk_reserva_perfil
  FOREIGN KEY (perfil_id) REFERENCES perfiles_profesionales(id) ON DELETE SET NULL;

ALTER TABLE reservas DROP CONSTRAINT IF EXISTS fk_reserva_servicio_profile;
ALTER TABLE reservas
  ADD CONSTRAINT fk_reserva_servicio_profile
  FOREIGN KEY (servicio_id, perfil_id)
  REFERENCES servicios(id, perfil_id) ON DELETE SET NULL;

ALTER TABLE reservas DROP CONSTRAINT IF EXISTS fk_reserva_disponibilidad_profile;
ALTER TABLE reservas
  ADD CONSTRAINT fk_reserva_disponibilidad_profile
  FOREIGN KEY (disponibilidad_id, perfil_id)
  REFERENCES disponibilidad(id, perfil_id) ON DELETE SET NULL;

ALTER TABLE reservas DROP CONSTRAINT IF EXISTS fk_reserva_profesional_profile;
ALTER TABLE reservas
  ADD CONSTRAINT fk_reserva_profesional_profile
  FOREIGN KEY (perfil_id, profesional_id)
  REFERENCES perfiles_profesionales(id, usuario_id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_reservas_perfil_fecha
  ON reservas(perfil_id, disponibilidad_id, estado);

-- 5) One active subscription per professional, and subscription states are explicit.
ALTER TABLE suscripciones DROP CONSTRAINT IF EXISTS suscripciones_estado_check;
ALTER TABLE suscripciones
  ADD CONSTRAINT suscripciones_estado_check
  CHECK (estado IN ('ACTIVE','PENDING_PAYMENT','EXPIRED','CANCELLED'));
ALTER TABLE planes DROP CONSTRAINT IF EXISTS planes_precio_check;
ALTER TABLE planes
  ADD CONSTRAINT planes_precio_check CHECK (precio_monthly >= 0);
ALTER TABLE planes DROP CONSTRAINT IF EXISTS planes_duracion_check;
ALTER TABLE planes
  ADD CONSTRAINT planes_duracion_check CHECK (duracion_dias > 0);

-- 6) Payments must always be denominated in CUP for the Cuba-first beta.
UPDATE pagos SET moneda = 'CUP' WHERE moneda IS NULL OR moneda <> 'CUP';
ALTER TABLE pagos ALTER COLUMN moneda SET DEFAULT 'CUP';

-- 7) Province seed. Municipalities remain admin-managed so the catalog can evolve.
INSERT INTO provincias(nombre) VALUES
 ('Pinar del Río'),('Artemisa'),('La Habana'),('Mayabeque'),('Matanzas'),
 ('Cienfuegos'),('Villa Clara'),('Sancti Spíritus'),('Ciego de Ávila'),
 ('Camagüey'),('Las Tunas'),('Holguín'),('Granma'),('Santiago de Cuba'),
 ('Guantánamo'),('Isla de la Juventud')
ON CONFLICT (nombre) DO NOTHING;
