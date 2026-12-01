import { z } from 'zod';
export const createReservationSchema = z.object({
  perfil_id: z.string().uuid(),
  servicio_id: z.string().uuid().nullable().optional(),
  disponibilidad_id: z.string().uuid(),
  notas: z.string().trim().max(500).optional(),
  foto_referencia: z.string().url().max(2048).optional()
});
