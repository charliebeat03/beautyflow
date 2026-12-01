import { query } from '../db/index';

export async function createCatalogItem(perfil_id: string, data: any) {
  const res = await query(
    `INSERT INTO catalogo (perfil_id, titulo, descripcion, precio_estimado, creado_por, created_at, updated_at)
     VALUES ($1,$2,$3,$4,$5, now(), now()) RETURNING *`,
    [perfil_id, data.titulo, data.descripcion || null, data.precio_estimado ?? null, data.creado_por || null]
  );
  return res.rows[0];
}

export async function addImageToCatalog(catalogo_id: string, url: string, orden = 0) {
  const res = await query('INSERT INTO catalogo_imagenes (catalogo_id, url, orden, created_at) VALUES ($1,$2,$3, now()) RETURNING *', [catalogo_id, url, orden]);
  return res.rows[0];
}

export async function listCatalogByProfile(perfil_id: string) {
  const res = await query(`SELECT c.*, COALESCE(json_agg(ci ORDER BY ci.orden, ci.created_at) FILTER (WHERE ci.id IS NOT NULL), '[]'::json) AS imagenes
    FROM catalogo c
    LEFT JOIN catalogo_imagenes ci ON ci.catalogo_id = c.id
    JOIN perfiles_profesionales p ON p.id = c.perfil_id
    WHERE c.perfil_id = $1 AND p.visible = true AND p.estado_publicacion = 'PUBLICADO'
    GROUP BY c.id
    ORDER BY c.created_at DESC`, [perfil_id]);
  return res.rows;
}

export async function findCatalogById(id: string) {
  const res = await query('SELECT * FROM catalogo WHERE id = $1 LIMIT 1', [id]);
  return res.rows[0];
}
