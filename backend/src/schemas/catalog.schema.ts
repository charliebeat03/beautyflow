import {z} from 'zod';
export const createCatalogSchema=z.object({perfil_id:z.string().uuid().optional(),titulo:z.string().trim().min(1).max(160),descripcion:z.string().trim().max(1000).optional(),precio_estimado:z.coerce.number().nonnegative().max(100000000).optional()});
export const catalogImageSchema=z.object({url:z.string().url().max(2048),orden:z.coerce.number().int().min(0).max(999).optional()});
