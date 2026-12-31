import { describe, it, expect } from 'vitest';
import fs from 'fs';

const app = fs.readFileSync('frontend/src/App.tsx', 'utf8');
const styles = fs.readFileSync('frontend/src/styles.css', 'utf8');
const layouts = fs.readFileSync('frontend/src/layouts/AppLayouts.tsx', 'utf8');
const home = fs.readFileSync('frontend/src/pages/Home.tsx', 'utf8');
const profile = fs.readFileSync('frontend/src/pages/Profile/ProfileView.tsx', 'utf8');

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

  it('separates a client account from public professional profiles', () => {
    expect(app).toContain("route.name === 'profile' && !route.id && !route.slug");
    expect(app).toContain('<ClientAccount/>');
    expect(profile).toContain('precio_estimado');
    expect(profile).not.toContain('precio_referencia');
  });

  it('does not advertise reservation creation to testers without a base-role model', () => {
    expect(app).toContain("if (route.name === 'reservations') return role === 'CLIENTE' || role === 'PROFESIONAL'");
    const testerLayout = layouts.slice(layouts.indexOf("role==='TESTER'"), layouts.indexOf(": role==='PROFESIONAL'"));
    const testerHome = home.slice(home.indexOf("{role==='TESTER' ?"), home.indexOf(" : role ?"));
    expect(testerLayout).toContain("['notifications','Avisos','#/notifications']");
    expect(testerLayout).not.toContain("['reservations','Reservas','#/reservations']");
    expect(testerHome).toContain('href="#/notifications"');
    expect(testerHome).toContain('href="#/favorites"');
    expect(testerHome).not.toContain('href="#/reservations"');
  });

  it('uses restrained Liquid Glass, ambient gradients and reduced-motion fallbacks', () => {\n    expect(styles).toContain('backdrop-filter:blur(20px) saturate(145%)');\n    expect(styles).toContain('radial-gradient(ellipse at 8% 0%');\n    expect(styles).toContain('@media(prefers-reduced-motion:reduce)');\n  });\n\n  it('does not grant testers administrator permissions', () => {
    expect(app).toContain("route.name === 'beta'") ;
    expect(app).toContain("role === 'TESTER' || role === 'SUPERADMIN'");
    expect(app).not.toContain("role === 'TESTER' || role === 'SUPERADMIN' || role === 'PROFESIONAL'");
  });
});
