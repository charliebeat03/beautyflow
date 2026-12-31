import { describe, it, expect } from 'vitest';
import fs from 'fs';

const app = fs.readFileSync('frontend/src/App.tsx', 'utf8');
const styles = fs.readFileSync('frontend/src/styles.css', 'utf8');
const layouts = fs.readFileSync('frontend/src/layouts/AppLayouts.tsx', 'utf8');
const home = fs.readFileSync('frontend/src/pages/Home.tsx', 'utf8');
const profile = fs.readFileSync('frontend/src/pages/Profile/ProfileView.tsx', 'utf8');
const nav = fs.readFileSync('frontend/src/components/Nav.tsx', 'utf8');
const authMiddleware = fs.readFileSync('backend/src/middleware/auth.ts', 'utf8');
const clientAccount = fs.readFileSync('frontend/src/pages/Profile/ClientAccount.tsx', 'utf8');
const api = fs.readFileSync('frontend/src/api.ts', 'utf8');
const registerPage = fs.readFileSync('frontend/src/pages/Auth/Register.tsx', 'utf8');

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
    expect(app).toContain('<ClientAccount role={role}/>');
    expect(profile).toContain('precio_estimado');
    expect(profile).not.toContain('precio_referencia');
  });

  it('refreshes role state after login, registration and logout', () => {
    expect(api).toContain("new Event('beautyflow:session-changed')");
    expect(app).toContain("window.addEventListener('beautyflow:session-changed',loadSession)");
    expect(registerPage).toContain("window.location.hash = '#/'");
  });

  it('loads only the account fields required by the client account page', () => {
    expect(authMiddleware).toContain('u.email_verificado, u.created_at');
    expect(clientAccount).toContain('user.email_verificado');
    expect(clientAccount).toContain('user.created_at');
    expect(clientAccount).not.toContain('password_hash');
  });

  it('does not advertise reservation creation to testers without a base-role model', () => {
    expect(app).toContain("if (route.name === 'reservations') return role === 'CLIENTE' || role === 'PROFESIONAL'");
    const testerLayout = layouts.slice(layouts.indexOf("role==='TESTER'"), layouts.indexOf(": role==='PROFESIONAL'"));
    const testerHome = home.slice(home.indexOf("{role==='TESTER' ?"), home.indexOf(" : role ?"));
    const testerDesktop = nav.slice(nav.indexOf(']:isTester?['), nav.indexOf(' ]:['));
    expect(testerLayout).toContain("['notifications','Avisos','#/notifications']");
    expect(testerLayout).not.toContain("['reservations','Reservas','#/reservations']");
    expect(testerHome).toContain('href="#/notifications"');
    expect(testerHome).toContain('href="#/favorites"');
    expect(testerHome).not.toContain('href="#/reservations"');
    expect(testerDesktop).not.toContain("path:'reservations'");
    expect(nav).toContain("{path:'profile',label:'Mi cuenta',icon:'user'}");
  });

  it('uses restrained Liquid Glass, ambient gradients and reduced-motion fallbacks', () => {
    expect(styles).toContain('backdrop-filter:blur(20px) saturate(145%)');
    expect(styles).toContain('radial-gradient(ellipse at 8% 0%');
    expect(styles).toContain('@media(prefers-reduced-motion:reduce)');
  });

  it('does not grant testers administrator permissions', () => {
    expect(app).toContain("route.name === 'beta'") ;
    expect(app).toContain("role === 'TESTER' || role === 'SUPERADMIN'");
    expect(app).not.toContain("role === 'TESTER' || role === 'SUPERADMIN' || role === 'PROFESIONAL'");
  });
});
