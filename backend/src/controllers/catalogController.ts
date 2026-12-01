import { Request, Response } from 'express';
import * as catalogSvc from '../services/catalogService';
import { createCatalogSchema, catalogImageSchema } from '../schemas/catalog.schema';

function canManageProfile(user: Express.AuthenticatedUser, perfilId: string) {
  return user.rol_nombre === 'SUPERADMIN' || user.perfil_id === perfilId;
}

export async function createCatalogHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  const parsed=createCatalogSchema.safeParse(req.body); if(!parsed.success)return res.status(400).json({error:parsed.error.message});
  const perfil_id = parsed.data.perfil_id || user.perfil_id;
  if (!perfil_id) return res.status(400).json({ error: 'perfil_id required' });
  if (!canManageProfile(user, perfil_id)) return res.status(403).json({ error: 'forbidden' });
  const created = await catalogSvc.createCatalogItem(perfil_id, { ...parsed.data, creado_por: user.id });
  res.status(201).json(created);
}

export async function addImageHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  const catalogo_id = req.params.catalogoId;
  const catalog = await catalogSvc.findCatalogById(catalogo_id);
  if (!catalog) return res.status(404).json({ error: 'Catalog item not found' });
  if (!canManageProfile(user, catalog.perfil_id)) return res.status(403).json({ error: 'forbidden' });
  const parsed=catalogImageSchema.safeParse(req.body); if(!parsed.success)return res.status(400).json({error:parsed.error.message});
  const parsedUrl=new URL(parsed.data.url); if(!['http:','https:'].includes(parsedUrl.protocol))return res.status(400).json({error:'url must be a valid http/https URL'});
  const img = await catalogSvc.addImageToCatalog(catalogo_id, parsed.data.url, parsed.data.orden||0);
  res.status(201).json(img);
}

export async function listCatalogHandler(req: Request, res: Response) {
  const items = await catalogSvc.listCatalogByProfile(req.params.perfilId);
  res.json(items);
}
