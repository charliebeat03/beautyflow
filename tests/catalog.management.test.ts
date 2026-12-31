import { describe, it, expect } from 'vitest';
import fs from 'fs';
import { createCatalogSchema, updateCatalogSchema } from '../backend/src/schemas/catalog.schema';

const routes = fs.readFileSync('backend/src/routes/catalog.ts', 'utf8');
const controller = fs.readFileSync('backend/src/controllers/catalogController.ts', 'utf8');
const service = fs.readFileSync('backend/src/services/catalogService.ts', 'utf8');
const frontendApi = fs.readFileSync('frontend/src/api.ts', 'utf8');
const catalogPage = fs.readFileSync('frontend/src/pages/Catalog/CatalogManager.tsx', 'utf8');

describe('catalog management contract', () => {
  it('exposes authenticated owner listing and protected update/delete endpoints', () => {
    expect(routes).toContain("router.get('/mine', authMiddleware, professionalAccess, listMyCatalogHandler)");
    expect(routes).toContain("router.put('/:catalogoId', authMiddleware, professionalAccess, updateCatalogHandler)");
    expect(routes).toContain("router.delete('/:catalogoId', authMiddleware, professionalAccess, deleteCatalogHandler)");
    expect(routes).toContain("router.delete('/images/:imageId', authMiddleware, professionalAccess, deleteCatalogImageHandler)");
  });

  it('checks profile ownership before every catalog mutation', () => {
    expect(controller).toContain('function canManageProfile');
    expect(controller).toContain('if (!canManageProfile(user, catalog.perfil_id)) return res.status(403)');
    expect(service).toContain('WHERE id=$1 AND perfil_id=$2');
  });

  it('lets the owner manage unpublished catalog items without exposing them publicly', () => {
    expect(service).toContain("p.visible = true AND p.estado_publicacion = 'PUBLICADO'");
    expect(controller).toContain('listCatalogByProfile(user.perfil_id, false)');
    expect(frontendApi).toContain("get('/api/v1/catalog/mine')");
    expect(catalogPage).toContain('getMyCatalog()');
  });

  it('uses the database field precio_estimado consistently and accepts an empty price', () => {
    expect(createCatalogSchema.safeParse({ titulo: 'French', precio_estimado: null }).success).toBe(true);
    expect(updateCatalogSchema.safeParse({ titulo: 'French', precio_estimado: null, descripcion: null }).success).toBe(true);
    expect(catalogPage).toContain('precio_estimado');
    expect(catalogPage).not.toContain('precio_referencia');
  });

  it('does not expose arbitrary notification creation to the browser', () => {
    expect(frontendApi).not.toContain('createNotification(');
    expect(fs.readFileSync('backend/src/routes/notifications.ts', 'utf8')).not.toContain("router.post(");
  });
});
