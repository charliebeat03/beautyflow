import { describe, expect, it } from 'vitest';
import fs from 'fs';

const migration=fs.readFileSync('migrations/024-beautyflow-media-storage.sql','utf8');
const edge=fs.readFileSync('supabase/functions/beautyflow-media/index.ts','utf8');
const controller=fs.readFileSync('backend/src/controllers/mediaController.ts','utf8');
const app=fs.readFileSync('backend/src/app.ts','utf8');
const routes=fs.readFileSync('backend/src/routes/media.ts','utf8');
const limiter=fs.readFileSync('backend/src/middleware/rateLimit.ts','utf8');

describe('persistent media storage',()=>{
 it('provisions a public-read bucket with strict image types and a 3 MB cap',()=>{
  expect(migration).toContain("'beautyflow-media','beautyflow-media',true,3145728");
  expect(migration).toContain("ARRAY['image/jpeg','image/png','image/webp']");
 });
 it('authenticates storage mutations with a short-lived asymmetric signature',()=>{
  expect(edge).toContain('x-beautyflow-signature');
  expect(edge).toContain('crypto.subtle.verify');
  expect(edge).toContain('SUPABASE_SECRET_KEYS');
  expect(edge).toContain('upsert:false');
  expect(edge).toContain('path.startsWith(owner+"/")');
  expect(edge).toContain('admin.storage.getBucket(bucket)');
  expect(controller).toContain('checkPersistentStorage');
 });
 it('validates image signatures and uses remote persistent storage instead of disk',()=>{
  expect(controller).toContain('matchesImageSignature(req.file.buffer');
  expect(controller).toContain('crypto.sign');
  expect(controller).toContain('SUPABASE_STORAGE_SIGNING_KEY');
  expect(controller).toContain("ownerId,contentType||'',digest");
  expect(edge).toContain('owner,mime,hex(new Uint8Array(digest))');
  expect(controller).not.toContain('diskStorage');
 });
 it('rate limits authenticated image uploads per account',()=>{
  expect(routes).toContain('authMiddleware,mediaLimiter,uploadImage.single');
  expect(limiter).toContain('max: 12');
  expect(limiter).toContain('req.user?.id');
 });
 it('does not expose a local uploads directory as a public static mount',()=>{
  expect(app).not.toContain("app.use('/uploads'");
 });
});
