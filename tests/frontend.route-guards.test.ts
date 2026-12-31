import { describe, it, expect } from 'vitest';
import fs from 'fs';

const app = fs.readFileSync('frontend/src/App.tsx', 'utf8');

describe('frontend route access policy', () => {
  it('waits for session resolution before rendering protected routes', () => {
    expect(app).toContain('const [sessionLoading,setSessionLoading]=useState(true)');
    expect(app).toContain('if(protectedRoute && sessionLoading)');
  });

  it('uses the canonical CLIENTE role and keeps professional/admin routes separated', () => {
    expect(app).toContain("role === 'CLIENTE'");
    expect(app).toContain("role === 'PROFESIONAL'");
    expect(app).toContain("route.name === 'admin' || route.name === 'audit'");
    expect(app).toContain("role === 'SUPERADMIN'");
  });

  it('does not grant testers administrator permissions', () => {
    expect(app).toContain("route.name === 'beta'") ;
    expect(app).toContain("role === 'TESTER' || role === 'SUPERADMIN'");
    expect(app).not.toContain("role === 'TESTER' || role === 'SUPERADMIN' || role === 'PROFESIONAL'");
  });
});
