import { Request, Response } from 'express';
import * as serviceSvc from '../services/servicesService';
import { createServiceSchema, updateServiceSchema } from '../schemas/service.schema';

function canManageProfile(user: Express.AuthenticatedUser, perfilId: string) {
  return user.rol_nombre === 'SUPERADMIN' || user.perfil_id === perfilId;
}

export async function createServiceHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  if (user.rol_nombre !== 'PROFESIONAL' && user.rol_nombre !== 'SUPERADMIN') return res.status(403).json({ error: 'forbidden' });
  const parsed = createServiceSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.errors });
  const perfil_id = parsed.data.perfil_id || user.perfil_id;
  if (!perfil_id) return res.status(400).json({ error: 'perfil_id required' });
  if (!canManageProfile(user, perfil_id)) return res.status(403).json({ error: 'forbidden' });
  const created = await serviceSvc.createService(perfil_id, parsed.data);
  res.status(201).json(created);
}

export async function listServicesHandler(req: Request, res: Response) {
  const items = await serviceSvc.listServicesByProfile(req.params.perfilId);
  res.json(items);
}

export async function updateServiceHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  const parsed = updateServiceSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.errors });
  const existing = await serviceSvc.findServiceById(req.params.id);
  if (!existing) return res.status(404).json({ error: 'not found' });
  if (!canManageProfile(user, existing.perfil_id)) return res.status(403).json({ error: 'forbidden' });
  const { perfil_id: _ignored, ...updates } = parsed.data;
  const updated = await serviceSvc.updateService(req.params.id, updates);
  res.json(updated);
}

export async function deactivateServiceHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  const existing = await serviceSvc.findServiceById(req.params.id);
  if (!existing) return res.status(404).json({ error: 'not found' });
  if (!canManageProfile(user, existing.perfil_id)) return res.status(403).json({ error: 'forbidden' });
  res.json(await serviceSvc.deactivateService(req.params.id));
}

export async function getPublicServiceHandler(req: Request, res: Response) {
  const service = await serviceSvc.getPublicServiceById(req.params.id);
  if (!service) return res.status(404).json({ error: 'not found' });
  res.json(service);
}
