import { Request, Response } from 'express';
import * as directoryService from '../services/directoryService';

export async function listProvinciasHandler(req: Request, res: Response) {
  try {
    const provincias = await directoryService.listProvincias();
    res.json(provincias);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function listMunicipiosHandler(req: Request, res: Response) {
  const { provincia_id } = req.params;
  if (!provincia_id) return res.status(400).json({ error: 'provincia_id required' });

  try {
    const municipios = await directoryService.listMunicipios(provincia_id);
    res.json(municipios);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function listCategoriasHandler(req: Request, res: Response) {
  try {
    const categorias = await directoryService.listCategorias();
    res.json(categorias);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function searchProfessionalsHandler(req: Request, res: Response) {
  const { provincia_id, municipio_id, categoria_id, limit, offset } = req.query;

  try {
    const professionals = await directoryService.searchProfessionals({
      provinciaId: provincia_id as string,
      municipioId: municipio_id as string,
      categoriaId: categoria_id as string,
      limit: limit ? parseInt(limit as string) : 20,
      offset: offset ? parseInt(offset as string) : 0
    });

    const total = await directoryService.countSearchResults({
      provinciaId: provincia_id as string,
      municipioId: municipio_id as string,
      categoriaId: categoria_id as string
    });

    res.json({ professionals, total });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}
