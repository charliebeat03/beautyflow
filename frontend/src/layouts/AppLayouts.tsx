import React from 'react';
import Nav from '../components/Nav';
import Icon from '../components/Icon';
import PWAInstallPrompt from '../components/PWAInstallPrompt';

export type AppRoute = { name: string; id?: string; slug?: string };

type MobileLink = { key: string; label: string; href: string; icon: 'home'|'search'|'heart'|'user'|'calendar'|'clipboard'|'grid'|'users'|'wallet'|'sparkles' };
function MobileRouteNav({ route, role, isTester }: { route: AppRoute; role: string | null; isTester: boolean }) {
  let links: MobileLink[];
  if (role === 'SUPERADMIN') {
    links = [
      { key: 'admin.dashboard', label: 'Panel', href: '#/admin/dashboard', icon: 'grid' },
      { key: 'admin.users', label: 'Usuarios', href: '#/admin/users', icon: 'users' },
      { key: 'admin.payments', label: 'Pagos', href: '#/admin/payments', icon: 'wallet' },
      { key: 'admin.features', label: 'Funciones', href: '#/admin/features', icon: 'sparkles' }
    ];
  } else if (role === 'PROFESIONAL') {
    links = [
      { key: 'home', label: 'Inicio', href: '#/', icon: 'home' },
      { key: 'calendar', label: 'Agenda', href: '#/calendar', icon: 'calendar' },
      { key: 'reservations', label: 'Reservas', href: '#/reservations', icon: 'clipboard' },
      { key: 'profile', label: 'Perfil', href: '#/profile', icon: 'user' }
    ];
  } else if (role === 'TESTER') {
    links = [
      { key: 'home', label: 'Inicio', href: '#/', icon: 'home' },
      { key: 'beta', label: 'Beta', href: '#/beta', icon: 'sparkles' },
      { key: 'directory', label: 'Explorar', href: '#/directory', icon: 'search' },
      { key: 'profile', label: 'Perfil', href: '#/profile', icon: 'user' }
    ];
  } else if (!role) {
    links = [
      { key: 'home', label: 'Inicio', href: '#/', icon: 'home' },
      { key: 'directory', label: 'Explorar', href: '#/directory', icon: 'search' },
      { key: 'login', label: 'Entrar', href: '#/login', icon: 'user' },
      { key: 'register', label: 'Soy profesional', href: '#/register', icon: 'sparkles' }
    ];
  } else {
    links = [
      { key: 'home', label: 'Inicio', href: '#/', icon: 'home' },
      { key: 'directory', label: 'Buscar', href: '#/directory', icon: 'search' },
      { key: 'favorites', label: 'Favoritos', href: '#/favorites', icon: 'heart' },
      { key: 'profile', label: 'Perfil', href: '#/profile', icon: 'user' }
    ];
  }
  if (isTester && role !== 'SUPERADMIN' && role !== 'TESTER') {
    links.splice(1, 0, { key: 'beta', label: 'Beta', href: '#/beta', icon: 'sparkles' });
    if (links.length > 4) links.splice(3, 1);
  }
  const isActive = (key: string) => {
    if (key.startsWith('admin.')) return route.name === 'admin' && route.id === key.split('.')[1];
    if (key === 'profile') return route.name === 'profile' || route.name === 'profile.edit';
    return route.name === key;
  };
  return (
    <nav className="route-bottom-nav" aria-label="Navegación principal">
      {links.map(link => (
        <a key={link.key} href={link.href} className={isActive(link.key) ? 'active' : undefined} aria-current={isActive(link.key) ? 'page' : undefined}>
          <span className="route-nav-icon"><Icon name={link.icon} size={21} strokeWidth={1.9}/></span>
          <span className="route-nav-label">{link.label}</span>
        </a>
      ))}
    </nav>
  );
}

function WorkspaceFrame({ children, route, role, variant, isTester = false }: { children: React.ReactNode; route: AppRoute; role: string | null; variant: string; isTester?: boolean }) {
  const isHome = route.name === 'home' && role !== 'SUPERADMIN';
  return (
    <div className={`app-shell bf-layout-${variant} bf-route-${route.name}`}>
      {!isHome && <header className="responsive-topbar"><Nav mobile/></header>}
      <div className="desktop-layout">
        <aside className="sidebar"><Nav desktop/></aside>
        <main className="main-panel" id="main-content">{children}</main>
      </div>
      <MobileRouteNav route={route} role={role} isTester={isTester}/>
      <PWAInstallPrompt/>
    </div>
  );
}
export function AuthLayout({ children }: { children: React.ReactNode }) {
  return <div className="app-shell bf-layout-auth"><div className="auth-layout"><main className="main-panel" id="main-content">{children}</main></div><PWAInstallPrompt/></div>;
}
export function PublicLayout({ children, route, role, isTester = false }: { children: React.ReactNode; route: AppRoute; role: string | null; isTester?: boolean }) {
  return <WorkspaceFrame variant="public" route={route} role={role} isTester={isTester}>{children}</WorkspaceFrame>;
}
export function ClientLayout({ children, route, role, isTester = false }: { children: React.ReactNode; route: AppRoute; role: string | null; isTester?: boolean }) {
  return <WorkspaceFrame variant="client" route={route} role={role} isTester={isTester}>{children}</WorkspaceFrame>;
}
export function ProfessionalLayout({ children, route, role, isTester = false }: { children: React.ReactNode; route: AppRoute; role: string | null; isTester?: boolean }) {
  return <WorkspaceFrame variant="professional" route={route} role={role} isTester={isTester}>{children}</WorkspaceFrame>;
}
export function AdminLayout({ children, route, role, isTester = false }: { children: React.ReactNode; route: AppRoute; role: string; isTester?: boolean }) {
  return <WorkspaceFrame variant="admin" route={route} role={role} isTester={isTester}>{children}</WorkspaceFrame>;
}
