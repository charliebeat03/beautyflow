import { query, withTransaction } from '../db/index';

export async function createAvailability(data: any) {
  return withTransaction(async (client) => {
    // Serialize schedule creation for this professional and date to prevent concurrent overlaps.
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1::text), hashtext($2::text))', [data.perfil_id, data.fecha]);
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
  if (!Object.keys(safeUpdates).length) return getAvailabilityById(id);

  return withTransaction(async (client) => {
    // Serialize edits against bookings and other edits of the same slot.
    const currentResult = await client.query(
      'SELECT * FROM disponibilidad WHERE id = $1 FOR UPDATE',
      [id]
    );
    const current = currentResult.rows[0];
    if (!current) return null;
    if (current.estado === 'RESERVADO') throw new Error('No puedes modificar un horario reservado');

    const next = { ...current, ...safeUpdates };
    // Use the same per-profile/day lock as creation so edits cannot race new slots.
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1::text), hashtext($2::text))', [current.perfil_id, next.fecha]);
    if (String(next.hora_inicio) >= String(next.hora_fin)) {
      throw new Error('La hora de fin debe ser posterior a la hora de inicio');
    }

    const overlap = await client.query(
      `SELECT id FROM disponibilidad
       WHERE perfil_id = $1 AND id <> $2 AND fecha = $3 AND estado <> 'BLOQUEADO'
         AND hora_inicio < $5 AND hora_fin > $4
       LIMIT 1`,
      [current.perfil_id, id, next.fecha, next.hora_inicio, next.hora_fin]
    );
    if (overlap.rows[0]) throw new Error('El horario se solapa con otro horario existente');

    const fields: string[] = [];
    const values: any[] = [];
    let idx = 1;
    for (const [key, value] of Object.entries(safeUpdates)) {
      fields.push(`${key} = $${idx++}`);
      values.push(value);
    }
    values.push(id);
    const updated = await client.query(
      `UPDATE disponibilidad SET ${fields.join(', ')}, updated_at = now()
       WHERE id = $${idx} AND estado <> 'RESERVADO' RETURNING *`,
      values
    );
    if (!updated.rows[0]) throw new Error('No puedes modificar un horario reservado');
    return updated.rows[0];
  });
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
