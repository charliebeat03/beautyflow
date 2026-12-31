import {describe,it,expect} from 'vitest';
import fs from 'fs';
const testerMigration=fs.readFileSync('migrations/023-saas-operations-and-notification-idempotency.sql','utf8');
const storageMigration=fs.readFileSync('migrations/024-beautyflow-media-storage.sql','utf8');
const auth=fs.readFileSync('backend/src/middleware/auth.ts','utf8');
const testerService=fs.readFileSync('backend/src/services/testersService.ts','utf8');
const adminService=fs.readFileSync('backend/src/services/adminService.ts','utf8');
const testerController=fs.readFileSync('backend/src/controllers/testersController.ts','utf8');
const adminRoutes=fs.readFileSync('backend/src/routes/admin.ts','utf8');
const notifications=fs.readFileSync('backend/src/services/notificationsService.ts','utf8');
const reservations=fs.readFileSync('backend/src/services/reservationService.ts','utf8');
const payments=fs.readFileSync('backend/src/services/paymentService.ts','utf8');
const subscriptions=fs.readFileSync('backend/src/services/subscriptionService.ts','utf8');
const media=fs.readFileSync('backend/src/controllers/mediaController.ts','utf8');
const pwa=fs.readFileSync('frontend/public/sw.js','utf8');
describe('SaaS stage 3 security and lifecycle',()=>{
 it('keeps tester access as an overlay instead of replacing the base account role',()=>{
  expect(testerMigration).toContain('CREATE TABLE IF NOT EXISTS public.tester_access');
  expect(auth).toContain('LEFT JOIN tester_access ta ON ta.usuario_id = u.id');
  expect(auth).toContain('AS es_tester');
  expect(auth).toContain('r.nombre as rol_nombre');
  expect(adminService).toContain("!['CLIENTE','PROFESIONAL'].includes(user.rol)");
  expect(testerController).toContain('u.es_tester');
 });
 it('limits tester administration and feedback operations to superadmin',()=>{
  expect(adminRoutes).toContain("r.post('/testers',authMiddleware,c.grantTester)");
  expect(adminRoutes).toContain("r.delete('/testers/:id',authMiddleware,c.revokeTester)");
  expect(adminRoutes).toContain("r.get('/tester-feedback',authMiddleware,c.testerFeedback)");
  expect(testerController).toContain("u.rol_nombre!=='SUPERADMIN'");
 });
 it('deduplicates notification events and sends realtime and push as independent channels',()=>{
  expect(testerMigration).toContain('uq_notificaciones_event_key');
  expect(notifications).toContain('ON CONFLICT (event_key) WHERE event_key IS NOT NULL DO NOTHING');
  expect(notifications).toContain("emit('notification:new'");
  expect(notifications).toContain('sendPushNotification');
  expect(reservations).toContain('reservation:${created.id}:professional');
  expect(reservations).toContain('availability:${row.disponibilidad_id}:released:${item.cliente_id}');
 });
 it('keeps billing transitions protected by the database uniqueness guard and sends lifecycle notices',()=>{
  expect(testerMigration).toContain('uq_pagos_one_pending_per_subscription');
  expect(payments).toContain("'PAGO_APROBADO'");
  expect(payments).toContain("'PAGO_RECHAZADO'");
  expect(subscriptions).toContain('sendSubscriptionExpiryReminders');
  expect(subscriptions).toContain("'SUSCRIPCION_VENCIDA'");
 });
 it('stores new images in a server-side secret-key integration and validates binary signatures',()=>{
  expect(storageMigration).toContain("'beautyflow-media'");
  expect(storageMigration).toContain('file_size_limit');
  expect(media).toContain('SUPABASE_STORAGE_SIGNING_KEY');
  expect(media).toContain('multer.memoryStorage()');
  expect(media).toContain("crypto.sign('sha256'");
  expect(media).toContain('matchesImageSignature');
  expect(media).not.toContain('multer.diskStorage');
 });
 it('keeps the PWA app shell offline while excluding API and personal data from caches',()=>{
  expect(pwa).toContain("if (request.method !== 'GET') return;");
  expect(pwa).toContain("if (request.mode === 'navigate')");
  expect(pwa).toContain('API responses and personal data stay network-only');
  expect(pwa).toContain("self.addEventListener('push'");
 });
});
