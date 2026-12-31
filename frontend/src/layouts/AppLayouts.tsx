import React from 'react';
import Nav from '../components/Nav';
import PWAInstallPrompt from '../components/PWAInstallPrompt';

export type AppRoute = { name: string; id?: string; slug?: string };

function MobileRouteNav({route,role,isTester}:{route:AppRoute;role:string|null;isTester:boolean}){
  const links: string[][] = role==='SUPERADMIN'
    ? [['admin.dashboard','Panel','#/admin/dashboard'],['admin.users','Usuarios','#/admin/users'],['admin.payments','Pagos','#/admin/payments'],['admin.features','Beta','#/admin/features'],['admin.testers','Testers','#/admin/testers'],['audit','Auditoría','#/audit']]
    : role==='TESTER'
      ? [['home','Inicio','#/'],['beta','Beta','#/beta'],['directory','Explorar','#/directory'],['notifications','Avisos','#/notifications'],['favorites','Favoritos','#/favorites']]
      : role==='PROFESIONAL'
        ? [['home','Inicio','#/'],['calendar','Agenda','#/calendar'],['reservations','Reservas','#/reservations'],['services','Servicios','#/services'],['catalog','Catálogo','#/catalog']]
        : [['home','Inicio','#/'],['directory','Explorar','#/directory'],['favorites','Favoritos','#/favorites'],['reservations','Reservas','#/reservations'],['profile','Perfil','#/profile']];
  if(isTester && role!=='SUPERADMIN') links.splice(1,0,['beta','Beta','#/beta']);
  return <nav className="route-bottom-nav" aria-label="Navegación principal">
    {links.map(([key,label,url])=>{
      const active=key==='admin.dashboard'?route.name==='admin'&&route.id==='dashboard':key.startsWith('admin.')?route.name==='admin'&&route.id===key.split('.')[1]:route.name===key;
      return <a key={key} href={url} className={active?'active':''}><span className="route-nav-dot"/><span>{label}</span></a>;
    })}
  </nav>;
}

function WorkspaceFrame({children,route,role,variant,isTester=false}:{children:React.ReactNode;route:AppRoute;role:string|null;variant:string;isTester?:boolean}){
  const isHome=route.name==='home' && role!=='SUPERADMIN';
  return <div className={'app-shell bf-layout-'+variant+' bf-route-'+route.name}>
    {!isHome&&<header className="responsive-topbar"><Nav mobile/></header>}
    <div className="desktop-layout">
      <aside className="sidebar"><Nav desktop/></aside>
      <main className="main-panel" id="main-content">{children}</main>
    </div>
    {!isHome&&<MobileRouteNav route={route} role={role} isTester={isTester}/>}
    <PWAInstallPrompt/>
  </div>;
}

export function AuthLayout({children}:{children:React.ReactNode}){
  return <div className="app-shell bf-layout-auth"><div className="auth-layout"><main className="main-panel" id="main-content">{children}</main></div><PWAInstallPrompt/></div>;
}
export function PublicLayout({children,route,role,isTester=false}:{children:React.ReactNode;route:AppRoute;role:string|null;isTester?:boolean}){
  return <WorkspaceFrame variant="public" route={route} role={role} isTester={isTester}>{children}</WorkspaceFrame>;
}
export function ClientLayout({children,route,role,isTester=false}:{children:React.ReactNode;route:AppRoute;role:string|null;isTester?:boolean}){
  return <WorkspaceFrame variant="client" route={route} role={role} isTester={isTester}>{children}</WorkspaceFrame>;
}
export function ProfessionalLayout({children,route,role,isTester=false}:{children:React.ReactNode;route:AppRoute;role:string|null;isTester?:boolean}){
  return <WorkspaceFrame variant="professional" route={route} role={role} isTester={isTester}>{children}</WorkspaceFrame>;
}
export function AdminLayout({children,route,role,isTester=false}:{children:React.ReactNode;route:AppRoute;role:string|null;isTester?:boolean}){
  return <WorkspaceFrame variant="admin" route={route} role={role} isTester={isTester}>{children}</WorkspaceFrame>;
}
