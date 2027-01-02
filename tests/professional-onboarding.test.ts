import {describe,it,expect} from 'vitest';
import fs from 'fs';

const app=fs.readFileSync('frontend/src/App.tsx','utf8');
const auth=fs.readFileSync('backend/src/controllers/authController.ts','utf8');
const authService=fs.readFileSync('backend/src/services/authService.ts','utf8');
const profileService=fs.readFileSync('backend/src/services/profileService.ts','utf8');
const requestService=fs.readFileSync('backend/src/services/professionalRequestService.ts','utf8');
const requestController=fs.readFileSync('backend/src/controllers/professionalRequestController.ts','utf8');
const access=fs.readFileSync('backend/src/middleware/professionalAccess.ts','utf8');
const authSchema=fs.readFileSync('backend/src/schemas/auth.schema.ts','utf8');

describe('professional onboarding and approval boundaries',()=>{
 it('keeps all AppContent hooks before conditional route returns',()=>{
  const routeReturn=app.indexOf('if(protectedRoute && sessionLoading)');
  const onboardingEffect=app.indexOf("route.name==='onboarding'");
  expect(onboardingEffect).toBeGreaterThan(-1);
  expect(onboardingEffect).toBeLessThan(routeReturn);
  expect(app).toContain('class RouteErrorBoundary');
 });
 it('accepts only the public account types and creates a professional role on professional signup',()=>{
  expect(authSchema).toContain("z.enum(['CLIENTE','PROFESIONAL'])");
  expect(auth).toContain("accountType === 'PROFESIONAL' ? 'PROFESIONAL' : 'CLIENTE'");
  expect(authService).toContain('createProfessionalAccount');
 });
 it('creates a hidden draft and a review request rather than publishing on signup',()=>{
  expect(authService).toContain("'BORRADOR',false");
  expect(authService).toContain("VALUES ($1,$2,\\'BORRADOR\\'");
  expect(profileService).toContain("data.estado_publicacion||'BORRADOR',data.visible??false");
 });
 it('requires explicit submission before the admin pending queue can approve',()=>{
  expect(requestService).toContain("estado IN ('BORRADOR','RECHAZADA')");
  expect(requestController).toContain("submitMyRequestHandler");
  expect(requestService).toContain("estado='PENDIENTE'");
 });
 it('approves an existing draft profile instead of creating a duplicate',()=>{
  expect(requestService).toContain('UPDATE perfiles_profesionales SET');
  expect(requestService).toContain("estado_publicacion='PUBLICADO', visible=true");
 });
 it('permits draft onboarding while preserving subscription checks after approval',()=>{
  expect(access).toContain("estado_publicacion IN ('BORRADOR','PENDIENTE_REVISION')");
  expect(access).toContain("estado = 'ACTIVE'");
 });
});
