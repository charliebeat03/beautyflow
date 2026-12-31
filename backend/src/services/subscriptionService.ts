import { query, withTransaction } from '../db/index';
import { calculatePlanTotalPrice } from './planPricing';
import { logAction } from './auditService';
import { createNotification } from './notificationsService';

export async function listPlans() {
  const res = await query('SELECT * FROM planes WHERE activo = true ORDER BY precio_monthly ASC, duracion_dias ASC');
  return res.rows;
}
export async function getPlanById(id: string) { const res=await query('SELECT * FROM planes WHERE id=$1 AND activo=true LIMIT 1',[id]); return res.rows[0]; }
export async function listAllPlans() {
  const res = await query('SELECT * FROM planes ORDER BY activo DESC, precio_monthly ASC, duracion_dias ASC');
  return res.rows;
}

export async function createPlan(data: any) {
  const res = await query(`INSERT INTO planes
    (id,nombre,descripcion,precio_monthly,beneficios,periodo,duracion_dias,descuento_porcentaje,moneda,activo,created_at)
    VALUES(gen_random_uuid(),$1,$2,$3,$4,$5,$6,$7,'CUP',$8,now()) RETURNING *`,
    [data.nombre,data.descripcion||null,data.precio_monthly,JSON.stringify(data.beneficios||[]),data.periodo,data.duracion_dias,data.descuento_porcentaje??0,data.activo??true]);
  return res.rows[0];
}

export async function updatePlan(id: string, data: any) {
  return withTransaction(async client => {
    const currentResult = await client.query('SELECT * FROM planes WHERE id=$1 FOR UPDATE', [id]);
    const current = currentResult.rows[0];
    if (!current) return null;

    const pricingChanged =
      Number(current.precio_monthly) !== Number(data.precio_monthly) ||
      String(current.periodo) !== String(data.periodo) ||
      Number(current.duracion_dias) !== Number(data.duracion_dias) ||
      Number(current.descuento_porcentaje) !== Number(data.descuento_porcentaje ?? 0);
    if (pricingChanged) {
      const pending = await client.query(`SELECT id FROM suscripciones WHERE plan_id=$1 AND estado='PENDING_PAYMENT' LIMIT 1`, [id]);
      if (pending.rows[0]) throw new Error('No puedes cambiar el precio o período mientras existan pagos pendientes para este plan');
    }

    const updated = await client.query(`UPDATE planes SET
      nombre=$1,descripcion=$2,precio_monthly=$3,beneficios=$4,periodo=$5,duracion_dias=$6,
      descuento_porcentaje=$7,activo=$8
      WHERE id=$9 RETURNING *`,
      [data.nombre,data.descripcion||null,data.precio_monthly,JSON.stringify(data.beneficios||[]),data.periodo,data.duracion_dias,data.descuento_porcentaje??0,data.activo??true,id]);
    return updated.rows[0];
  });
}

