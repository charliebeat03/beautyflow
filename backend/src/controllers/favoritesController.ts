import { Request, Response } from 'express';
import * as favoritesService from '../services/favoritesService';

export async function addToFavoritesHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  
  const { perfil_id } = req.body;
  if (!perfil_id) return res.status(400).json({ error: 'perfil_id required' });

  try {
    const result = await favoritesService.addToFavorites(user.id, perfil_id);
    res.status(201).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function removeFromFavoritesHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  
  const { perfil_id } = req.params;
  if (!perfil_id) return res.status(400).json({ error: 'perfil_id required' });

  try {
    const result = await favoritesService.removeFromFavorites(user.id, perfil_id);
    if (!result) return res.status(404).json({ error: 'Favorite not found' });
    res.json({ success: true });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function listMyFavoritesHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });

  try {
    const favorites = await favoritesService.listUserFavorites(user.id);
    res.json(favorites);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function checkFavoriteHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });

  const { perfil_id } = req.params;
  if (!perfil_id) return res.status(400).json({ error: 'perfil_id required' });

  try {
    const isFav = await favoritesService.isFavorite(user.id, perfil_id);
    res.json({ is_favorite: isFav });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function getFavoritesCountHandler(req: Request, res: Response) {
  const { perfil_id } = req.params;
  if (!perfil_id) return res.status(400).json({ error: 'perfil_id required' });

  try {
    const count = await favoritesService.getFavoritesCount(perfil_id);
    res.json({ count });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}
