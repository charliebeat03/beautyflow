import { Request, Response } from 'express';
import * as ratingsService from '../services/ratingsService';
import { createRatingSchema, updateRatingSchema } from '../schemas/rating.schema';

export async function createRatingHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success:false, message:'Not authenticated' });
  const parsed=createRatingSchema.safeParse(req.body);
  if(!parsed.success) return res.status(400).json({error:parsed.error.message});
  try { const rating=await ratingsService.createRating(user.id,parsed.data.profesional_id,parsed.data.reserva_id,parsed.data.puntuacion,parsed.data.comentario); res.status(201).json(rating); }
  catch(err:any){res.status(400).json({error:err.message});}
}
export async function getRatingHandler(req: Request, res: Response) {
  const user=req.user; if(!user)return res.status(401).json({message:'Not authenticated'});
  try { const rating=await ratingsService.getRatingById(req.params.id); if(!rating)return res.status(404).json({error:'Rating not found'}); if(user.rol_nombre!=='SUPERADMIN'&&rating.cliente_id!==user.id&&rating.profesional_id!==user.id)return res.status(403).json({error:'Forbidden'}); res.json(rating); } catch(err:any){res.status(400).json({error:err.message});}
}

export async function listRatingsHandler(req: Request, res: Response) {
  const { profesional_id } = req.params;
  
  if (!profesional_id) return res.status(400).json({ error: 'profesional_id required' });

  try {
    const ratings = await ratingsService.listRatingsForProfessional(profesional_id);
    res.json(ratings);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function getProfessionalStatsByProfileHandler(req: Request, res: Response) {
  try { const stats=await ratingsService.getProfessionalStatsByProfile(req.params.perfil_id); res.json(stats); } catch(err:any){res.status(400).json({error:err.message});}
}

export async function getProfessionalStatsHandler(req: Request, res: Response) {
  const { profesional_id } = req.params;
  
  if (!profesional_id) return res.status(400).json({ error: 'profesional_id required' });

  try {
    const stats = await ratingsService.getProfessionalStats(profesional_id);
    res.json(stats);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function updateRatingHandler(req: Request, res: Response) {
  const user=req.user;
  if(!user) return res.status(401).json({success:false,message:'Not authenticated'});
  const parsed=updateRatingSchema.safeParse(req.body);
  if(!parsed.success) return res.status(400).json({error:parsed.error.message});
  try { const rating=await ratingsService.updateRating(req.params.id,user.id,parsed.data.puntuacion,parsed.data.comentario); if(!rating)return res.status(404).json({error:'Rating not found'}); res.json(rating); }
  catch(err:any){res.status(400).json({error:err.message});}
}
