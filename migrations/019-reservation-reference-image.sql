-- Persist optional customer reference images attached to a booking.
ALTER TABLE reservas
  ADD COLUMN IF NOT EXISTS foto_referencia TEXT;

COMMENT ON COLUMN reservas.foto_referencia IS
  'Optional URL of the reference image supplied by the customer when booking.';
