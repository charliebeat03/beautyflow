import { z } from 'zod';
const time=z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/,'Hora inválida (HH:MM)');
const date=z.string().regex(/^\d{4}-\d{2}-\d{2}$/,'Fecha inválida (YYYY-MM-DD)');
const base=z.object({perfil_id:z.string().uuid(),fecha:date,hora_inicio:time,hora_fin:time,estado:z.enum(['DISPONIBLE','RESERVADO','BLOQUEADO']).optional()});
export const createAvailabilitySchema=base.superRefine((v,ctx)=>{if(v.hora_inicio>=v.hora_fin)ctx.addIssue({code:z.ZodIssueCode.custom,path:['hora_fin'],message:'La hora de fin debe ser posterior a la hora de inicio'});const today=new Date();const localToday=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);if(v.fecha<localToday)ctx.addIssue({code:z.ZodIssueCode.custom,path:['fecha'],message:'No puedes crear disponibilidad en una fecha pasada'});});
export const updateAvailabilitySchema=base.partial().superRefine((v,ctx)=>{if(v.hora_inicio&&v.hora_fin&&v.hora_inicio>=v.hora_fin)ctx.addIssue({code:z.ZodIssueCode.custom,path:['hora_fin'],message:'La hora de fin debe ser posterior a la hora de inicio'});});
