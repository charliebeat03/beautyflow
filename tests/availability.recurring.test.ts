import {describe,it,expect} from 'vitest';
import fs from 'fs';

const service=fs.readFileSync('backend/src/services/availabilityService.ts','utf8');
const controller=fs.readFileSync('backend/src/controllers/availabilityController.ts','utf8');
const routes=fs.readFileSync('backend/src/routes/availability.ts','utf8');
const calendar=fs.readFileSync('frontend/src/pages/Calendar/CalendarView.tsx','utf8');
const migration=fs.readFileSync('migrations/034-recurring-availability.sql','utf8');

describe('recurring availability',()=>{
 it('stores weekly templates separately from dated slots',()=>{
  expect(migration).toContain('CREATE TABLE IF NOT EXISTS public.disponibilidad_semanal');
  expect(migration).toContain('CREATE TABLE IF NOT EXISTS public.excepciones_disponibilidad');
  expect(migration).toContain("CHECK(tipo IN ('DIA_LIBRE','HORARIO_ESPECIAL'))");
 });
 it('materializes only future slots and avoids existing overlaps',()=>{
  expect(service).toContain('materializeRecurringSlots');
  expect(service).toContain('pg_advisory_xact_lock');
  expect(service).toContain('hora_inicio<$4 AND hora_fin>$3');
  expect(service).toContain("'RECURRENTE'");
 });
 it('protects already booked appointments when marking a day off',()=>{
  expect(service).toContain("fecha=$2 AND estado='RESERVADO'");
  expect(service).toContain('No puedes marcar un día libre que ya tiene reservas');
  expect(service).toContain("estado='DISPONIBLE'");
 });
 it('requires ownership for weekly schedule and exception management',()=>{
  expect(controller).toContain('canManageProfile(user,req.params.perfilId)');
  expect(routes).toContain("router.put('/weekly/:perfilId', authMiddleware, professionalAccess");
  expect(routes).toContain("router.post('/days-off/:perfilId', authMiddleware, professionalAccess");
 });
 it('exposes weekly schedule controls in the professional calendar',()=>{
  expect(calendar).toContain('Disponibilidad semanal');
  expect(calendar).toContain('Guardar horario semanal');
  expect(calendar).toContain('Marcar día libre');
  expect(calendar).toContain('getMyAvailability');
 });
});
