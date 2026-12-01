import { query, withTransaction } from '../db/index';

export async function listPlans() {
  const res = await query('SELECT * FROM planes WHERE activo = true ORDER BY precio_monthly ASC, duracion_dias ASC');
  return res.rows;
}
export async function getPlanById(id: string) { const res=await query('SELECT * FROM planes WHERE id=$1 AND activo=true LIMIT 1',[id]); return res.rows[0]; }
export async function createPlan(nombre:string,descripcion:string,precio_monthly:number,beneficios:any){const res=await query(`INSERT INTO planes(id,nombre,descripcion,precio_monthly,beneficios,created_at) VALUES(gen_random_uuid(),$1,$2,$3,$4,now()) RETURNING *`,[nombre,descripcion,precio_monthly,JSON.stringify(beneficios)]);return res.rows[0];}

export async function createSubscription(usuarioId:string,planId:string){
 const plan=await getPlanById(planId); if(!plan) throw new Error('Plan no encontrado o inactivo');
 const pending=await query(`SELECT id FROM suscripciones WHERE usuario_id=$1 AND estado='PENDING_PAYMENT' LIMIT 1`,[usuarioId]);
 if(pending.rows[0]) throw new Error('Ya tienes un pago pendiente para una suscripción');
 const inicio=Number(plan.precio_monthly||0)===0?new Date():null;
 const duracionDias=Number(plan.duracion_dias||30);
 const vence=inicio?new Date(inicio.getTime()+duracionDias*86400000):null;
 const estado=inicio?'ACTIVE':'PENDING_PAYMENT';
 const existing=await query(`SELECT id,plan_id,estado FROM suscripciones WHERE usuario_id=$1 AND estado='ACTIVE' ORDER BY vence DESC NULLS LAST LIMIT 1`,[usuarioId]);
 if(existing.rows[0] && existing.rows[0].plan_id===planId) throw new Error('Ya tienes este plan activo');
 const res=await query(`INSERT INTO suscripciones(id,usuario_id,plan_id,estado,inicio,vence,created_at) VALUES(gen_random_uuid(),$1,$2,$3,$4,$5,now()) RETURNING *`,[usuarioId,planId,estado,inicio,vence]);
 return res.rows[0];
}
export async function getSubscriptionByUserId(usuarioId:string){const res=await query(`SELECT s.*,p.nombre plan_nombre,p.precio_monthly,p.moneda,p.beneficios,p.duracion_dias,p.descuento_porcentaje FROM suscripciones s LEFT JOIN planes p ON p.id=s.plan_id WHERE s.usuario_id=$1 ORDER BY s.created_at DESC LIMIT 1`,[usuarioId]);return res.rows[0];}
export async function cancelSubscription(id:string,usuarioId:string){const r=await query(`UPDATE suscripciones SET estado='CANCELLED',cancelled_at=now(),renovacion_manual=true WHERE id=$1 AND usuario_id=$2 AND estado IN ('ACTIVE','PENDING_PAYMENT') RETURNING *`,[id,usuarioId]);return r.rows[0];}
export async function history(usuarioId:string){const r=await query(`SELECT s.*,p.nombre plan_nombre,p.precio_monthly,p.duracion_dias FROM suscripciones s LEFT JOIN planes p ON p.id=s.plan_id WHERE s.usuario_id=$1 ORDER BY s.created_at DESC`,[usuarioId]);return r.rows;}
export async function updateSubscriptionStatus(id:string,estado:string){const res=await query('UPDATE suscripciones SET estado=$1 WHERE id=$2 RETURNING *',[estado,id]);return res.rows[0];}
export async function renewSubscription(id:string){
 const current=await getSubscriptionById(id); if(!current)return null;
 const isFree=Number(current.precio_monthly||0)===0; if(!isFree){await query(`UPDATE suscripciones SET estado='PENDING_PAYMENT' WHERE id=$1 AND estado IN ('ACTIVE','EXPIRED')`,[id]); return getSubscriptionById(id);}
 const duration=Number(current.duracion_dias||30);const base=current.vence&&new Date(current.vence)>new Date()?new Date(current.vence):new Date();const vence=new Date(base.getTime()+duration*86400000);
 const res=await query(`UPDATE suscripciones SET estado='ACTIVE',inicio=COALESCE(inicio,now()),vence=$1 WHERE id=$2 RETURNING *`,[vence,id]);return res.rows[0];
}
export async function getSubscriptionById(id:string){const res=await query(`SELECT s.*,p.nombre plan_nombre,p.precio_monthly,p.moneda,p.beneficios,p.duracion_dias,p.descuento_porcentaje FROM suscripciones s LEFT JOIN planes p ON p.id=s.plan_id WHERE s.id=$1 LIMIT 1`,[id]);return res.rows[0];}
export async function expireActiveSubscriptions(){const res=await query(`UPDATE suscripciones SET estado='EXPIRED' WHERE estado='ACTIVE' AND vence IS NOT NULL AND vence<=now() RETURNING id,usuario_id`);return res.rows;}
export async function listExpiredSubscriptions(){const res=await query(`SELECT s.*,u.email,p.nombre plan_nombre FROM suscripciones s JOIN usuarios u ON u.id=s.usuario_id LEFT JOIN planes p ON p.id=s.plan_id WHERE s.vence<now() AND s.estado='ACTIVE'`);return res.rows;}
