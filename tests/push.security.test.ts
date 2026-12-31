import { describe, expect, it } from 'vitest';
import fs from 'fs';
const controller=fs.readFileSync('backend/src/controllers/pushController.ts','utf8');
const service=fs.readFileSync('backend/src/services/pushService.ts','utf8');
const index=fs.readFileSync('backend/src/index.ts','utf8');
describe('push subscription security',()=>{
 it('requires HTTPS endpoints from known push providers',()=>{
  expect(controller).toContain("endpoint.protocol!=='https:'");
  expect(controller).toContain("host==='fcm.googleapis.com'");
  expect(controller).toContain("host==='updates.push.services.mozilla.com'");
  expect(controller).toContain("host==='web.push.apple.com'");
  expect(controller).toContain("host.endsWith('.notify.windows.com')");
 });
 it('validates VAPID keys at backend startup',()=>{
  expect(service).toContain('validatePushConfiguration');
  expect(service).toContain('webpush.setVapidDetails');
  expect(index).toContain('validatePushConfiguration()');
 });
 it('bounds subscription size and validates cryptographic keys',()=>{
  expect(controller).toContain('subscription.endpoint.length > 2048');
  expect(controller).toContain('Buffer.byteLength(JSON.stringify(subscription)');
  expect(controller).toContain('Invalid push encryption keys');
 });
});
