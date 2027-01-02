import { Request, Response } from 'express';
import * as availSvc from '../services/availabilityService';
import { createAvailabilitySchema, updateAvailabilitySchema } from '../schemas/availability.schema';

function canManageProfile(user: Express.AuthenticatedUser, perfilId: string) {
  return user.rol_nombre === 'SUPERADMIN' || user.perfil_id === perfilId;
}

export async function createAvailabilityHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  const parsed = createAvailabilitySchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.errors });
  if (!canManageProfile(user, parsed.data.perfil_id)) return res.status(403).json({ error: 'forbidden' });
  if (parsed.data.estado === 'RESERVADO') return res.status(400).json({ error: 'RESERVADO lo gestiona el sistema al crear una reserva' });
  try {
    const created = await availSvc.createAvailability(parsed.data);
    res.status(201).json(created);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function listAvailabilityHandler(req: Request, res: Response) {
  const items = await availSvc.getAvailabilityByProfile(req.params.perfilId, req.query.fecha as string | undefined);
  res.json(items);
}

export async function updateAvailabilityHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  const existing = await availSvc.getAvailabilityById(req.params.id);
  if (!existing) return res.status(404).json({ error: 'not found' });
  if (!canManageProfile(user, existing.perfil_id)) return res.status(403).json({ error: 'forbidden' });
  if (existing.estado === 'RESERVADO') return res.status(409).json({ error: 'No puedes modificar un horario reservado' });
  const parsed = updateAvailabilitySchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.errors });
  if (parsed.data.perfil_id && parsed.data.perfil_id !== existing.perfil_id) return res.status(400).json({ error: 'perfil_id cannot be changed' });
  if (parsed.data.estado === 'RESERVADO') return res.status(400).json({ error: 'RESERVADO lo gestiona el sistema al crear una reserva' });
  const { perfil_id: _ignored, ...updates } = parsed.data;
  try {
    const updated = await availSvc.updateAvailability(req.params.id, updates);
    if (!updated) return res.status(404).json({ error: 'not found' });
    res.json(updated);
  } catch (err: any) {
    const message = err?.message || 'No se pudo actualizar el horario';
    const status = /reservado|solapa/i.test(message) ? 409 : 400;
    res.status(status).json({ error: message });
  }
}

export async function deleteAvailabilityHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  const existing = await availSvc.getAvailabilityById(req.params.id);
  if (!existing) return res.status(404).json({ error: 'not found' });
  if (!canManageProfile(user, existing.perfil_id)) return res.status(403).json({ error: 'forbidden' });
  const ok = await availSvc.deleteAvailability(req.params.id);
  res.json({ ok });
}

export async function listMyAvailabilityHandler(req:Request,res:Response){
 const user=req.user;
 if(!user)return res.status(401).json({success:false,message:'Not authenticated'});
 if(!canManageProfile(user,req.params.perfilId))return res.status(403).json({error:'forbidden'});
 const items=await availSvc.getAvailabilityByProfileForOwner(req.params.perfilId,req.query.fecha as string|undefined);
 return res.json(items);
}
export async function listWeeklyScheduleHandler(req:Request,res:Response){
 const user=req.user;
 if(!user)return res.status(401).json({success:false,message:'Not authenticated'});
 if(!canManageProfile(user,req.params.perfilId))return res.status(403).json({error:'forbidden'});
 return res.json(await availSvc.listWeeklySchedule(req.params.perfilId));
}
export async function saveWeeklyScheduleHandler(req:Request,res:Response){
 const user=req.user;
 if(!user)return res.status(401).json({success:false,message:'Not authenticated'});
 if(!canManageProfile(user,req.params.perfilId))return res.status(403).json({error:'forbidden'});
 const entries=req.body?.entries;
 if(!Array.isArray(entries)||entries.length>28)return res.status(400).json({error:'La agenda semanal no es válida.'});
 for(const item of entries){
  if(!Number.isInteger(item.dia_semana)||item.dia_semana<0||item.dia_semana>6||typeof item.hora_inicio!=='string'||typeof item.hora_fin!=='string'||item.hora_inicio>=item.hora_fin||!Number.isInteger(item.duracion_slot_minutos)||item.duracion_slot_minutos<15||item.duracion_slot_minutos>240)return res.status(400).json({error:'Revisa los días, las horas y la duración de cada cita.'});
 }
 try{return res.json({success:true,data:await availSvc.saveWeeklySchedule(req.params.perfilId,entries)});}
 catch(err:any){return res.status(400).json({error:err?.message||'No se pudo guardar la agenda semanal.'});}
}
export async function addDayOffHandler(req:Request,res:Response){
 const user=req.user;
 if(!user)return res.status(401).json({success:false,message:'Not authenticated'});
 if(!canManageProfile(user,req.params.perfilId))return res.status(403).json({error:'forbidden'});
 const fecha=String(req.body?.fecha||'');
 if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(fecha))return res.status(400).json({error:'Selecciona una fecha válida.'});
 try{return res.status(201).json(await availSvc.addDayOff(req.params.perfilId,fecha,String(req.body?.nota||'')));}
 catch(err:any){return res.status(409).json({error:err?.message||'No se pudo marcar el día libre.'});}
}
export async function removeDayOffHandler(req:Request,res:Response){
 const user=req.user;
 if(!user)return res.status(401).json({success:false,message:'Not authenticated'});
 if(!canManageProfile(user,req.params.perfilId))return res.status(403).json({error:'forbidden'});
 await availSvc.removeDayOff(req.params.perfilId,req.params.fecha);
 return res.json({success:true});
}
