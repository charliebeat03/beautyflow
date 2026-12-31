import { describe, it, expect } from 'vitest';
import fs from 'fs';

const mediaController=fs.readFileSync('backend/src/controllers/mediaController.ts','utf8');
const api=fs.readFileSync('frontend/src/api.ts','utf8');

describe('image upload validation and durable storage',()=>{
 it('checks JPEG, PNG and WebP signatures instead of trusting MIME alone',()=>{
  expect(mediaController).toContain("buffer[0]===0xff&&buffer[1]===0xd8&&buffer[2]===0xff");
  expect(mediaController).toContain('buffer.subarray(0,8).equals');
  expect(mediaController).toContain("buffer.toString('ascii',0,4)==='RIFF'");
  expect(mediaController).toContain("buffer.toString('ascii',8,12)==='WEBP'");
 });
 it('uses memory upload with a strict size, file count and MIME allowlist',()=>{
  expect(mediaController).toContain('multer.memoryStorage()');
  expect(mediaController).toContain('limits:{fileSize:MAX_IMAGE_BYTES,files:1}');
  expect(mediaController).toContain("new Set(['image/jpeg','image/png','image/webp'])");
 });
 it('signs remote Storage requests with the server-only asymmetric key',()=>{
  expect(mediaController).toContain('SUPABASE_STORAGE_SIGNING_KEY');
  expect(mediaController).toContain("crypto.sign('sha256'");
  expect(mediaController).toContain("dsaEncoding:'ieee-p1363'");
  expect(mediaController).toContain('x-beautyflow-signature');
  expect(mediaController).not.toContain('multer.diskStorage');
 });
 it('resizes large images and converts them to WebP before upload when supported',()=>{
  expect(api).toContain('optimizeImageForUpload');
  expect(api).toContain('1600/longest');
  expect(api).toContain("canvas.toBlob(resolve,'image/webp',0.82)");
  expect(api).toContain('bitmap?.close()');
 });
 it('does not silently fall back to ephemeral local uploads',()=>{
  expect(mediaController).toContain('SUPABASE_STORAGE_FUNCTION_URL');
  expect(mediaController).toContain('No se pudo guardar la imagen en Storage.');
  expect(mediaController).not.toContain('fs.promises');
 });
});
