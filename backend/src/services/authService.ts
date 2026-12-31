import { query, withTransaction } from '../db/index';
import { hashPassword } from '../lib/password';
import { hashRefreshToken } from '../lib/tokenHash';

export async function findUserByEmail(email: string) {
  const result = await query(
    'SELECT * FROM private.auth_lookup_user_by_email($1) LIMIT 1',
    [email]
  );
  return result.rows[0];
}

export async function findRoleByName(name: string) {
  const result = await query('SELECT * FROM roles WHERE nombre = $1 LIMIT 1', [name]);
  return result.rows[0];
}

export async function findRoleById(id: string) {
  const result = await query('SELECT * FROM roles WHERE id = $1 LIMIT 1', [id]);
  return result.rows[0];
}

export async function createUser(data: {
  id: string;
  nombre: string;
  apellido?: string;
  email: string;
  telefono?: string;
  password: string;
  rol_id?: string | null;
}) {
  const password_hash = await hashPassword(data.password);
  const result = await query(
    `INSERT INTO usuarios
      (id, rol_id, nombre, apellido, email, telefono, password_hash, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, now(), now())
     RETURNING id,rol_id,nombre,apellido,email,telefono,foto_perfil,activo,email_verificado,created_at,updated_at,deleted_at`,
    [data.id, data.rol_id, data.nombre, data.apellido || null, data.email, data.telefono || null, password_hash]
  );
  return result.rows[0];
}

export async function saveRefreshToken(usuario_id: string, token: string, expires_at: string | null) {
  const token_hash = hashRefreshToken(token);
  await query(
    `INSERT INTO refresh_tokens (usuario_id, token_hash, expires_at, created_at)
     VALUES ($1, $2, $3, now())`,
    [usuario_id, token_hash, expires_at]
  );
}

export async function deleteRefreshToken(token: string) {
  const token_hash = hashRefreshToken(token);
  await query('DELETE FROM refresh_tokens WHERE token_hash = $1', [token_hash]);
}

export async function findRefreshToken(token: string) {
  const token_hash = hashRefreshToken(token);
  const result = await query(
    `SELECT rt.*
     FROM refresh_tokens rt
     JOIN usuarios u ON u.id = rt.usuario_id
     WHERE rt.token_hash = $1
       AND rt.expires_at > now()
       AND u.activo = true
       AND u.deleted_at IS NULL
     LIMIT 1`,
    [token_hash]
  );
  return result.rows[0];
}

/**
 * A refresh token is single-use. Deleting it and inserting its replacement in
 * one transaction prevents concurrent refresh requests from both succeeding.
 */
export async function rotateRefreshToken(
  usuarioId: string,
  oldToken: string,
  newToken: string,
  expiresAt: string | null
): Promise<boolean> {
  const oldHash = hashRefreshToken(oldToken);
  const newHash = hashRefreshToken(newToken);

  return withTransaction(async (client: any) => {
    const activeUser = await client.query(
      'SELECT id FROM usuarios WHERE id = $1 AND activo = true AND deleted_at IS NULL FOR UPDATE',
      [usuarioId]
    );
    if (!activeUser.rowCount) return false;

    const removed = await client.query(
      `DELETE FROM refresh_tokens
       WHERE token_hash = $1
         AND usuario_id = $2
         AND expires_at > now()
       RETURNING id`,
      [oldHash, usuarioId]
    );

    if (!removed.rowCount) return false;

    await client.query(
      `INSERT INTO refresh_tokens (usuario_id, token_hash, expires_at, created_at)
       VALUES ($1, $2, $3, now())`,
      [usuarioId, newHash, expiresAt]
    );
    return true;
  });
}

export async function softDeleteUser(userId: string) {
  await withTransaction(async (client: any) => {
    await client.query('SELECT id FROM usuarios WHERE id = $1 FOR UPDATE', [userId]);
    await client.query(
      'UPDATE usuarios SET activo = false, deleted_at = now(), updated_at = now() WHERE id = $1',
      [userId]
    );
    await client.query('DELETE FROM refresh_tokens WHERE usuario_id = $1', [userId]);
  });
}

export async function updateUserAvatar(userId: string, url: string) {
  const result = await query(
    `UPDATE usuarios
     SET foto_perfil = $1, updated_at = now()
     WHERE id = $2 AND deleted_at IS NULL
     RETURNING id, foto_perfil`,
    [url, userId]
  );
  return result.rows[0];
}
