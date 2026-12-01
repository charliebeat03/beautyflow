import { query, withTransaction } from '../db/index';

export async function createRating(clienteId: string, profesionalId: string, reservaId: string, puntuacion: number, comentario?: string) {
  return withTransaction(async (client) => {
    const reserva = await client.query(
      `SELECT * FROM reservas WHERE id = $1 AND cliente_id = $2 AND profesional_id = $3 LIMIT 1 FOR UPDATE`,
      [reservaId, clienteId, profesionalId]
    );
    if (!reserva.rows[0] || reserva.rows[0].estado !== 'COMPLETADA') {
      throw new Error('Solo se pueden calificar reservas completadas propias');
    }
    const existing = await client.query('SELECT id FROM valoraciones WHERE reserva_id = $1 LIMIT 1', [reservaId]);
    if (existing.rows.length > 0) throw new Error('Esta reserva ya ha sido calificada');
    const res = await client.query(
      `INSERT INTO valoraciones (reserva_id, cliente_id, profesional_id, puntuacion, comentario, created_at)
       VALUES ($1, $2, $3, $4, $5, now()) RETURNING *`,
      [reservaId, clienteId, profesionalId, puntuacion, comentario || null]
    );
    return res.rows[0];
  });
}

export async function getRatingById(id: string) {
  const res = await query('SELECT * FROM valoraciones WHERE id = $1 LIMIT 1', [id]);
  return res.rows[0];
}

export async function listRatingsForProfessional(profesionalId: string) {
  const res = await query(
    `SELECT v.id, v.reserva_id, v.profesional_id, v.puntuacion, v.comentario, v.created_at, u.nombre, u.apellido, u.foto_perfil
     FROM valoraciones v LEFT JOIN usuarios u ON v.cliente_id = u.id
     WHERE v.profesional_id = $1 ORDER BY v.created_at DESC`, [profesionalId]
  );
  return res.rows;
}

export async function getProfessionalStats(profesionalId: string) {
  const res = await query(
    `SELECT COUNT(*) as total_ratings, AVG(puntuacion) as average_rating,
       COUNT(CASE WHEN puntuacion = 5 THEN 1 END) as five_star,
       COUNT(CASE WHEN puntuacion = 4 THEN 1 END) as four_star,
       COUNT(CASE WHEN puntuacion = 3 THEN 1 END) as three_star,
       COUNT(CASE WHEN puntuacion = 2 THEN 1 END) as two_star,
       COUNT(CASE WHEN puntuacion = 1 THEN 1 END) as one_star
     FROM valoraciones WHERE profesional_id = $1`, [profesionalId]
  );
  return res.rows[0];
}

export async function getProfessionalStatsByProfile(perfilId: string) {
  const res = await query(`SELECT COUNT(v.id) AS total_ratings, AVG(v.puntuacion) AS average_rating FROM valoraciones v JOIN perfiles_profesionales p ON p.usuario_id=v.profesional_id WHERE p.id=$1 AND p.visible=true AND p.estado_publicacion='PUBLICADO'`, [perfilId]);
  return res.rows[0];
}

export async function updateRating(ratingId: string, clienteId: string, puntuacion?: number, comentario?: string) {
  const updates: string[] = [];
  const values: any[] = [];
  let i = 1;
  if (puntuacion !== undefined) { updates.push(`puntuacion = $${i++}`); values.push(puntuacion); }
  if (comentario !== undefined) { updates.push(`comentario = $${i++}`); values.push(comentario); }
  if (!updates.length) return null;
  values.push(ratingId, clienteId);
  const res = await query(
    `UPDATE valoraciones SET ${updates.join(', ')} WHERE id = $${i} AND cliente_id = $${i + 1} RETURNING *`, values
  );
  return res.rows[0];
}
