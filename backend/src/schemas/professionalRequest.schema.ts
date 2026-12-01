import {z} from 'zod';
export const professionalRequestSchema=z.object({
 nombre_negocio:z.string().trim().min(1).max(120),
 descripcion:z.string().trim().max(1000).optional(),
 whatsapp:z.string().trim().max(30).optional(),
 categoria_id:z.string().uuid().optional(),
 municipio_id:z.string().uuid().optional()
});
