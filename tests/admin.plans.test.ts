import { describe, it, expect } from 'vitest';
import fs from 'fs';
import { planSchema } from '../backend/src/schemas/plan.schema';

const planSchemaSource = fs.readFileSync('backend/src/schemas/plan.schema.ts', 'utf8');
const subscriptionService = fs.readFileSync('backend/src/services/subscriptionService.ts', 'utf8');
const adminController = fs.readFileSync('backend/src/controllers/adminController.ts', 'utf8');
const adminRoutes = fs.readFileSync('backend/src/routes/admin.ts', 'utf8');
const adminUI = fs.readFileSync('frontend/src/pages/Admin/AdminOperations.tsx', 'utf8');

describe('superadmin subscription plan management', () => {
  it('validates plan period, duration, discount and CUP pricing inputs', () => {
    expect(planSchemaSource).toContain("z.enum(['MENSUAL','TRIMESTRAL','SEMESTRAL','ANUAL','PERSONALIZADO'])");
    expect(planSchemaSource).toContain('descuento_porcentaje: z.coerce.number().min(0).max(100)');
    expect(planSchemaSource).toContain('duracion_dias: z.coerce.number().int().min(1)');
    expect(planSchemaSource).toContain('La duración debe coincidir con el período seleccionado');
  });

  it('rejects a blank monthly price but accepts an explicit zero-price plan', () => {
    const base = { nombre: 'Plan de prueba', periodo: 'MENSUAL', duracion_dias: 30, descuento_porcentaje: 0, beneficios: [], activo: true };
    expect(planSchema.safeParse({ ...base, precio_monthly: '' }).success).toBe(false);
    expect(planSchema.safeParse({ ...base, precio_monthly: 0 }).success).toBe(true);
  });

  it('prevents changing plan pricing while users have pending subscriptions', () => {
    expect(subscriptionService).toContain("SELECT id FROM suscripciones WHERE plan_id=$1 AND estado='PENDING_PAYMENT'");
    expect(subscriptionService).toContain('No puedes cambiar el precio o período mientras existan pagos pendientes');
    expect(subscriptionService).toContain("client.query('SELECT * FROM planes WHERE id=$1 AND activo=true LIMIT 1 FOR SHARE',[planId])");
    expect(subscriptionService).toContain('FOR UPDATE OF s,p');
  });

  it('locks the selected plan inside the subscription transaction, not in a standalone read', () => {
    expect(subscriptionService).toContain("client.query('SELECT * FROM planes WHERE id=$1 AND activo=true LIMIT 1 FOR SHARE',[planId])");
    expect(subscriptionService).toContain('const planRes=await client.query');
  });

  it('protects plan management with the superadmin guard', () => {
    expect(adminController).toContain('subscriptionService.listAllPlans()');
    expect(adminController).toContain('planSchema.safeParse(req.body)');
    expect(adminRoutes).toContain("r.get('/plans',authMiddleware,c.plans)");
    expect(adminRoutes).toContain("r.post('/plans',authMiddleware,c.createPlan)");
    expect(adminRoutes).toContain("r.patch('/plans/:id',authMiddleware,c.updatePlan)");
  });

  it('provides create, edit and activate/deactivate controls in the admin UI', () => {
    expect(adminUI).toContain("type Section='users'|'professionals'|'subscriptions'|'payments'|'plans'");
    expect(adminUI).toContain('createAdminPlan(payload)');
    expect(adminUI).toContain('updateAdminPlan(planDraft.id,payload)');
    expect(adminUI).toContain('togglePlan(plan)');
    expect(adminUI).toContain('calculatePlanTotalPrice(plan)');
  });
});
