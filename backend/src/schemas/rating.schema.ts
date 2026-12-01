import { z } from 'zod';
export const createRatingSchema = z.object({
  reserva_id: z.string().uuid(),
  profesional_id: z.string().uuid(),
  puntuacion: z.coerce.number().int().min(1).max(5),
  comentario: z.string().trim().max(1000).optional()
});
export const updateRatingSchema = z.object({
  puntuacion: z.coerce.number().int().min(1).max(5).optional(),
  comentario: z.string().trim().max(1000).optional()
}).refine(v=>v.puntuacion!==undefined||v.comentario!==undefined,{message:'No hay cambios para guardar'});
