import { query } from '../db/index';

export async function addToFavorites(userId: string, perfilId: string) {
  const res = await query(
    `INSERT INTO favoritos (usuario_id, perfil_id, created_at)
     SELECT $1, p.id, now() FROM perfiles_profesionales p
     JOIN usuarios u ON u.id = p.usuario_id
     WHERE p.id = $2 AND p.visible = true AND u.activo = true AND u.deleted_at IS NULL
     ON CONFLICT (usuario_id, perfil_id) DO NOTHING
     RETURNING *`,
    [userId, perfilId]
  );
  return res.rows[0];
}

export async function removeFromFavorites(userId: string, perfilId: string) {
  const res = await query(
    'DELETE FROM favoritos WHERE usuario_id = $1 AND perfil_id = $2 RETURNING *',
    [userId, perfilId]
  );
  return res.rows[0];
}

export async function listUserFavorites(userId: string) {
  const res = await query(
    `SELECT f.id, f.perfil_id, f.created_at, p.nombre_negocio, p.descripcion, p.municipio_id, p.categoria_id, p.slug, p.whatsapp, p.foto_portada, m.nombre AS municipio_nombre, pr.nombre AS provincia_nombre
     FROM favoritos f
     JOIN perfiles_profesionales p ON f.perfil_id = p.id
     JOIN usuarios u ON u.id = p.usuario_id
     LEFT JOIN municipios m ON m.id = p.municipio_id
     LEFT JOIN provincias pr ON pr.id = m.provincia_id
     WHERE f.usuario_id = $1 AND p.visible = true AND u.activo = true AND u.deleted_at IS NULL
     ORDER BY f.created_at DESC`,
    [userId]
  );
  return res.rows;
}

export async function isFavorite(userId: string, perfilId: string) {
  const res = await query(
    'SELECT id FROM favoritos WHERE usuario_id = $1 AND perfil_id = $2 LIMIT 1',
    [userId, perfilId]
  );
  return res.rows.length > 0;
}

export async function getFavoritesCount(perfilId: string) {
  const res = await query(
    'SELECT COUNT(*) as count FROM favoritos WHERE perfil_id = $1',
    [perfilId]
  );
  return parseInt(res.rows[0].count);
}
