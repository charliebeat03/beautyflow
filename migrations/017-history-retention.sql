-- BeautyFlow 017: preserve reservation/payment history when accounts/profiles are deleted.
ALTER TABLE reservas DROP CONSTRAINT IF EXISTS reservas_profesional_id_fkey;
ALTER TABLE reservas
  ADD CONSTRAINT reservas_profesional_id_fkey
  FOREIGN KEY (profesional_id) REFERENCES usuarios(id) ON DELETE SET NULL;
ALTER TABLE reservas DROP CONSTRAINT IF EXISTS fk_reserva_perfil;
ALTER TABLE reservas
  ADD CONSTRAINT fk_reserva_perfil
  FOREIGN KEY (perfil_id) REFERENCES perfiles_profesionales(id) ON DELETE SET NULL;
ALTER TABLE reservas DROP CONSTRAINT IF EXISTS fk_reserva_profesional_profile;
ALTER TABLE reservas
  ADD CONSTRAINT fk_reserva_profesional_profile
  FOREIGN KEY (perfil_id, profesional_id)
  REFERENCES perfiles_profesionales(id, usuario_id) ON DELETE SET NULL;

ALTER TABLE reservas DROP CONSTRAINT IF EXISTS reservas_cliente_id_fkey;
ALTER TABLE reservas ADD CONSTRAINT reservas_cliente_id_fkey FOREIGN KEY (cliente_id) REFERENCES usuarios(id) ON DELETE SET NULL;
