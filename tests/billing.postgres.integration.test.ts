import { afterAll, afterEach, describe, expect, it } from 'vitest';
import pool from '../backend/src/db';
import {runWithDbContext} from '../backend/src/db/context';
import { approvePayment, createPayment, rejectPayment } from '../backend/src/services/paymentService';
import { cancelSubscription } from '../backend/src/services/subscriptionService';

const integrationDescribe = process.env.RUN_POSTGRES_INTEGRATION === 'true' ? describe : describe.skip;
const createdUsers: string[] = [];
const createdPlans: string[] = [];

async function makeUser(label: string) {
  const email = `billing-it-${label}-${Date.now()}-${Math.random().toString(16).slice(2)}@beautyflow.test`;
  const result = await pool.query(
    'INSERT INTO usuarios(id,nombre,apellido,email) VALUES(gen_random_uuid(),$1,$2,$3) RETURNING id',
    [`Integration ${label}`, 'Test', email]
  );
  const id = result.rows[0].id as string;
  createdUsers.push(id);
  return id;
}

async function makePlan() {
  const name = `INTEGRATION-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const result = await pool.query(
    `INSERT INTO planes(id,nombre,precio_monthly,beneficios,periodo,duracion_dias,descuento_porcentaje,moneda,activo)
     VALUES(gen_random_uuid(),$1,100,'[]'::jsonb,'MENSUAL',30,0,'CUP',true) RETURNING id`,
    [name]
  );
  const id = result.rows[0].id as string;
  createdPlans.push(id);
  return id;
}

async function makeSubscription(userId: string, planId: string, state: 'ACTIVE' | 'PENDING_PAYMENT') {
  const result = await pool.query(
    `INSERT INTO suscripciones(id,usuario_id,plan_id,estado,inicio,vence,created_at)
     VALUES(gen_random_uuid(),$1,$2,$3,CASE WHEN $3='ACTIVE' THEN now() ELSE NULL END,
       CASE WHEN $3='ACTIVE' THEN now()+interval '30 days' ELSE NULL END,now()) RETURNING id`,
    [userId, planId, state]
  );
  return result.rows[0].id as string;
}

async function makePayment(userId: string, subscriptionId: string) {
  const result = await pool.query(
    `INSERT INTO pagos(id,usuario_id,suscripcion_id,monto,moneda,proveedor,proveedor_id,estado,creado_en)
     VALUES(gen_random_uuid(),$1,$2,100,'CUP','MANUAL','integration','PENDIENTE',now()) RETURNING id`,
    [userId, subscriptionId]
  );
  return result.rows[0].id as string;
}

integrationDescribe('billing lifecycle against PostgreSQL', () => {
  afterEach(async () => {
    if (createdUsers.length) {
      await pool.query('DELETE FROM audit_logs WHERE actor_id=ANY($1::uuid[])', [createdUsers]);
      await pool.query('DELETE FROM usuarios WHERE id=ANY($1::uuid[])', [createdUsers]);
      createdUsers.length = 0;
    }
    if (createdPlans.length) {
      await pool.query('DELETE FROM planes WHERE id=ANY($1::uuid[])', [createdPlans]);
      createdPlans.length = 0;
    }
  });

  afterAll(async () => {
    await pool.end();
  });
  it('serializes simultaneous approval and rejection of the same payment', async () => {
    const userId = await makeUser('approve-reject-owner');
    const adminId = await makeUser('approve-reject-admin');
    const planId = await makePlan();
    const subscriptionId = await makeSubscription(userId, planId, 'PENDING_PAYMENT');
    const paymentId = await makePayment(userId, subscriptionId);

    const outcomes = await Promise.allSettled([
      runWithDbContext({userId:adminId,role:'SUPERADMIN'},()=>approvePayment(paymentId, adminId)),
      runWithDbContext({userId:adminId,role:'SUPERADMIN'},()=>rejectPayment(paymentId, 'Verificación de integración', adminId))
    ]);

    expect(outcomes.filter(result => result.status === 'fulfilled')).toHaveLength(1);
    const state = await pool.query(
      `SELECT p.estado pago_estado,s.estado suscripcion_estado
       FROM pagos p JOIN suscripciones s ON s.id=p.suscripcion_id WHERE p.id=$1`,
      [paymentId]
    );
    expect(['APROBADO', 'RECHAZADO']).toContain(state.rows[0].pago_estado);
    if (state.rows[0].pago_estado === 'APROBADO') {
      expect(state.rows[0].suscripcion_estado).toBe('ACTIVE');
    } else {
      expect(state.rows[0].suscripcion_estado).toBe('PENDING_PAYMENT');
    }
  }, 20000);

  it('allows only one pending payment when two submissions arrive simultaneously', async () => {
    const userId = await makeUser('duplicate-submit');
    const planId = await makePlan();
    const subscriptionId = await makeSubscription(userId, planId, 'PENDING_PAYMENT');

    const outcomes = await Promise.allSettled([
      runWithDbContext({userId,role:'CLIENTE'},()=>createPayment(userId, subscriptionId, 100, 'MANUAL', 'integration-a')),
      runWithDbContext({userId,role:'CLIENTE'},()=>createPayment(userId, subscriptionId, 100, 'MANUAL', 'integration-b'))
    ]);

    expect(outcomes.filter(result => result.status === 'fulfilled')).toHaveLength(1);
    const pending = await pool.query(
      `SELECT count(*)::int total FROM pagos WHERE suscripcion_id=$1 AND estado='PENDIENTE'`,
      [subscriptionId]
    );
    expect(pending.rows[0].total).toBe(1);
  }, 20000);

  it('keeps payment and subscription states consistent when approval races cancellation', async () => {
    const userId = await makeUser('cancel-approve-owner');
    const adminId = await makeUser('cancel-approve-admin');
    const planId = await makePlan();
    const activeId = await makeSubscription(userId, planId, 'ACTIVE');
    const renewalId = await makeSubscription(userId, planId, 'PENDING_PAYMENT');
    const paymentId = await makePayment(userId, renewalId);

    await Promise.allSettled([
      runWithDbContext({userId,role:'PROFESIONAL'},()=>cancelSubscription(activeId, userId)),
      runWithDbContext({userId:adminId,role:'SUPERADMIN'},()=>approvePayment(paymentId, adminId))
    ]);

    const state = await pool.query(
      `SELECT p.estado pago_estado,
        active.estado plan_anterior_estado,
        renewal.estado renovacion_estado
       FROM pagos p
       JOIN suscripciones renewal ON renewal.id=p.suscripcion_id
       JOIN suscripciones active ON active.id=$2
       WHERE p.id=$1`,
      [paymentId, activeId]
    );
    expect(state.rows).toHaveLength(1);
    const row = state.rows[0];
    if (row.pago_estado === 'RECHAZADO') {
      expect(row.plan_anterior_estado).toBe('CANCELLED');
      expect(row.renovacion_estado).toBe('CANCELLED');
    } else {
      expect(row.pago_estado).toBe('APROBADO');
      expect(row.plan_anterior_estado).toBe('EXPIRED');
      expect(row.renovacion_estado).toBe('ACTIVE');
    }
  }, 20000);
  it('allows a fresh payment submission after the previous attempt was rejected', async () => {
    const userId = await makeUser('retry-after-rejection');
    const adminId = await makeUser('retry-after-rejection-admin');
    const planId = await makePlan();
    const subscriptionId = await makeSubscription(userId, planId, 'PENDING_PAYMENT');
    const firstPaymentId = await makePayment(userId, subscriptionId);

    await runWithDbContext({userId:adminId,role:'SUPERADMIN'},()=>rejectPayment(firstPaymentId, 'Referencia ilegible', adminId));
    const retry = await runWithDbContext({userId,role:'CLIENTE'},()=>createPayment(userId, subscriptionId, 100, 'MANUAL', 'integration-retry'));

    const states = await pool.query(
      'SELECT estado FROM pagos WHERE suscripcion_id=$1 ORDER BY creado_en,id',
      [subscriptionId]
    );
    expect(retry.id).not.toBe(firstPaymentId);
    expect(states.rows.map((row:any) => row.estado).sort()).toEqual(['PENDIENTE', 'RECHAZADO']);
  }, 20000);

  it('does not duplicate cancellation audit events when cancellation is repeated', async () => {
    const userId = await makeUser('repeat-cancellation');
    const planId = await makePlan();
    const subscriptionId = await makeSubscription(userId, planId, 'ACTIVE');

    await runWithDbContext({userId,role:'PROFESIONAL'},()=>cancelSubscription(subscriptionId, userId));
    await runWithDbContext({userId,role:'PROFESIONAL'},()=>cancelSubscription(subscriptionId, userId));

    const events = await pool.query(
      `SELECT count(*)::int total FROM audit_logs
       WHERE actor_id=$1 AND accion='SUBSCRIPTION_CANCELLED' AND meta->>'suscripcion_id'=$2`,
      [userId, subscriptionId]
    );
    expect(events.rows[0].total).toBe(1);
  }, 20000);

});
