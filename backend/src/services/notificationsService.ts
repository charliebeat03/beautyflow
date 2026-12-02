import { query } from '../db/index';

export type NotificationType = 'NUEVA_RESERVA' | 'RESERVA_CANCELADA' | 'RESERVA_CONFIRMADA' | 'MENSAJE' | 'SISTEMA' | 'HORARIO_DISPONIBLE';

export async function createNotification(usuarioId: string, tipo: NotificationType, payload: any) {
  const res = await query(
    `INSERT INTO notificaciones (usuario_id, tipo, payload, leido, created_at)
     VALUES ($1, $2, $3, false, now())
     RETURNING *`,
    [usuarioId, tipo, JSON.stringify(payload)]
  );
  return res.rows[0];
}

export async function getNotificationById(id: string, usuarioId?: string) {
  const params: any[] = [id];
  let where = 'WHERE id = $1';
  if (usuarioId) { params.push(usuarioId); where += ' AND usuario_id = $2'; }
  const res = await query(`SELECT * FROM notificaciones ${where} LIMIT 1`, params);
  return res.rows[0];
}

export async function listNotificationsForUser(usuarioId: string, limit = 50, offset = 0) {
  const res = await query(
    `SELECT * FROM notificaciones 
     WHERE usuario_id = $1
     ORDER BY created_at DESC
     LIMIT $2 OFFSET $3`,
    [usuarioId, limit, offset]
  );
  return res.rows;
}

export async function listUnreadNotifications(usuarioId: string) {
  const res = await query(
    `SELECT * FROM notificaciones 
     WHERE usuario_id = $1 AND leido = false
     ORDER BY created_at DESC`,
    [usuarioId]
  );
  return res.rows;
}

export async function markAsRead(notificationId: string, usuarioId: string) {
  const res = await query(
    'UPDATE notificaciones SET leido = true WHERE id = $1 AND usuario_id = $2 RETURNING *',
    [notificationId, usuarioId]
  );
  return res.rows[0];
}

export async function markAllAsRead(usuarioId: string) {
  const res = await query(
    'UPDATE notificaciones SET leido = true WHERE usuario_id = $1 RETURNING *',
    [usuarioId]
  );
  return res.rows;
}

export async function deleteNotification(id: string, usuarioId: string) {
  const res = await query('DELETE FROM notificaciones WHERE id = $1 AND usuario_id = $2 RETURNING id', [id, usuarioId]);
  return (res.rowCount ?? 0) > 0;
}

export async function getUnreadCount(usuarioId: string) {
  const res = await query(
    'SELECT COUNT(*) as count FROM notificaciones WHERE usuario_id = $1 AND leido = false',
    [usuarioId]
  );
  return parseInt(res.rows[0].count);
}
