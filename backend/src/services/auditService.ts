import { query } from '../db/index';

export async function logAction(actorId: string | null, accion: string, meta: any = {}) {
  const res = await query(
    `INSERT INTO audit_logs (id, actor_id, accion, meta, created_at)
     VALUES (gen_random_uuid(), $1, $2, $3, now())
     RETURNING *`,
    [actorId, accion, JSON.stringify(meta)]
  );
  return res.rows[0];
}

export async function listAuditLogs(limit = 100, offset = 0) {
  const res = await query(
    `SELECT a.*, u.nombre, u.apellido, u.email 
     FROM audit_logs a
     LEFT JOIN usuarios u ON a.actor_id = u.id
     ORDER BY a.created_at DESC
     LIMIT $1 OFFSET $2`,
    [limit, offset]
  );
  return res.rows;
}

export async function listAuditLogsByUser(usuarioId: string, limit = 50, offset = 0) {
  const res = await query(
    `SELECT * FROM audit_logs
     WHERE actor_id = $1
     ORDER BY created_at DESC
     LIMIT $2 OFFSET $3`,
    [usuarioId, limit, offset]
  );
  return res.rows;
}

export async function listAuditLogsByAction(accion: string, limit = 50, offset = 0) {
  const res = await query(
    `SELECT a.*, u.nombre, u.apellido, u.email
     FROM audit_logs a
     LEFT JOIN usuarios u ON a.actor_id = u.id
     WHERE a.accion = $1
     ORDER BY a.created_at DESC
     LIMIT $2 OFFSET $3`,
    [accion, limit, offset]
  );
  return res.rows;
}

export async function getAuditLogById(id: string) {
  const res = await query('SELECT * FROM audit_logs WHERE id = $1 LIMIT 1', [id]);
  return res.rows[0];
}

export async function countAuditLogs() {
  const res = await query('SELECT COUNT(*) as count FROM audit_logs');
  return parseInt(res.rows[0].count);
}
