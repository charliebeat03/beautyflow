import { query, withTransaction } from '../db/index';
import { toSlug } from '../lib/slug';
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

export async function createProfessionalAccount(data: { id:string; nombre:string; apellido?:string; email:string; telefono?:string; password:string; rol_id:string }) {
  const password_hash = await hashPassword(data.password);
  return withTransaction(async client => {
    const user = await client.query('INSERT INTO usuarios (id,rol_id,nombre,apellido,email,telefono,password_hash,created_at,updated_at) VALUES ($1,$2,$3,$4,$5,$6,$7,now(),now()) RETURNING id,rol_id,nombre,apellido,email,telefono,foto_perfil,activo,email_verificado,created_at,updated_at,deleted_at', [data.id,data.rol_id,data.nombre,data.apellido||null,data.email,data.telefono||null,password_hash]);
    const profileName = data.nombre.trim() + (data.apellido ? ' ' + data.apellido.trim() : '');
    const baseSlug = toSlug(profileName) || 'profesional-' + data.id.slice(0,8);
    await client.query('INSERT INTO perfiles_profesionales (usuario_id,slug,nombre_negocio,estado_publicacion,visible,created_at,updated_at) VALUES ($1,$2,$3,\'BORRADOR\',false,now(),now())', [data.id,baseSlug + '-' + data.id.slice(0,6),profileName]);
    await client.query('INSERT INTO solicitudes_profesional (usuario_id,nombre_negocio,estado,created_at,updated_at) VALUES ($1,$2,\'BORRADOR\',now(),now())', [data.id,profileName]);
    return user.rows[0];
  });
}
export async function bootstrapFirstSuperadmin() {
  const email = process.env.SUPERADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SUPERADMIN_PASSWORD;
  if (!email && !password) return { created:false, reason:'not_configured' };
  if (!email || !password || password.length < 12) throw new Error('SUPERADMIN_EMAIL y SUPERADMIN_PASSWORD deben configurarse juntos; la contraseña debe tener al menos 12 caracteres.');
  const passwordHash = await hashPassword(password);
  return withTransaction(async client => {
    await client.query("SELECT pg_advisory_xact_lock(hashtext('beautyflow-first-superadmin'))");
    const role = await client.query("SELECT id FROM roles WHERE nombre='SUPERADMIN' LIMIT 1");
    if (!role.rows[0]) throw new Error('El rol SUPERADMIN no existe después de las migraciones.');
    const existing = await client.query("SELECT id FROM usuarios u JOIN roles r ON r.id=u.rol_id WHERE r.nombre='SUPERADMIN' AND u.deleted_at IS NULL LIMIT 1");
    if (existing.rows[0]) return {created:false,reason:'already_exists'};
    const user = await client.query(
      "INSERT INTO usuarios (id,rol_id,nombre,email,password_hash,activo,email_verificado,created_at,updated_at) VALUES (gen_random_uuid(),$1,'Administrador',$2,$3,true,true,now(),now()) RETURNING id,email",
      [role.rows[0].id,email,passwordHash]
    );
    return {created:true,user:user.rows[0]};
  });
}

export async function updateAccountFields(userId:string,fields:string[],values:any[]){
 const result=await query('UPDATE usuarios SET '+fields.join(',')+' WHERE id=(usuario_id: string, token: string, expires_at: string | null) {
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
+(values.length)+' AND deleted_at IS NULL RETURNING id,nombre,apellido,email,telefono,foto_perfil,email_verificado,updated_at',values);
 return result.rows[0];
}
export async function deleteAllRefreshTokens(userId:string){
 await query('DELETE FROM refresh_tokens WHERE usuario_id=$1',[userId]);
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
