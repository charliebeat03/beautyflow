import { Request, Response } from 'express';
import * as reservationSvc from '../services/reservationService';
import { createReservationSchema } from '../schemas/reservation.schema';
import { z } from 'zod';

export async function createReservationHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  if (user.rol_nombre !== 'CLIENTE') return res.status(403).json({ success: false, message: 'Solo las cuentas cliente pueden crear reservas' });
  const parsed = createReservationSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: parsed.error.message });
  try {
    const created = await reservationSvc.createReservation({ ...parsed.data, cliente_id: user.id });
    return res.status(201).json(created);
  } catch (err: any) {
    const message = err?.message || 'No se pudo crear la reserva';
    const status = /no está disponible|ya no está disponible|no encontrado|no válido|no pertenece/i.test(message) ? 409 : 400;
    return res.status(status).json({ success: false, message });
  }
}

export async function manageProfessionalReservationHandler(req:Request,res:Response){
 const user=req.user;
 if(!user)return res.status(401).json({success:false,message:'Not authenticated'});
 if(user.rol_nombre!=='PROFESIONAL'&&user.rol_nombre!=='SUPERADMIN')return res.status(403).json({success:false,message:'Solo el profesional puede gestionar esta reserva.'});
 const parsed=z.object({action:z.enum(['ACCEPT','REJECT','RESCHEDULE']),reason:z.string().trim().max(500).optional(),availability_id:z.string().uuid().optional()}).safeParse(req.body);
 if(!parsed.success)return res.status(400).json({success:false,message:'Datos de gestión no válidos.'});
 if(parsed.data.action==='REJECT'&&!parsed.data.reason)return res.status(400).json({success:false,message:'Indica el motivo del rechazo.'});
 try{
  const result=await reservationSvc.manageProfessionalReservation(req.params.id,user.id,parsed.data.action,parsed.data.reason,parsed.data.availability_id);
  return res.json({success:true,data:result});
 }catch(err:any){return res.status(400).json({success:false,message:err?.message||'No se pudo gestionar la reserva.'})}
}

export async function getReservationHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  const r = await reservationSvc.findReservationById(req.params.id, user.id);
  if (!r) return res.status(404).json({ error: 'not found' });
  res.json(r);
}

export async function listMyReservationsHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  const role = user.rol_nombre === 'PROFESIONAL' ? 'PROFESIONAL' : 'CLIENTE';
  const items = await reservationSvc.listReservationsForUser(user.id, role);
  res.json(items);
}

export async function cancelReservationHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  const cancelled = await reservationSvc.cancelReservation(req.params.id, user.id);
  if (!cancelled) return res.status(404).json({ error: 'not found' });
  res.json(cancelled);
}
