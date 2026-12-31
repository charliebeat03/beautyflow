import { describe, expect, it } from 'vitest';
import fs from 'fs';

const migration=fs.readFileSync('migrations/023-saas-operations-and-notification-idempotency.sql','utf8');
const auth=fs.readFileSync('backend/src/middleware/auth.ts','utf8');
const testers=fs.readFileSync('backend/src/services/testersService.ts','utf8');
const adminService=fs.readFileSync('backend/src/services/adminService.ts','utf8');
const controller=fs.readFileSync('backend/src/controllers/testersController.ts','utf8');
const admin=fs.readFileSync('backend/src/controllers/adminController.ts','utf8');
const app=fs.readFileSync('frontend/src/App.tsx','utf8');

describe('tester overlay and privilege boundaries',()=>{
 it('stores tester access separately from the base account role',()=>{
  expect(migration).toContain('CREATE TABLE IF NOT EXISTS public.tester_access');
  expect(auth).toContain('AS es_tester');
  expect(auth).toContain('LEFT JOIN tester_access ta');
  expect(auth).not.toContain('UPDATE usuarios SET rol_id');
 });
 it('does not give tester users SUPERADMIN feature-flag mutations',()=>{
  expect(controller).toContain("if(u.rol_nombre!=='SUPERADMIN')return res.status(403)");
  expect(controller).toContain("!u.es_tester&&u.rol_nombre!=='SUPERADMIN'");
 });
 it('preserves the base client or professional role when assigning testers',()=>{
  expect(adminService).toContain("!['CLIENTE','PROFESIONAL'].includes(user.rol)");
  expect(adminService).toContain('ON CONFLICT(usuario_id) DO UPDATE SET activo=true');
 });
 it('gates beta UI with the tester overlay without rewriting the base role',()=>{
  expect(app).toContain('Boolean(r?.data?.user?.es_tester)');
  expect(app).toContain('canAccessRoute(route, role, isTester)');
  expect(app).toContain("if (route.name === 'favorites') return role === 'CLIENTE';");
 });
 it('restricts tester assignment and revocation to the superadmin guard',()=>{
  expect(admin).toContain('export async function grantTester');
  expect(admin).toContain('export async function revokeTester');
  expect(admin).toContain('if(!guard(req,res))return');
 });
});
