import { Request, Response } from 'express';
import * as catalogSvc from '../services/catalogService';
import { deleteStoredImage } from './mediaController';
import { createCatalogSchema, updateCatalogSchema, catalogImageSchema } from '../schemas/catalog.schema';
import { deleteStoredImage } from './mediaController';

function canManageProfile(user: Express.AuthenticatedUser, perfilId: string) {
  return user.rol_nombre === 'SUPERADMIN' || user.perfil_id === perfilId;
}

export async function createCatalogHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  const parsed = createCatalogSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });

  const perfil_id = user.rol_nombre === 'SUPERADMIN'
    ? (parsed.data.perfil_id || user.perfil_id)
    : user.perfil_id;
  if (!perfil_id) return res.status(400).json({ error: 'perfil_id required' });
  if (!canManageProfile(user, perfil_id)) return res.status(403).json({ error: 'forbidden' });

  try {
    const created = await catalogSvc.createCatalogItem(perfil_id, { ...parsed.data, creado_por: user.id });
    return res.status(201).json(created);
  } catch (error) {
    console.error('Catalog creation failed:', error);
    return res.status(500).json({ error: 'No se pudo crear el trabajo del catálogo' });
  }
}

export async function addImageHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  const catalog = await catalogSvc.findCatalogById(req.params.catalogoId);
  if (!catalog) return res.status(404).json({ error: 'Catalog item not found' });
  if (!canManageProfile(user, catalog.perfil_id)) return res.status(403).json({ error: 'forbidden' });

  const parsed = catalogImageSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const parsedUrl = new URL(parsed.data.url);
  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    return res.status(400).json({ error: 'url must be a valid http/https URL' });
  }

  try {
    const img = await catalogSvc.addImageToCatalog(req.params.catalogoId, parsed.data.url, parsed.data.orden || 0);
    return res.status(201).json(img);
  } catch (error) {
    console.error('Catalog image creation failed:', error);
    return res.status(500).json({ error: 'No se pudo añadir la imagen al catálogo' });
  }
}

export async function listCatalogHandler(req: Request, res: Response) {
  const items = await catalogSvc.listCatalogByProfile(req.params.perfilId, true);
  return res.json(items);
}

export async function listMyCatalogHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  if (!user.perfil_id) return res.status(404).json({ error: 'Professional profile not found' });
  const items = await catalogSvc.listCatalogByProfile(user.perfil_id, false);
  return res.json(items);
}

export async function updateCatalogHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  const catalog = await catalogSvc.findCatalogById(req.params.catalogoId);
  if (!catalog) return res.status(404).json({ error: 'Catalog item not found' });
  if (!canManageProfile(user, catalog.perfil_id)) return res.status(403).json({ error: 'forbidden' });

  const parsed = updateCatalogSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  try {
    const updated = await catalogSvc.updateCatalogItem(catalog.id, catalog.perfil_id, parsed.data);
    if (!updated) return res.status(404).json({ error: 'Catalog item not found' });
    return res.json(updated);
  } catch (error) {
    console.error('Catalog update failed:', error);
    return res.status(500).json({ error: 'No se pudo actualizar el trabajo del catálogo' });
  }
}

export async function deleteCatalogHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  const catalog = await catalogSvc.findCatalogById(req.params.catalogoId);
  if (!catalog) return res.status(404).json({ error: 'Catalog item not found' });
  if (!canManageProfile(user, catalog.perfil_id)) return res.status(403).json({ error: 'forbidden' });
  try {
    const images=await catalogSvc.listCatalogImageUrls(catalog.id,catalog.perfil_id);
    for(const image of images)await deleteStoredImage(image.url,image.usuario_id);
    const deleted = await catalogSvc.deleteCatalogItem(catalog.id, catalog.perfil_id);
    if (!deleted) return res.status(404).json({ error: 'Catalog item not found' });
    return res.json({ success: true, id: deleted.id });
  } catch (error) {
    console.error('Catalog deletion failed:', error);
    return res.status(500).json({ error: 'No se pudo eliminar el trabajo del catálogo' });
  }
}

export async function deleteCatalogImageHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  const image = await catalogSvc.getCatalogImageById(req.params.imageId);
  if (!image) return res.status(404).json({ error: 'Catalog image not found' });
  if (!canManageProfile(user, image.perfil_id)) return res.status(403).json({ error: 'forbidden' });
  try{await deleteStoredImage(image.url,image.usuario_id)}catch(err:any){return res.status(502).json({error:err?.message||'No se pudo eliminar la imagen'});}
  try { if(image.url) await deleteStoredImage(image.url,image.owner_id); }
  catch(error){ console.error('Catalog image storage deletion failed:',error); return res.status(502).json({error:'No se pudo eliminar la imagen del almacenamiento'}); }
  const deleted = await catalogSvc.deleteCatalogImage(image.id, image.perfil_id);
  if (!deleted) return res.status(404).json({ error: 'Catalog image not found' });
  return res.json({ success: true, id: deleted.id });
}
