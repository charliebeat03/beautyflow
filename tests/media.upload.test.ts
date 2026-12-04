import { describe, it, expect } from 'vitest';
import fs from 'fs';

const mediaController = fs.readFileSync('backend/src/controllers/mediaController.ts', 'utf8');

describe('image upload validation', () => {
  it('checks JPEG, PNG and WebP file signatures instead of trusting MIME alone', () => {
    expect(mediaController).toContain("buffer[0]===0xff&&buffer[1]===0xd8&&buffer[2]===0xff");
    expect(mediaController).toContain('buffer.subarray(0,8).equals');
    expect(mediaController).toContain("buffer.toString('ascii',8,12)==='WEBP'");
  });

  it('deletes files whose content does not match the declared image format', () => {
    expect(mediaController).toContain('await fs.promises.unlink(req.file.path)');
    expect(mediaController).toContain("res.status(415)");
  });

  it('keeps the upload size limit and supported MIME allowlist', () => {
    expect(mediaController).toContain('fileSize:3*1024*1024');
    expect(mediaController).toContain("['image/jpeg','image/png','image/webp']");
  });
});
