import { z } from 'zod';

const title = z.string().trim().min(1).max(160);
const description = z.string().trim().max(1000).nullable();
const estimatedPrice = z.preprocess(
  value => value === '' || value === undefined ? undefined : value,
  z.coerce.number().nonnegative().max(100000000).nullable().optional()
);

export const createCatalogSchema = z.object({
  perfil_id: z.string().uuid().optional(),
  titulo: title,
  descripcion: description.optional(),
  precio_estimado: estimatedPrice,
  orden: z.coerce.number().int().min(0).max(999).optional()
});

export const updateCatalogSchema = z.object({
  titulo: title,
  descripcion: description,
  precio_estimado: z.coerce.number().nonnegative().max(100000000).nullable(),
  orden: z.coerce.number().int().min(0).max(999).optional()
});

export const catalogImageSchema = z.object({
  url: z.string().url().max(2048),
  orden: z.coerce.number().int().min(0).max(999).optional()
});
