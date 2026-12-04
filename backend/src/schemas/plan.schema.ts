import { z } from 'zod';

export const planSchema = z.object({
  nombre: z.string().trim().min(2).max(80),
  descripcion: z.string().trim().max(500).optional().nullable(),
  precio_monthly: z.coerce.number().min(0).max(100000000),
  periodo: z.enum(['MENSUAL','TRIMESTRAL','SEMESTRAL','ANUAL','PERSONALIZADO']),
  duracion_dias: z.coerce.number().int().min(1).max(3650),
  descuento_porcentaje: z.coerce.number().min(0).max(100).default(0),
  beneficios: z.array(z.string().trim().min(1).max(200)).max(30).default([]),
  activo: z.boolean().default(true)
});
