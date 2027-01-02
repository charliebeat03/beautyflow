import { Request, Response } from 'express';
import * as service from '../services/professionalRequestService';
import { professionalRequestSchema } from '../schemas/professionalRequest.schema';
import { logAction } from '../services/auditService';

export async function createRequestHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  if (user.rol_nombre !== 'CLIENTE') return res.status(403).json({ success: false, message: 'Solo las cuentas CLIENTE pueden solicitar acceso profesional' });
  const parsed=professionalRequestSchema.safeParse(req.body);
  if(!parsed.success)return res.status(400).json({success:false,message:parsed.error.message});
  try {
    const request = await service.createRequest(user.id, parsed.data);
    res.status(201).json({ success: true, data: request });
  } catch (err: any) {
    res.status(err?.code === '23505' ? 409 : 400).json({ success: false, message: err.message });
  }
}

export async function submitMyRequestHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({success:false,message:'Not authenticated'});
  if (user.rol_nombre !== 'PROFESIONAL') return res.status(403).json({success:false,message:'Solo profesionales pueden enviar su perfil a revisión.'});
  try {
    const request = await service.submitMyRequest(user.id);
    await logAction(user.id,'PROFESSIONAL_PROFILE_SUBMITTED',{request_id:request.id});
    return res.json({success:true,data:request});
  } catch (err:any) {
    return res.status(400).json({success:false,message:err?.message||'No se pudo enviar a revisión.'});
  }
}

export async function getMyRequestHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  const request = await service.getMyPendingRequest(user.id);
  if (!request) return res.status(404).json({ success: false, message: 'No professional request found' });
  res.json({ success: true, data: request });
}

function requireSuperAdmin(req: Request, res: Response) {
  if (!req.user) { res.status(401).json({ success: false, message: 'Not authenticated' }); return false; }
  if (req.user.rol_nombre !== 'SUPERADMIN') { res.status(403).json({ success: false, message: 'Forbidden' }); return false; }
  return true;
}

export async function listPendingRequestsHandler(req: Request, res: Response) {
  if (!requireSuperAdmin(req, res)) return;
  const limit = Math.min(Math.max(Number(req.query.limit ?? 100) || 100, 1), 100);
  const offset = Math.max(Number(req.query.offset ?? 0) || 0, 0);
  res.json(await service.listPendingRequests(limit, offset));
}

export async function approveRequestHandler(req: Request, res: Response) {
  if (!requireSuperAdmin(req, res)) return;
  try {
    const profile = await service.approveRequest(req.params.id, req.user!.id);
    if (!profile) return res.status(404).json({ success: false, message: 'Request not found or already processed' });
    await logAction(req.user!.id,'PROFESSIONAL_REQUEST_APPROVED',{request_id:req.params.id,perfil_id:profile?.id});
    res.json({ success: true, data: profile });
  } catch (err: any) { res.status(400).json({ success: false, message: err.message }); }
}

export async function rejectRequestHandler(req: Request, res: Response) {
  if (!requireSuperAdmin(req, res)) return;
  try {
    const request = await service.rejectRequest(req.params.id, req.user!.id, req.body?.motivo);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found or already processed' });
    await logAction(req.user!.id,'PROFESSIONAL_REQUEST_REJECTED',{request_id:req.params.id,motivo:req.body?.motivo||null});
    res.json({ success: true, data: request });
  } catch (err: any) { res.status(400).json({ success: false, message: err.message }); }
}
