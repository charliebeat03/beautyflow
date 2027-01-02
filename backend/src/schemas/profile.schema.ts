import {z} from 'zod';
const text=(max:number)=>z.string().trim().max(max);
export const createProfileSchema=z.object({
 nombre_negocio:text(120).min(1),descripcion:text(1000).optional(),categoria_id:z.string().uuid().optional(),municipio_id:z.string().uuid().optional(),whatsapp:text(30).optional(),direccion_referencia:text(250).optional(),instagram:text(120).optional(),anios_experiencia:z.number().int().min(0).max(80).optional(),modalidad_servicio:z.enum(['LOCAL','DOMICILIO','AMBOS']).optional(),foto_portada:z.string().url().max(2048).optional(),estado_publicacion:z.enum(['BORRADOR','PUBLICADO','OCULTO','SUSPENDIDO']).optional(),visible:z.boolean().optional(),slug:z.string().regex(/^[a-z0-9-]{2,100}$/).optional()
});
export const updateProfileSchema=createProfileSchema.partial();