export async function createSubscription(usuarioId:string,planId:string){
 return withTransaction(async client=>{
  const user=await client.query('SELECT id FROM usuarios WHERE id=$1 FOR UPDATE',[usuarioId]);
  if(!user.rows[0])throw new Error('Usuario no encontrado');
  const planRes=await client.query('SELECT * FROM planes WHERE id=$1 AND activo=true LIMIT 1 FOR SHARE',[planId]);
  const plan=planRes.rows[0];
  if(!plan)throw new Error('Plan no encontrado o inactivo');
  const pending=await client.query(`SELECT id FROM suscripciones WHERE usuario_id=$1 AND estado='PENDING_PAYMENT' LIMIT 1`,[usuarioId]);
  if(pending.rows[0])throw new Error('Ya tienes un pago pendiente para una suscripción');
  const existing=await client.query(`SELECT id,plan_id,estado FROM suscripciones WHERE usuario_id=$1 AND estado='ACTIVE' ORDER BY vence DESC NULLS LAST LIMIT 1`,[usuarioId]);
  if(existing.rows[0] && existing.rows[0].plan_id===planId)throw new Error('Ya tienes este plan activo');
  const isFree=calculatePlanTotalPrice(plan)===0;
  if(isFree && existing.rows[0])throw new Error('Ya tienes un plan activo; no se puede activar otro plan gratuito en paralelo');
  const inicio=isFree?new Date():null;
  const duracionDias=Number(plan.duracion_dias||30);
  const vence=inicio?new Date(inicio.getTime()+duracionDias*86400000):null;
  const estado=isFree?'ACTIVE':'PENDING_PAYMENT';
  const res=await client.query(`INSERT INTO suscripciones(id,usuario_id,plan_id,estado,inicio,vence,created_at) VALUES(gen_random_uuid(),$1,$2,$3,$4,$5,now()) RETURNING *`,[usuarioId,planId,estado,inicio,vence]);
  return res.rows[0];
 });
}
export async function getSubscriptionByUserId(usuarioId:string){const res=await query(`SELECT s.*,p.nombre plan_nombre,p.precio_monthly,p.moneda,p.beneficios,p.duracion_dias,p.descuento_porcentaje,p.periodo FROM suscripciones s LEFT JOIN planes p ON p.id=s.plan_id WHERE s.usuario_id=$1 ORDER BY s.created_at DESC LIMIT 1`,[usuarioId]);return res.rows[0];}
export async function cancelSubscription(id:string,usuarioId:string){
 const cancelledRows=await withTransaction(async client=>{
  // Match payment approval/rejection lock order: user -> subscriptions -> payments.
  await client.query('SELECT id FROM usuarios WHERE id=$1 FOR UPDATE',[usuarioId]);
  const current=await client.query(`SELECT * FROM suscripciones
   WHERE usuario_id=$1 AND (id=$2 OR estado='PENDING_PAYMENT')
   ORDER BY id FOR UPDATE`,[usuarioId,id]);
  const target=current.rows.find((row:any)=>row.id===id);
  if(!target)return null;
  if(!['ACTIVE','PENDING_PAYMENT'].includes(target.estado))return [];
  // Cancelling the active plan also cancels its queued paid renewal, so a late approval cannot restore access.
  const toCancel=target.estado==='ACTIVE'
   ?current.rows.filter((row:any)=>row.id===id||row.estado==='PENDING_PAYMENT')
   :current.rows.filter((row:any)=>row.id===id);
  const ids=toCancel.map((row:any)=>row.id);
  const updated=await client.query(`UPDATE suscripciones SET estado='CANCELLED',cancelled_at=now(),renovacion_manual=true
   WHERE id=ANY($1::uuid[]) AND usuario_id=$2 AND estado IN ('ACTIVE','PENDING_PAYMENT') RETURNING *`,[ids,usuarioId]);
  if(!updated.rows.length)return [];
  await client.query(`UPDATE pagos SET estado='RECHAZADO',razon_rechazo=COALESCE(razon_rechazo,'Suscripción cancelada por el profesional')
   WHERE suscripcion_id=ANY($1::uuid[]) AND estado='PENDIENTE'`,[ids]);
  return updated.rows.map((row:any)=>({
   ...row,
   estado_anterior:toCancel.find((previous:any)=>previous.id===row.id)?.estado||null
  }));
 });
 if(cancelledRows===null)return null;
 for(const cancelled of cancelledRows){
  try{await logAction(usuarioId,'SUBSCRIPTION_CANCELLED',{
   suscripcion_id:cancelled.id,
   suscripcion_principal_id:id,
   plan_id:cancelled.plan_id,
   estado_anterior:cancelled.estado_anterior,
   estado_nuevo:'CANCELLED'
  });}
  catch(err){console.warn('Could not write subscription cancellation audit log:',err);}
 }
 return cancelledRows.find((row:any)=>row.id===id)||await getSubscriptionById(id);
}
export async function history(usuarioId:string){const r=await query(`SELECT s.*,p.nombre plan_nombre,p.precio_monthly,p.duracion_dias FROM suscripciones s LEFT JOIN planes p ON p.id=s.plan_id WHERE s.usuario_id=$1 ORDER BY s.created_at DESC`,[usuarioId]);return r.rows;}
export async function updateSubscriptionStatus(id:string,estado:string){const res=await query('UPDATE suscripciones SET estado=$1 WHERE id=$2 RETURNING *',[estado,id]);return res.rows[0];}
export async function renewSubscription(id:string){
 const initial=await getSubscriptionById(id);
 if(!initial)return null;
 const renewed=await withTransaction(async client=>{
  await client.query('SELECT id FROM usuarios WHERE id=$1 FOR UPDATE',[initial.usuario_id]);
  const currentResult=await client.query(`SELECT s.*,p.precio_monthly,p.duracion_dias,p.periodo,p.descuento_porcentaje
    FROM suscripciones s JOIN planes p ON p.id=s.plan_id
    WHERE s.id=$1 AND s.usuario_id=$2 FOR UPDATE OF s,p`,[id,initial.usuario_id]);
  const current=currentResult.rows[0];
  if(!current)return null;
  if(!['ACTIVE','EXPIRED'].includes(current.estado))throw new Error('Esta suscripción no se puede renovar en su estado actual');
  const pending=await client.query(`SELECT id FROM suscripciones WHERE usuario_id=$1 AND estado='PENDING_PAYMENT' AND id<>$2 LIMIT 1`,[current.usuario_id,id]);
  if(pending.rows[0])throw new Error('Ya tienes un pago pendiente para otra suscripción');
  const duration=Number(current.duracion_dias||30);
  const isFree=calculatePlanTotalPrice(current)===0;
  if(!isFree && current.estado==='ACTIVE' && (!current.vence || new Date(current.vence)>new Date())){
   return (await client.query(`INSERT INTO suscripciones(id,usuario_id,plan_id,estado,inicio,vence,created_at)
     VALUES(gen_random_uuid(),$1,$2,'PENDING_PAYMENT',NULL,NULL,now()) RETURNING *`,[current.usuario_id,current.plan_id])).rows[0];
  }
  if(!isFree){
   return (await client.query(`UPDATE suscripciones SET estado='PENDING_PAYMENT' WHERE id=$1 AND estado IN ('ACTIVE','EXPIRED') RETURNING *`,[id])).rows[0];
  }
  const base=current.vence&&new Date(current.vence)>new Date()?new Date(current.vence):new Date();
  const vence=new Date(base.getTime()+duration*86400000);
  return (await client.query(`UPDATE suscripciones SET estado='ACTIVE',inicio=COALESCE(inicio,now()),vence=$1 WHERE id=$2 AND estado IN ('ACTIVE','EXPIRED') RETURNING *`,[vence,id])).rows[0];
 });
 if(renewed){
  const action=renewed.estado==='PENDING_PAYMENT'?'SUBSCRIPTION_RENEWAL_REQUESTED':'SUBSCRIPTION_RENEWED';
  try{await logAction(initial.usuario_id,action,{suscripcion_id:renewed.id,suscripcion_origen_id:id,plan_id:renewed.plan_id,estado_nuevo:renewed.estado,vence:renewed.vence||null});}
  catch(err){console.warn('Could not write subscription renewal audit log:',err);}
 }
 return renewed;
}
export async function getSubscriptionById(id:string){const res=await query(`SELECT s.*,p.nombre plan_nombre,p.precio_monthly,p.moneda,p.beneficios,p.duracion_dias,p.descuento_porcentaje,p.periodo FROM suscripciones s LEFT JOIN planes p ON p.id=s.plan_id WHERE s.id=$1 LIMIT 1`,[id]);return res.rows[0];}
export async function expireActiveSubscriptions(){
 const res=await query(`UPDATE suscripciones SET estado='EXPIRED' WHERE estado='ACTIVE' AND vence IS NOT NULL AND vence<=now() RETURNING id,usuario_id`);
 for(const row of res.rows){
  try{await createNotification(row.usuario_id,'SUSCRIPCION_VENCIDA',{titulo:'Tu suscripción ha vencido',mensaje:'Tu período de suscripción terminó. Puedes revisar los planes disponibles para reactivar tu espacio.',url:'/#/subscription',suscripcion_id:row.id},`subscription:${row.id}:expired`);}
  catch(err){console.warn('Could not notify subscription expiry:',err);}
 }
 return res.rows;
}
export async function sendSubscriptionExpiryReminders(){
 const r=await query(`SELECT id,usuario_id,vence FROM suscripciones WHERE estado='ACTIVE' AND vence>now() AND vence<=now()+interval '3 days'`);
 let sent=0;
 for(const row of r.rows){
  const day=new Date(row.vence).toISOString().slice(0,10);
  const n=await createNotification(row.usuario_id,'SUSCRIPCION_POR_VENCER',{titulo:'Tu suscripción está por vencer',mensaje:'Tu período actual termina pronto. Revisa las opciones de renovación para mantener tu espacio activo.',url:'/#/subscription',suscripcion_id:row.id,vence:row.vence},`subscription:${row.id}:expiring:${day}`);
  if(n)sent++;
 }
 return {eligible:r.rows.length,created:sent};
}
export async function listExpiredSubscriptions(){const res=await query(`SELECT s.*,u.email,p.nombre plan_nombre FROM suscripciones s JOIN usuarios u ON u.id=s.usuario_id LEFT JOIN planes p ON p.id=s.plan_id WHERE s.vence<now() AND s.estado='ACTIVE'`);return res.rows;}
