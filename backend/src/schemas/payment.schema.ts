import { z } from 'zod';
export const createPaymentSchema = z.object({
  suscripcion_id: z.string().uuid(),
  monto: z.coerce.number().positive(),
  proveedor: z.string().trim().min(1).max(80),
  proveedor_id: z.string().trim().max(120).optional(),
  metodo_pago: z.enum(['TRANSFERENCIA','EFECTIVO','OTRO']).optional(),
  referencia: z.string().trim().max(120).optional()
});


export const rejectPaymentSchema = z.object({
  razon: z.string().trim().max(500, 'El motivo no puede superar los 500 caracteres').optional()
});
