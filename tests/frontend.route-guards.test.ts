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
    expect(registerPage).toContain("setAccountType('PROFESIONAL')");
    expect(registerPage).toContain("'#/onboarding'");
    expect(registerPage).toContain('register(nombre, email, password, accountType)');
    expect(app).toContain("route.name==='professional-request'");
  });

  it('loads only the account fields required by the client account page', () => {
    expect(authMiddleware).toContain('u.email_verificado, u.created_at');
    expect(clientAccount).toContain('user.email_verificado');
    expect(clientAccount).toContain('user.created_at');
    expect(clientAccount).not.toContain('password_hash');
  });

  it('keeps base-role permissions when tester access is granted as an overlay', () => {
    expect(app).toContain("if (route.name === 'reservations') return role === 'CLIENTE' || role === 'PROFESIONAL'");
    expect(app).toContain("if (route.name === 'favorites') return role === 'CLIENTE'");
    expect(app).toContain("if (route.name === 'beta') return isTester || role === 'SUPERADMIN'");
    expect(app).toContain("setIsTester(Boolean(r?.data?.user?.es_tester))");
    expect(layouts).toContain("if (isTester && role !== 'SUPERADMIN' && role !== 'TESTER')");
    expect(layouts).toContain("links.splice(1, 0, { key: 'beta'");
    expect(layouts).toContain("label: 'Panel'");
    expect(layouts).toContain("label: 'Cuenta'");
    expect(layouts).toContain('className="route-nav-icon"');
    expect(home).not.toContain('className="mobile-bottom"');
    expect(layouts).not.toContain("label: 'Profesional'");
    expect(layouts).toContain("label: 'Servicios'");
    expect(layouts).toContain("label: 'Reservas'");
    expect(styles).toContain("grid-template-columns:repeat(4,minmax(0,1fr))");
    expect(layouts).toContain("key: 'admin.features'");
    expect(layouts).toContain('<MobileRouteNav route={route} role={role} isTester={isTester}/>');
    expect(nav).toContain("if(testerActive&&!isAdmin) links.push({path:'beta',label:'Programa beta',icon:'sparkles'})");
  });

  it('uses restrained Liquid Glass, ambient gradients and reduced-motion fallbacks', () => {
    expect(styles).toContain('backdrop-filter:blur(20px) saturate(145%)');
    expect(styles).toContain('radial-gradient(ellipse at 8% 0%');
    expect(styles).toContain('@media(prefers-reduced-motion:reduce)');
  });

  it('renders a four-item icon dock with a neutral theme switch', () => {
    const themeToggle = fs.readFileSync('frontend/src/components/ThemeToggle.tsx', 'utf8');
    expect(styles).toContain("grid-template-columns:repeat(4,minmax(0,1fr))");
    expect(themeToggle).toContain("icon: 'sun'");
    expect(themeToggle).not.toContain('☀️');
    expect(themeToggle).toContain("' is-active'");
  });

  it('uses the rebuilt hero, readable brand mark and mobile-only install guidance', () => {
    expect(home).toContain('PublicHero');
    expect(home).toContain('bf-public-hero');
    expect(home).toContain('bf-hero-composition');
    expect(home).not.toContain('bf-public-hero-photo');
    expect(home).toContain('bf-professional-empty');
    expect(home).toContain('Aún no hay perfiles publicados');
    expect(home).not.toContain('Tu espacio de belleza');
    expect(home).not.toContain('Descubre talento cerca de ti');
    expect(home).toContain("icon: 'hand'");
    expect(home).not.toContain("label: 'Lashistas'");
    expect(home).not.toContain("label: 'Pedicuristas'");
    expect(home).not.toContain('hero-eyebrow');
    expect(home).not.toContain('bf-public-eyebrow');
    expect(home).toContain('No pudimos cargar los perfiles');
    expect(home).toContain('bf-professional-error');
    const install = fs.readFileSync('frontend/src/components/PWAInstallPrompt.tsx', 'utf8');
    expect(install).toContain('!mobileDevice');
    expect(install).toContain('androidMobile');
    expect(install).toContain('compactViewport');
    expect(styles).toContain('border-radius:38px');
    expect(styles).toContain('-webkit-tap-highlight-color:transparent');
    expect(styles).toContain('bf-theme-transitioning');
    expect(styles).toContain('.bf-filter-sheet');
    expect(styles).toContain('.bf-register-role');
  });

  it('does not grant testers administrator permissions', () => {
    expect(app).toContain("route.name === 'beta'") ;
    expect(app).toContain("if (route.name === 'admin' || route.name === 'audit') return role === 'SUPERADMIN'");
    expect(app).toContain("if (route.name === 'beta') return isTester || role === 'SUPERADMIN'");
    expect(app).not.toContain("route.name === 'admin' && isTester");
  });
});
