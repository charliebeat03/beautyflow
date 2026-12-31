import { query, withTransaction } from '../db/index';
import { logAction } from './auditService';
import { calculatePlanTotalPrice } from './planPricing';
import { createNotification } from './notificationsService';

export async function createPayment(usuarioId:string,suscripcionId:string,monto:number,proveedor:string,proveedorId:string,metodoPago?:string,referencia?:string){
 const created=await withTransaction(async client=>{
  const sub=await client.query(`SELECT s.id,s.usuario_id,s.estado,p.precio_monthly,p.duracion_dias,p.periodo,p.descuento_porcentaje
    FROM suscripciones s JOIN planes p ON p.id=s.plan_id
    WHERE s.id=$1 AND s.usuario_id=$2 FOR UPDATE OF s`,[suscripcionId,usuarioId]);
  if(!sub.rows[0])throw new Error('Suscripción no encontrada');
  if(sub.rows[0].estado!=='PENDING_PAYMENT')throw new Error('Esta suscripción no está pendiente de pago');
  const expectedAmount=calculatePlanTotalPrice(sub.rows[0]);
  const cents=(value:number)=>Math.round((value+Number.EPSILON)*100);
  if(!Number.isFinite(expectedAmount)||expectedAmount<=0)throw new Error('El plan no tiene un importe de pago válido');
  if(!Number.isFinite(monto)||monto<=0||cents(monto)!==cents(expectedAmount))throw new Error('El monto no coincide con el precio vigente del plan');
  const pending=await client.query(`SELECT id FROM pagos WHERE suscripcion_id=$1 AND estado='PENDIENTE' LIMIT 1`,[suscripcionId]);
  if(pending.rows[0])throw new Error('Ya existe un pago pendiente para esta suscripción');
  const res=await client.query(`INSERT INTO pagos(id,usuario_id,suscripcion_id,monto,moneda,proveedor,proveedor_id,metodo_pago,referencia,estado,creado_en) VALUES(gen_random_uuid(),$1,$2,$3,'CUP',$4,$5,$6,$7,'PENDIENTE',now()) RETURNING *`,[usuarioId,suscripcionId,monto,proveedor,proveedorId||null,metodoPago||null,referencia||null]);
  return res.rows[0];
 });
 try{await logAction(usuarioId,'PAYMENT_SUBMITTED',{pago_id:created?.id,suscripcion_id:suscripcionId,monto});}
 catch(err){console.warn('Could not write payment submission audit log:',err);}
 if(created){try{await createNotification(usuarioId,'PAGO_REGISTRADO',{titulo:'Pago recibido',mensaje:'Registramos tu comprobante. El equipo revisará el pago antes de activar la suscripción.',url:'/#/subscription',pago_id:created.id,suscripcion_id:suscripcionId},`payment:${created.id}:submitted`);}catch(err){console.warn('Could not notify payment submission:',err);}}
 return created;
}
export async function getPaymentById(id:string,usuarioId?:string){const params:any[]=[id];let where='WHERE p.id=$1';if(usuarioId){params.push(usuarioId);where+=' AND p.usuario_id=$2'}const res=await query(`SELECT p.* FROM pagos p ${where} LIMIT 1`,params);return res.rows[0];}
export async function listPaymentsForUser(usuarioId:string){const res=await query('SELECT * FROM pagos WHERE usuario_id=$1 ORDER BY creado_en DESC',[usuarioId]);return res.rows;}
export async function listAllPayments(limit=100,offset=0){const res=await query(`SELECT p.*,u.email,u.nombre,u.apellido,pl.nombre plan_nombre FROM pagos p LEFT JOIN usuarios u ON u.id=p.usuario_id LEFT JOIN suscripciones s ON s.id=p.suscripcion_id LEFT JOIN planes pl ON pl.id=s.plan_id ORDER BY p.creado_en DESC LIMIT $1 OFFSET $2`,[limit,offset]);return res.rows;}
export async function listPendingPayments(){const res=await query(`SELECT p.*,u.email,u.nombre,u.apellido,s.plan_id,pl.nombre plan_nombre FROM pagos p JOIN usuarios u ON u.id=p.usuario_id JOIN suscripciones s ON s.id=p.suscripcion_id LEFT JOIN planes pl ON pl.id=s.plan_id WHERE p.estado='PENDIENTE' AND s.estado='PENDING_PAYMENT' ORDER BY p.creado_en DESC`);return res.rows;}

