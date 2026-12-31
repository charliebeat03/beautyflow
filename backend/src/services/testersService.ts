import { query, withTransaction } from '../db/index';

export async function listFlags(){
 const r=await query(`SELECT clave,habilitada,beta,nombre,descripcion FROM feature_flags ORDER BY nombre`);
 return Object.fromEntries(r.rows.map((x:any)=>[x.clave,x.habilitada]));
}
export async function listBetaFlags(){
 const r=await query(`SELECT clave,habilitada,nombre,descripcion FROM feature_flags WHERE beta=true AND habilitada=true ORDER BY nombre`);
 return Object.fromEntries(r.rows.map((x:any)=>[x.clave,true]));
}
export async function setFlag(key:string,value:boolean,userId?:string,nombre?:string,descripcion?:string,beta=true){
 const r=await query(`INSERT INTO feature_flags(clave,nombre,descripcion,habilitada,beta,creado_por,created_at,updated_at)
 VALUES($1,$2,$3,$4,$5,$6,now(),now()) ON CONFLICT(clave) DO UPDATE SET nombre=EXCLUDED.nombre,descripcion=EXCLUDED.descripcion,habilitada=EXCLUDED.habilitada,beta=EXCLUDED.beta,updated_at=now() RETURNING *`,
 [key,nombre||key,descripcion||null,value,beta,userId||null]);return r.rows[0];
}
export async function getFlag(key:string){const r=await query('SELECT * FROM feature_flags WHERE clave=$1 LIMIT 1',[key]);return r.rows[0];}
export async function deleteFlag(id:string){const r=await query('DELETE FROM feature_flags WHERE id=$1 RETURNING *',[id]);return r.rows[0];}
export async function createFeedback(userId:string,featureKey:string|undefined,tipo:string,comentario:string){
 const r=await query(`INSERT INTO tester_feedback(usuario_id,feature_key,tipo,comentario) VALUES($1,$2,$3,$4) RETURNING *`,[userId,featureKey||null,tipo,comentario.trim()]);return r.rows[0];
}
export async function listTesterFeedback(limit=50,offset=0){
 const r=await query(`SELECT f.*,u.nombre,u.apellido,u.email FROM tester_feedback f JOIN usuarios u ON u.id=f.usuario_id ORDER BY f.created_at DESC LIMIT $1 OFFSET $2`,[limit,offset]);return r.rows;
}
export async function listTesters(){
 const r=await query(`SELECT ta.id,ta.usuario_id,ta.activo,ta.fecha_fin,ta.motivo,ta.created_at,ta.updated_at,ta.asignado_por,
 u.nombre,u.apellido,u.email,u.activo AS cuenta_activa,r.nombre AS rol_base,pp.nombre_negocio
 FROM tester_access ta JOIN usuarios u ON u.id=ta.usuario_id
 LEFT JOIN roles r ON r.id=u.rol_id LEFT JOIN perfiles_profesionales pp ON pp.usuario_id=u.id
 WHERE u.deleted_at IS NULL ORDER BY ta.created_at DESC`);
 return r.rows;
}
export async function grantTester(email:string,adminId:string,fechaFin?:string,motivo?:string){
 return withTransaction(async client=>{
  const found=await client.query(`SELECT u.id,r.nombre rol FROM usuarios u JOIN roles r ON r.id=u.rol_id
   WHERE lower(u.email)=lower($1) AND u.deleted_at IS NULL FOR UPDATE OF u`,[email]);
  const user=found.rows[0];
  if(!user)throw new Error('No existe una cuenta con ese correo.');
  if(!['CLIENTE','PROFESIONAL'].includes(user.rol))throw new Error('Solo se puede asignar el programa tester a cuentas de cliente o profesional.');
  const saved=await client.query(`INSERT INTO tester_access(usuario_id,activo,asignado_por,fecha_fin,motivo,created_at,updated_at)
   VALUES($1,true,$2,$3,$4,now(),now())
   ON CONFLICT(usuario_id) DO UPDATE SET activo=true,asignado_por=EXCLUDED.asignado_por,fecha_fin=EXCLUDED.fecha_fin,motivo=EXCLUDED.motivo,updated_at=now()
   RETURNING *`,[user.id,adminId,fechaFin||null,motivo?.trim()||null]);
  return {...saved.rows[0],rol_base:user.rol};
 });
}
export async function revokeTester(id:string){
 const r=await query(`UPDATE tester_access SET activo=false,updated_at=now() WHERE usuario_id=$1 AND activo=true RETURNING *`,[id]);return r.rows[0];
}
