import { describe, it, expect } from 'vitest';
import fs from 'fs';
import { rejectPaymentSchema } from '../backend/src/schemas/payment.schema';

const paymentService = fs.readFileSync('backend/src/services/paymentService.ts', 'utf8');
const subscriptionService = fs.readFileSync('backend/src/services/subscriptionService.ts', 'utf8');
const subscriptionController = fs.readFileSync('backend/src/controllers/subscriptionController.ts', 'utf8');
const planSelector = fs.readFileSync('frontend/src/pages/Subscription/PlanSelector.tsx', 'utf8');

describe('subscription and manual payment invariants', () => {
  it('validates submitted payment amount against the active plan price', () => {
    expect(paymentService).toContain('const expectedAmount=calculatePlanTotalPrice(sub.rows[0])');
    expect(paymentService).toContain('cents(monto)!==cents(expectedAmount)');
  });

  it('uses the discounted full-period total in the subscription UI', () => {
    expect(planSelector).toContain('calculatePlanTotalPrice(current)');
    expect(planSelector).toContain('calculatePlanTotalPrice(plan)');
  });

  it('uses the calculated full-period total to identify free plans', () => {
    expect(subscriptionService).toContain('const isFree=calculatePlanTotalPrice(plan)===0');
    expect(subscriptionService).toContain('const isFree=calculatePlanTotalPrice(current)===0');
  });

  it('serializes payment creation and prevents duplicate pending payments', () => {
    expect(paymentService).toContain('FOR UPDATE OF s');
    expect(paymentService).toContain("Ya existe un pago pendiente para esta suscripción");
  });

  it('only approves payments for subscriptions still awaiting payment', () => {
    expect(paymentService).toContain("if(sub.estado!=='PENDING_PAYMENT')");
    expect(paymentService).toContain('cents(Number(pago.monto))!==cents(calculatePlanTotalPrice(sub))');
    expect(paymentService).toContain('SELECT id FROM usuarios WHERE id=$1 FOR UPDATE');
  });

  it('only shows pending payments attached to pending subscriptions in the admin queue', () => {
    expect(paymentService).toContain("AND s.estado='PENDING_PAYMENT'");
  });

  it('invalidates pending payments when the owner cancels a subscription', () => {
    expect(subscriptionService).toContain("estado='RECHAZADO',razon_rechazo=COALESCE");
    expect(subscriptionService).toContain("WHERE suscripcion_id=ANY($1::uuid[]) AND estado='PENDIENTE'");
  });

  it('keeps an active paid subscription active while preparing its next paid period', () => {
    expect(subscriptionService).toContain("VALUES(gen_random_uuid(),$1,$2,'PENDING_PAYMENT',NULL,NULL,now()) RETURNING *");
    expect(subscriptionService).toContain("UPDATE suscripciones SET estado='PENDING_PAYMENT' WHERE id=$1 AND estado IN ('ACTIVE','EXPIRED')");
  });

  it('restricts renewal and cancellation endpoints to professional roles', () => {
    expect(subscriptionController).toContain("user.rol_nombre!=='PROFESIONAL'&&user.rol_nombre!=='SUPERADMIN'");
    expect(subscriptionController).toContain("user.rol_nombre !== 'PROFESIONAL' && user.rol_nombre !== 'SUPERADMIN'");
  });

  it('serializes rejection with approval using the same user-subscription-payment lock order', () => {
    expect(paymentService).toContain('export async function rejectPayment(pagoId:string,razon:string|undefined,adminId:string)');
    expect(paymentService).toContain('const rejected=await withTransaction(async client=>');
    expect(paymentService).toContain('SELECT id FROM usuarios WHERE id=$1 FOR UPDATE');
    expect(paymentService).toContain('SELECT id,estado FROM suscripciones WHERE id=$1 AND usuario_id=$2 FOR UPDATE');
    expect(paymentService).toContain("AND estado='PENDIENTE' RETURNING *");
    expect(paymentService).toContain("if(sub.rows[0].estado!=='PENDING_PAYMENT')");
  });

  it('validates and normalizes the optional rejection reason', () => {
    expect(rejectPaymentSchema.safeParse({}).success).toBe(true);
    expect(rejectPaymentSchema.safeParse({ razon: '  No se pudo verificar  ' }).data?.razon).toBe('No se pudo verificar');
    expect(rejectPaymentSchema.safeParse({ razon: 'x'.repeat(501) }).success).toBe(false);
    expect(rejectPaymentSchema.safeParse({ razon: 42 }).success).toBe(false);
  });

  it('rejects a payment only while its subscription remains pending', () => {
    expect(paymentService).toContain("if(sub.rows[0].estado!=='PENDING_PAYMENT')");
    expect(paymentService).toContain("WHERE id=$1 AND suscripcion_id=$3 AND estado='PENDIENTE' RETURNING *");
    expect(paymentService).toContain('await client.query(\'SELECT id FROM usuarios WHERE id=$1 FOR UPDATE\',[paymentRef.usuario_id])');
  });

  it('records the administrator and rejection reason in the audit trail', () => {
    const paymentController = fs.readFileSync('backend/src/controllers/paymentController.ts', 'utf8');
    expect(paymentService).toContain("logAction(adminId,'PAYMENT_REJECTED'");
    expect(paymentService).toContain('razon_rechazo:reason');
    expect(paymentController).toContain('paymentService.rejectPayment(id, parsed.data.razon, user.id)');
    expect(paymentController).toContain('rejectPaymentSchema.safeParse(req.body ?? {})');
  });
  it('records subscription cancellation only when the transaction changes its state', () => {
    expect(subscriptionService).toContain("const cancelledRows=await withTransaction(async client=>");
    expect(subscriptionService).toContain("if(cancelledRows===null)return null;");
    expect(subscriptionService).toContain("if(!updated.rows.length)return []");
    expect(subscriptionService).toContain("logAction(usuarioId,'SUBSCRIPTION_CANCELLED'");
    expect(subscriptionService).toContain("estado_anterior:cancelled.estado_anterior");
    expect(subscriptionService).toContain("estado='RECHAZADO',razon_rechazo=COALESCE");
  });

  it('records paid renewal requests and immediate free-plan renewals separately', () => {
    expect(subscriptionService).toContain("renewed.estado==='PENDING_PAYMENT'?'SUBSCRIPTION_RENEWAL_REQUESTED':'SUBSCRIPTION_RENEWED'");
    expect(subscriptionService).toContain("logAction(initial.usuario_id,action");
    expect(subscriptionService).toContain('suscripcion_origen_id:id');
  });

  it('cancels a queued renewal when the active subscription is cancelled', () => {
    expect(subscriptionService).toContain("WHERE usuario_id=$1 AND (id=$2 OR estado='PENDING_PAYMENT')");
    expect(subscriptionService).toContain("target.estado==='ACTIVE'");
    expect(subscriptionService).toContain("suscripcion_principal_id:id");
    expect(subscriptionService).toContain("WHERE suscripcion_id=ANY($1::uuid[]) AND estado='PENDIENTE'");
    expect(subscriptionService).toContain("SELECT id FROM usuarios WHERE id=$1 FOR UPDATE");
  });

  it('explains a rejected payment and exposes the retry path while subscription remains pending', () => {
    expect(planSelector).toContain("const rejectedPayment=useMemo");
    expect(planSelector).toContain('El pago anterior fue rechazado');
    expect(planSelector).toContain('Puedes corregir la referencia y registrar un nuevo pago');
    expect(planSelector).toContain('pendingPayment?<div className="bf-payment-pending"');
  });

  it('labels the payment reference as text rather than suggesting an unsupported file upload', () => {
    expect(planSelector).toContain('Referencia de pago (opcional)');
    expect(planSelector).not.toContain('Referencia o comprobante (opcional)');
  });

});
