import { query } from '../db/index';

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
