import { query, withTransaction } from '../db/index';
import { logAction } from './auditService';

export async function createPayment(usuarioId:string,suscripcionId:string,monto:number,proveedor:string,proveedorId:string,metodoPago?:string,referencia?:string){
 const sub=await query(`SELECT s.id,s.usuario_id,s.estado,p.precio_monthly FROM suscripciones s LEFT JOIN planes p ON p.id=s.plan_id WHERE s.id=$1 AND s.usuario_id=$2 LIMIT 1`,[suscripcionId,usuarioId]);
 if(!sub.rows[0])throw new Error('Suscripción no encontrada');
 if(sub.rows[0].estado!=='PENDING_PAYMENT')throw new Error('Esta suscripción no está pendiente de pago');
 if(!Number.isFinite(monto)||monto<=0)throw new Error('Monto inválido');
 const res=await query(`INSERT INTO pagos(id,usuario_id,suscripcion_id,monto,moneda,proveedor,proveedor_id,metodo_pago,referencia,estado,creado_en) VALUES(gen_random_uuid(),$1,$2,$3,'CUP',$4,$5,$6,$7,'PENDIENTE',now()) RETURNING *`,[usuarioId,suscripcionId,monto,proveedor,proveedorId||null,metodoPago||null,referencia||null]); await logAction(usuarioId,'PAYMENT_SUBMITTED',{pago_id:res.rows[0]?.id,suscripcion_id:suscripcionId,monto}); return res.rows[0];
}
export async function getPaymentById(id:string,usuarioId?:string){const params:any[]=[id];let where='WHERE p.id=$1';if(usuarioId){params.push(usuarioId);where+=' AND p.usuario_id=$2'}const res=await query(`SELECT p.* FROM pagos p ${where} LIMIT 1`,params);return res.rows[0];}
export async function listPaymentsForUser(usuarioId:string){const res=await query('SELECT * FROM pagos WHERE usuario_id=$1 ORDER BY creado_en DESC',[usuarioId]);return res.rows;}
export async function listAllPayments(limit=100,offset=0){const res=await query(`SELECT p.*,u.email,u.nombre,u.apellido,pl.nombre plan_nombre FROM pagos p LEFT JOIN usuarios u ON u.id=p.usuario_id LEFT JOIN suscripciones s ON s.id=p.suscripcion_id LEFT JOIN planes pl ON pl.id=s.plan_id ORDER BY p.creado_en DESC LIMIT $1 OFFSET $2`,[limit,offset]);return res.rows;}
export async function listPendingPayments(){const res=await query(`SELECT p.*,u.email,u.nombre,u.apellido,s.plan_id,pl.nombre plan_nombre FROM pagos p JOIN usuarios u ON u.id=p.usuario_id LEFT JOIN suscripciones s ON s.id=p.suscripcion_id LEFT JOIN planes pl ON pl.id=s.plan_id WHERE p.estado='PENDIENTE' ORDER BY p.creado_en DESC`);return res.rows;}

export async function approvePayment(pagoId:string,adminId:string){
 const approved=await withTransaction(async client=>{
  const pay=await client.query(`SELECT p.* FROM pagos p WHERE p.id=$1 AND p.estado='PENDIENTE' FOR UPDATE`,[pagoId]);
  const pago=pay.rows[0]; if(!pago)return null;
  if(!pago.suscripcion_id)throw new Error('El pago no tiene suscripción asociada');
  const subRes=await client.query(`SELECT s.*,p.duracion_dias,p.precio_monthly FROM suscripciones s LEFT JOIN planes p ON p.id=s.plan_id WHERE s.id=$1 FOR UPDATE`,[pago.suscripcion_id]);
  const sub=subRes.rows[0]; if(!sub)throw new Error('Suscripción no encontrada');
  const active=await client.query(`SELECT id,vence FROM suscripciones WHERE usuario_id=$1 AND estado='ACTIVE' AND id<>$2 ORDER BY vence DESC NULLS LAST LIMIT 1 FOR UPDATE`,[sub.usuario_id,sub.id]);
  const base=active.rows[0]?.vence&&new Date(active.rows[0].vence)>new Date()?new Date(active.rows[0].vence):new Date();
  const duration=Number(sub.duracion_dias||30); const vence=new Date(base.getTime()+duration*86400000);
  await client.query(`UPDATE pagos SET estado='APROBADO',aprobado_por=$2,fecha_pago=COALESCE(fecha_pago,now()) WHERE id=$1`,[pagoId,adminId]);
  if(active.rows[0])await client.query(`UPDATE suscripciones SET estado='EXPIRED' WHERE id=$1`,[active.rows[0].id]);
  await client.query(`UPDATE suscripciones SET estado='ACTIVE',inicio=$1,vence=$2 WHERE id=$3`,[base,vence,sub.id]);
  return (await client.query('SELECT * FROM pagos WHERE id=$1',[pagoId])).rows[0];
 });
 if(approved)await logAction(adminId,'PAYMENT_APPROVED',{pago_id:pagoId,suscripcion_id:approved.suscripcion_id});
 return approved;
}
export async function rejectPayment(pagoId:string,razon?:string){const res=await query(`UPDATE pagos SET estado='RECHAZADO',razon_rechazo=$2 WHERE id=$1 AND estado='PENDIENTE' RETURNING *`,[pagoId,razon||null]);return res.rows[0];}
export async function refundPayment(pagoId:string){const res=await query(`UPDATE pagos SET estado='REEMBOLSADO' WHERE id=$1 AND estado='APROBADO' RETURNING *`,[pagoId]);return res.rows[0];}
export async function getPaymentStats(){const res=await query(`SELECT COUNT(*) total_payments,COUNT(*) FILTER(WHERE estado='APROBADO') approved_payments,COUNT(*) FILTER(WHERE estado='PENDIENTE') pending_payments,COUNT(*) FILTER(WHERE estado='RECHAZADO') rejected_payments,COALESCE(SUM(monto) FILTER(WHERE estado='APROBADO'),0) total_approved FROM pagos`);return res.rows[0];}
