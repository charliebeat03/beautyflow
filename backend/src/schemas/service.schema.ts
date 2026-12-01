import {z} from 'zod';
export const createServiceSchema=z.object({nombre:z.string().trim().min(1).max(120),descripcion:z.string().trim().max(1000).optional(),precio_base:z.coerce.number().nonnegative().max(100000000).optional(),duracion_minutos:z.coerce.number().int().positive().max(1440).optional(),activo:z.boolean().optional(),perfil_id:z.string().uuid().optional()});
export const updateServiceSchema=createServiceSchema.partial();
