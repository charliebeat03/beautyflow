import { query, withTransaction } from '../db/index';

export async function createAvailability(data: any) {
  return withTransaction(async (client) => {
    const overlap = await client.query(
      `SELECT id FROM disponibilidad
       WHERE perfil_id = $1 AND fecha = $2 AND estado <> 'BLOQUEADO'
         AND hora_inicio < $4 AND hora_fin > $3
       LIMIT 1`,
      [data.perfil_id, data.fecha, data.hora_inicio, data.hora_fin]
    );
    if (overlap.rows[0]) throw new Error('El horario se solapa con otro horario existente');
    const res = await client.query(
      `INSERT INTO disponibilidad (perfil_id, fecha, hora_inicio, hora_fin, estado, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,now(),now()) RETURNING *`,
      [data.perfil_id, data.fecha, data.hora_inicio, data.hora_fin, data.estado || 'DISPONIBLE']
    );
    return res.rows[0];
  });
}

export async function getAvailabilityById(id: string) {
  const res = await query('SELECT * FROM disponibilidad WHERE id = $1 LIMIT 1', [id]);
  return res.rows[0];
}

const allowedUpdateKeys = new Set(['fecha','hora_inicio','hora_fin','estado']);
export async function updateAvailability(id: string, updates: any) {
  const safeUpdates: Record<string, unknown> = {};
  for (const key of Object.keys(updates)) if (allowedUpdateKeys.has(key)) safeUpdates[key] = updates[key];
  const fields: string[] = [];
  const values: any[] = [];
  let idx = 1;
  for (const [key,value] of Object.entries(safeUpdates)) { fields.push(`${key} = $${idx++}`); values.push(value); }
  if (!fields.length) return getAvailabilityById(id);
  values.push(id);
  const res = await query(`UPDATE disponibilidad SET ${fields.join(', ')}, updated_at=now() WHERE id=$${idx} RETURNING *`, values);
  return res.rows[0];
}

export async function deleteAvailability(id: string) {
  const res = await query('DELETE FROM disponibilidad WHERE id = $1 AND estado <> \'RESERVADO\'', [id]);
  return (res.rowCount ?? 0) > 0;
}

export async function getAvailabilityByProfile(perfil_id: string, fecha?: string) {
  const params: any[] = [perfil_id];
  let where = 'WHERE d.perfil_id = $1 AND p.visible = true AND p.estado_publicacion = \'PUBLICADO\'';
  if (fecha) { params.push(fecha); where += ' AND d.fecha = $2'; }
  const res = await query(`SELECT d.* FROM disponibilidad d JOIN perfiles_profesionales p ON p.id=d.perfil_id ${where} ORDER BY d.fecha,d.hora_inicio`, params);
  return res.rows;
}
