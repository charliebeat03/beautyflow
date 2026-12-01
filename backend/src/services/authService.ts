import { query } from '../db/index';
import { hashPassword } from '../lib/password';
import { hashRefreshToken } from '../lib/tokenHash';

export async function findUserByEmail(email: string) {
  const res = await query('SELECT * FROM usuarios WHERE LOWER(email) = LOWER($1) LIMIT 1', [email]);
  return res.rows[0];
}

export async function findRoleByName(name: string) {
  const res = await query('SELECT * FROM roles WHERE nombre = $1 LIMIT 1', [name]);
  return res.rows[0];
}

export async function findRoleById(id: string) {
  const res = await query('SELECT * FROM roles WHERE id = $1 LIMIT 1', [id]);
  return res.rows[0];
}

export async function createUser(data: {
  nombre: string;
  apellido?: string;
  email: string;
  telefono?: string;
  password: string;
  rol_id?: string | null;
}) {
  const password_hash = await hashPassword(data.password);
  const res = await query(
    `INSERT INTO usuarios (rol_id, nombre, apellido, email, telefono, password_hash, created_at, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,now(),now()) RETURNING *`,
    [data.rol_id, data.nombre, data.apellido || null, data.email, data.telefono || null, password_hash]
  );
  return res.rows[0];
}

export async function saveRefreshToken(usuario_id: string, token: string, expires_at: string | null) {
  const token_hash = hashRefreshToken(token);
  await query(
    `INSERT INTO refresh_tokens (usuario_id, token_hash, expires_at, created_at) VALUES ($1,$2,$3,now())`,
    [usuario_id, token_hash, expires_at]
  );
}

export async function deleteRefreshToken(token: string) {
  const token_hash = hashRefreshToken(token);
  await query('DELETE FROM refresh_tokens WHERE token_hash = $1', [token_hash]);
}

export async function findRefreshToken(token: string) {
  const token_hash = hashRefreshToken(token);
  const res = await query('SELECT rt.* FROM refresh_tokens rt JOIN usuarios u ON u.id = rt.usuario_id WHERE rt.token_hash = $1 AND rt.expires_at > now() AND u.activo = true AND u.deleted_at IS NULL LIMIT 1', [token_hash]);
  return res.rows[0];
}

export async function softDeleteUser(userId:string){await query('UPDATE usuarios SET activo=false,deleted_at=now(),updated_at=now() WHERE id=$1',[userId]);await query('DELETE FROM refresh_tokens WHERE usuario_id=$1',[userId]);}

export async function updateUserAvatar(userId:string,url:string){const r=await query('UPDATE usuarios SET foto_perfil=$1,updated_at=now() WHERE id=$2 AND deleted_at IS NULL RETURNING id,foto_perfil',[url,userId]);return r.rows[0];}
