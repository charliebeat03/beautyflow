import { describe, expect, it } from 'vitest';
import fs from 'fs';

const migration=fs.readFileSync('migrations/024-beautyflow-media-storage.sql','utf8');
const edge=fs.readFileSync('supabase/functions/beautyflow-media/index.ts','utf8');
const controller=fs.readFileSync('backend/src/controllers/mediaController.ts','utf8');
const app=fs.readFileSync('backend/src/app.ts','utf8');

describe('persistent media storage',()=>{
 it('provisions a public-read bucket with strict image types and a 3 MB cap',()=>{
  expect(migration).toContain("'beautyflow-media','beautyflow-media',true,3145728");
  expect(migration).toContain("ARRAY['image/jpeg','image/png','image/webp']");
 });
 it('requires a private server-to-server shared secret for storage mutations',()=>{
  expect(edge).toContain('x-beautyflow-storage-secret');
  expect(edge).toContain('SUPABASE_SECRET_KEYS');
  expect(edge).toContain('upsert:false');
  expect(edge).toContain('path.startsWith(owner+"/")');
 });
 it('validates image signatures and uses remote persistent storage instead of disk',()=>{
  expect(controller).toContain('matchesImageSignature(req.file.buffer');
  expect(controller).toContain('uploadImageToStorage(req.user.id,req.file)');
  expect(controller).not.toContain('diskStorage');
 });
 it('does not expose a local uploads directory as a public static mount',()=>{
  expect(app).not.toContain("app.use('/uploads'");
 });
});
