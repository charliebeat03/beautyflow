import {describe,it,expect} from 'vitest';import fs from 'fs';
const read=(p:string)=>fs.readFileSync(p,'utf8');
describe('security invariants',()=>{it('does not keep plaintext refresh token column in final migration',()=>expect(read('migrations/009-security-and-schema-hardening.sql')).toContain('DROP COLUMN IF EXISTS token'));it('uses bcryptjs to avoid native build requirements',()=>expect(read('backend/src/lib/password.ts')).toContain("bcryptjs"));it('does not expose notification creation route',()=>expect(read('backend/src/routes/notifications.ts')).not.toContain("router.post('/'"));});
