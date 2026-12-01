import { query } from '../db/index';

export async function createService(perfil_id: string, data: any) {
  const res = await query(
    `INSERT INTO servicios (perfil_id, nombre, descripcion, precio_base, duracion_minutos, activo, created_at, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6, now(), now()) RETURNING *`,
    [perfil_id, data.nombre, data.descripcion || null, data.precio_base ?? null, data.duracion_minutos ?? null, data.activo == null ? true : data.activo]
  );
  return res.rows[0];
}

export async function listServicesByProfile(perfil_id: string) {
  const res = await query(`SELECT s.* FROM servicios s JOIN perfiles_profesionales p ON p.id=s.perfil_id JOIN usuarios u ON u.id=p.usuario_id WHERE s.perfil_id=$1 AND s.activo=true AND p.visible=true AND p.estado_publicacion='PUBLICADO' AND u.activo=true AND u.deleted_at IS NULL ORDER BY s.created_at DESC`, [perfil_id]);
  return res.rows;
}

export async function findServiceById(id: string) {
  const res = await query('SELECT * FROM servicios WHERE id = $1 LIMIT 1', [id]);
  return res.rows[0];
}

export async function updateService(id: string, updates: any) {
  const fields: string[] = [];
  const values: any[] = [];
  let idx = 1;
  const allowedKeys = new Set(['nombre','descripcion','precio_base','duracion_minutos','activo']);
  for (const key of Object.keys(updates)) {
    if (!allowedKeys.has(key)) continue;
    fields.push(`${key} = $${idx}`);
    values.push(updates[key]);
    idx++;
  }
  if (fields.length === 0) return findServiceById(id);
  const sql = `UPDATE servicios SET ${fields.join(', ')}, updated_at = now() WHERE id = $${idx} RETURNING *`;
  values.push(id);
  const res = await query(sql, values);
  return res.rows[0];
}

export async function deactivateService(id: string) {
  const res = await query('UPDATE servicios SET activo = false, updated_at = now() WHERE id = $1 RETURNING *', [id]);
  return res.rows[0];
}

export async function getPublicServiceById(id: string) {
  const res = await query(
    `SELECT s.id,s.perfil_id,s.nombre,s.descripcion,s.precio_base,s.duracion_minutos,s.activo,s.created_at,s.updated_at,p.nombre_negocio,p.slug
     FROM servicios s JOIN perfiles_profesionales p ON p.id=s.perfil_id JOIN usuarios u ON u.id=p.usuario_id
     WHERE s.id=$1 AND s.activo=true AND p.visible=true AND p.estado_publicacion='PUBLICADO' AND u.activo=true AND u.deleted_at IS NULL LIMIT 1`, [id]
  );
  return res.rows[0];
}