export async function approvePayment(pagoId:string,adminId:string){
 const approved=await withTransaction(async client=>{
  // Read the owner first, then lock in a consistent order: user -> subscription -> payment.
  const initial=await client.query('SELECT usuario_id FROM pagos WHERE id=$1 LIMIT 1',[pagoId]);
  const ownerId=initial.rows[0]?.usuario_id;
  if(!ownerId)return null;
  await client.query('SELECT id FROM usuarios WHERE id=$1 FOR UPDATE',[ownerId]);
  const subRef=await client.query('SELECT suscripcion_id FROM pagos WHERE id=$1 LIMIT 1',[pagoId]);
  const subscriptionId=subRef.rows[0]?.suscripcion_id;
  if(!subscriptionId)throw new Error('El pago no tiene suscripción asociada');
  const subRes=await client.query(`SELECT s.*,p.duracion_dias,p.precio_monthly,p.periodo,p.descuento_porcentaje
    FROM suscripciones s JOIN planes p ON p.id=s.plan_id
    WHERE s.id=$1 AND s.usuario_id=$2 FOR UPDATE OF s`,[subscriptionId,ownerId]);
  const sub=subRes.rows[0];
  if(!sub)throw new Error('Suscripción no encontrada');
  if(sub.estado!=='PENDING_PAYMENT')throw new Error('La suscripción ya no está pendiente de pago');
  const pay=await client.query(`SELECT p.* FROM pagos p
    WHERE p.id=$1 AND p.suscripcion_id=$2 AND p.estado='PENDIENTE' FOR UPDATE`,[pagoId,subscriptionId]);
  const pago=pay.rows[0];
  if(!pago)return null;
  const cents=(value:number)=>Math.round((value+Number.EPSILON)*100);
  if(cents(Number(pago.monto))!==cents(calculatePlanTotalPrice(sub)))throw new Error('El importe del pago no coincide con el precio del plan');

  const active=await client.query(`SELECT id,vence FROM suscripciones
    WHERE usuario_id=$1 AND estado='ACTIVE' AND id<>$2
    ORDER BY vence DESC NULLS LAST LIMIT 1 FOR UPDATE`,[sub.usuario_id,sub.id]);
  const base=active.rows[0]?.vence&&new Date(active.rows[0].vence)>new Date()?new Date(active.rows[0].vence):new Date();
  const duration=Number(sub.duracion_dias||30);
  const vence=new Date(base.getTime()+duration*86400000);
  await client.query(`UPDATE pagos SET estado='APROBADO',aprobado_por=$2,fecha_pago=COALESCE(fecha_pago,now()) WHERE id=$1`,[pagoId,adminId]);
  if(active.rows[0])await client.query(`UPDATE suscripciones SET estado='EXPIRED' WHERE id=$1`,[active.rows[0].id]);
  await client.query(`UPDATE suscripciones SET estado='ACTIVE',inicio=$1,vence=$2 WHERE id=$3`,[base,vence,sub.id]);
  return (await client.query('SELECT * FROM pagos WHERE id=$1',[pagoId])).rows[0];
 });
 if(approved){
  try{await logAction(adminId,'PAYMENT_APPROVED',{pago_id:pagoId,suscripcion_id:approved.suscripcion_id});}
  catch(err){console.warn('Could not write payment approval audit log:',err);}
  try{await createNotification(approved.usuario_id,'PAGO_APROBADO',{titulo:'Pago aprobado',mensaje:'Tu pago fue verificado y tu suscripción ya está activa.',url:'/#/subscription',pago_id:pagoId,suscripcion_id:approved.suscripcion_id},`payment:${pagoId}:approved`);}
  catch(err){console.warn('Could not notify payment approval:',err);}
 }
 return approved;
}
export async function rejectPayment(pagoId:string,razon:string|undefined,adminId:string){
 const reason=razon?.trim()||null;
 const rejected=await withTransaction(async client=>{
  // Keep the same lock order as approval: user -> subscription -> payment.
  const initial=await client.query('SELECT usuario_id,suscripcion_id FROM pagos WHERE id=$1 LIMIT 1',[pagoId]);
  const paymentRef=initial.rows[0];
  if(!paymentRef)return null;
  await client.query('SELECT id FROM usuarios WHERE id=$1 FOR UPDATE',[paymentRef.usuario_id]);
  const sub=await client.query('SELECT id,estado FROM suscripciones WHERE id=$1 AND usuario_id=$2 FOR UPDATE',[paymentRef.suscripcion_id,paymentRef.usuario_id]);
  if(!sub.rows[0])throw new Error('Suscripción no encontrada');
  if(sub.rows[0].estado!=='PENDING_PAYMENT')throw new Error('La suscripción ya no está pendiente de pago');
  const updated=await client.query(`UPDATE pagos SET estado='RECHAZADO',razon_rechazo=$2
   WHERE id=$1 AND suscripcion_id=$3 AND estado='PENDIENTE' RETURNING *`,[pagoId,reason,paymentRef.suscripcion_id]);
  return updated.rows[0]||null;
 });
 if(rejected){
  try{await logAction(adminId,'PAYMENT_REJECTED',{pago_id:pagoId,suscripcion_id:rejected.suscripcion_id,razon_rechazo:reason});}
  catch(err){console.warn('Could not write payment rejection audit log:',err);}
  try{await createNotification(rejected.usuario_id,'PAGO_RECHAZADO',{titulo:'Pago rechazado',mensaje:reason?`No pudimos aprobar tu pago: ${reason}`:'No pudimos verificar tu pago. Revisa los datos y vuelve a intentarlo.',url:'/#/subscription',pago_id:pagoId,suscripcion_id:rejected.suscripcion_id},`payment:${pagoId}:rejected`);}
  catch(err){console.warn('Could not notify payment rejection:',err);}
 }
 return rejected;
}
export async function refundPayment(pagoId:string){const res=await query(`UPDATE pagos SET estado='REEMBOLSADO' WHERE id=$1 AND estado='APROBADO' RETURNING *`,[pagoId]);return res.rows[0];}
export async function getPaymentStats(){const res=await query(`SELECT COUNT(*) total_payments,COUNT(*) FILTER(WHERE estado='APROBADO') approved_payments,COUNT(*) FILTER(WHERE estado='PENDIENTE') pending_payments,COUNT(*) FILTER(WHERE estado='RECHAZADO') rejected_payments,COALESCE(SUM(monto) FILTER(WHERE estado='APROBADO'),0) total_approved FROM pagos`);return res.rows[0];}
