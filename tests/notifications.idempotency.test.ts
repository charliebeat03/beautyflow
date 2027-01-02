import { describe, expect, it } from 'vitest';
import fs from 'fs';

const migration=fs.readFileSync('migrations/023-saas-operations-and-notification-idempotency.sql','utf8');
const service=fs.readFileSync('backend/src/services/notificationsService.ts','utf8');
const socket=fs.readFileSync('backend/src/index.ts','utf8');
const clientSocket=fs.readFileSync('frontend/src/lib/socket.ts','utf8');
const reservations=fs.readFileSync('backend/src/services/reservationService.ts','utf8');
const billing=fs.readFileSync('backend/src/services/paymentService.ts','utf8');
const lifecycle=fs.readFileSync('backend/src/services/subscriptionService.ts','utf8');

describe('notification delivery and idempotency',()=>{
 it('enforces unique event keys and per-user unread indexes',()=>{
  expect(migration).toContain('uq_notificaciones_event_key');
  expect(migration).toContain('idx_notificaciones_usuario_unread_created');
 });
 it('deduplicates notification inserts and emits only persisted notifications',()=>{
  expect(service).toContain('ON CONFLICT (event_key) WHERE event_key IS NOT NULL DO NOTHING');
  expect(service).toContain("io.to(`user_${usuarioId}`).emit('notification:new'");
 });
 it('authenticates user sockets before joining their private notification room',()=>{
  expect(socket).toContain('socket.data as any).user');
  expect(socket).toContain('socket.join(`user_${connectedUser.id}`)');
  expect(socket).toContain('credentials: true');
  expect(clientSocket).toContain('getSocketToken');
  expect(clientSocket).toContain('auth:(callback)');
  expect(clientSocket).toContain('withCredentials:false');
  expect(socket).toContain('socket.handshake.auth?.token');
 });
 it('centralizes reservation push delivery and uses stable event keys',()=>{
  expect(reservations).toContain('reservation:${created.id}:professional');
  expect(reservations).toContain('availability:${row.disponibilidad_id}:released:${item.cliente_id}');
  expect(reservations).not.toContain('sendPushNotification');
 });
 it('notifies payment and subscription lifecycle transitions with idempotency keys',()=>{
  expect(billing).toContain('payment:${pagoId}:approved');
  expect(billing).toContain('payment:${pagoId}:rejected');
  expect(lifecycle).toContain('subscription:${row.id}:expired');
  expect(lifecycle).toContain('subscription:${row.id}:expiring:${day}');
 });
});
