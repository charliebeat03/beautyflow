import { Request, Response } from 'express';
import * as profileService from '../services/profileService';
import { createProfileSchema, updateProfileSchema } from '../schemas/profile.schema';
import { deleteStoredImage } from './mediaController';

function slugify(text: string) {
  return text
    .toString()
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

export async function createProfile(req: Request, res: Response) {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
    if (user.rol_nombre !== 'PROFESIONAL' && user.rol_nombre !== 'SUPERADMIN') {
      return res.status(403).json({ success: false, message: 'Debes solicitar y obtener aprobación para crear un perfil profesional' });
    }

    const parse = createProfileSchema.safeParse(req.body);
    if (!parse.success) return res.status(400).json({ success: false, message: parse.error.message });

    const data = parse.data;
    if (!data.slug && data.nombre_negocio) data.slug = slugify(data.nombre_negocio);

    const profile = await profileService.createProfile(user.id, data);
    return res.status(201).json({ success: true, data: profile });
  } catch (err: any) {
    const status = /duplicate|unique|already exists/i.test(err?.message || '') ? 409 : 500;
    return res.status(status).json({ success: false, message: status === 409 ? 'El perfil o slug ya existe' : (err.message || 'Server error') });
  }
}

export async function getMyProfile(req: Request,res: Response){
  const user=req.user; if(!user)return res.status(401).json({success:false,message:'Not authenticated'});
  if(!user.perfil_id)return res.status(404).json({success:false,message:'Professional profile not found'});
  const profile=await profileService.findProfileById(user.perfil_id); if(!profile)return res.status(404).json({success:false,message:'Professional profile not found'});
  return res.json({success:true,data:profile});
}

export async function getProfileById(req: Request, res: Response) {
  try {
    const id = req.params.id;
    const profile = await profileService.findPublicProfileById(id);
    if (!profile) return res.status(404).json({ success: false, message: 'Not found' });
    return res.json({ success: true, data: profile });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message || 'Server error' });
  }
}

export async function getProfileBySlug(req: Request, res: Response) {
  try {
    const slug = req.params.slug;
    const profile = await profileService.findProfileBySlug(slug);
    if (!profile) return res.status(404).json({ success: false, message: 'Not found' });
    return res.json({ success: true, data: profile });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message || 'Server error' });
  }
}

export async function updateProfile(req: Request, res: Response) {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });

    const id = req.params.id;
    // Ensure user owns the profile or is SUPERADMIN
    const profile = await profileService.findProfileById(id);
    if (!profile) return res.status(404).json({ success: false, message: 'Not found' });
    if (profile.usuario_id !== user.id && user.rol_nombre !== 'SUPERADMIN') {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const parse = updateProfileSchema.safeParse(req.body);
    if (!parse.success) return res.status(400).json({ success: false, message: parse.error.message });

    const updates = { ...parse.data };
    if (user.rol_nombre !== 'SUPERADMIN') { delete (updates as any).estado_publicacion; delete (updates as any).visible; }
    const updated = await profileService.updateProfile(id, updates);
    if(profile.foto_portada&&updates.foto_portada&&profile.foto_portada!==updates.foto_portada){try{await deleteStoredImage(profile.foto_portada,profile.usuario_id)}catch(err){console.warn('Could not remove previous profile cover:',err)}}
    return res.json({ success: true, data: updated });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message || 'Server error' });
  }
}

export async function searchProfiles(req: Request, res: Response) {
  try {
    const { categoria, municipio } = req.query;
    const filters: any = {};
    if (categoria) filters.categoria_id = String(categoria);
    if (municipio) filters.municipio_id = String(municipio);
    const results = await profileService.searchProfiles(filters);
    return res.json({ success: true, data: results });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message || 'Server error' });
  }
}
