import React, { useEffect, useState } from 'react';
import './styles.css';
import './accessibility.css';
import { ThemeProvider } from './theme/ThemeContext';
import Home from './pages/Home';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import ForgotPassword from './pages/Auth/ForgotPassword';
import ResetPassword from './pages/Auth/ResetPassword';
import VerifyEmail from './pages/Auth/VerifyEmail';
import ProfileView from './pages/Profile/ProfileView';
import ClientAccount from './pages/Profile/ClientAccount';
import ProfileEdit from './pages/Profile/ProfileEdit';
import ServiceDetail from './pages/Service/ServiceDetail';
import ServicesManager from './pages/Service/ServicesManager';
import CatalogManager from './pages/Catalog/CatalogManager';
import ProfessionalClients from './pages/Clients/ProfessionalClients';
import CalendarView from './pages/Calendar/CalendarView';
import ReservationsList from './pages/Reservations/ReservationsList';
import BetaFeatures from './pages/Testers/BetaFeatures';
import AuditLogs from './pages/Admin/AuditLogs';
import FavoritesList from './pages/Favorites/FavoritesList';
import RatingsView from './pages/Ratings/RatingsView';
import NotificationCenter from './pages/Notifications/NotificationCenter';
import DirectorySearch from './pages/Directory/Search';
import SubscriptionManager from './pages/Subscription/PlanSelector';
import AdminDashboard from './pages/Admin/Dashboard';
import AdminOperations from './pages/Admin/AdminOperations';
import TestersManagement from './pages/Admin/TestersManagement';
import NotFound from './pages/NotFound';
import ProfessionalRequests from './pages/Admin/ProfessionalRequests';
import { ToastProvider, useToast } from './components/Toast';
import { getMe } from './api';
import { initSocket, disconnectSocket } from './lib/socket';
import { AuthLayout, PublicLayout, ClientLayout, ProfessionalLayout, AdminLayout, type AppRoute } from './layouts/AppLayouts';

class AppErrorBoundary extends React.Component<{children:React.ReactNode},{error:string|null}> {
  state={error:null as string|null};
  static getDerivedStateFromError(error:unknown){return {error:error instanceof Error?error.message:String(error)};}
  componentDidCatch(error:Error,info:React.ErrorInfo){console.error('[BeautyFlow] Error al renderizar la aplicación:',error,info);}
  render(){
    if(this.state.error) return <main className="fatal-error"><section><span className="fatal-mark">!</span><h1>No pudimos abrir BeautyFlow</h1><p>La pantalla encontró un problema. Puedes volver al inicio o intentarlo otra vez.</p><button onClick={()=>this.setState({error:null})}>Reintentar</button><a href="#/">Ir al inicio</a></section></main>;
    return this.props.children;
  }
}

type Route = AppRoute;
function parseHash(): Route {
  const h=(window.location.hash||'#/').replace(/^#\/?/,'');
  const p=h.split('/');
  if(!p[0]) return {name:'home'};
  if(p[0]==='login') return {name:'login'};
  if(p[0]==='register') return {name:'register'};
  if(p[0]==='forgot-password') return {name:'forgot-password'};
  if(p[0].startsWith('reset-password')) return {name:'reset-password'};
  if(p[0].startsWith('verify-email')) return {name:'verify-email'};
  if(p[0]==='pro'&&p[1]) return {name:'profile',slug:decodeURIComponent(p[1])};
  if(p[0]==='profile'&&p[1]==='edit') return {name:'profile.edit'};
  if(p[0]==='professional-request') return {name:'professional-request'};
  if(p[0]==='onboarding') return {name:'onboarding'};
  if(p[0]==='profile') return {name:'profile',id:p[1]};
  if(p[0]==='service') return {name:'service',id:p[1]};
  const known = new Set(['profile','service','services','catalog','clients','calendar','reservations','favorites','ratings','notifications','directory','subscription','admin','beta','audit','professional-request','onboarding']);
  return known.has(p[0]) ? {name:p[0],id:p[1]} : {name:'not-found'};
}

const PUBLIC_ROUTES = new Set(['home','login','register','forgot-password','reset-password','verify-email','directory','service','not-found']);
function isPublicRoute(route: Route): boolean {
  return PUBLIC_ROUTES.has(route.name) || (route.name === 'profile' && Boolean(route.id || route.slug));
}
function canAccessRoute(route: Route, role: string | null, isTester = false): boolean {
  if (isPublicRoute(route)) return true;
  if (route.name === 'profile' && !route.id && !route.slug) return ['CLIENTE','TESTER','PROFESIONAL'].includes(role || '');
  if (route.name === 'professional-request') return role === 'CLIENTE';
  if (route.name === 'onboarding') return role === 'PROFESIONAL';
  if (!role) return false;
  if (route.name === 'admin' || route.name === 'audit') return role === 'SUPERADMIN';
  if (route.name === 'beta') return isTester || role === 'SUPERADMIN';
  if (route.name === 'calendar' || route.name === 'services' || route.name === 'catalog' || route.name === 'clients' || route.name === 'ratings' || route.name === 'subscription' || route.name === 'profile.edit') {
    return role === 'PROFESIONAL';
  }
  if (route.name === 'favorites') return role === 'CLIENTE';
  if (route.name === 'reservations') return role === 'CLIENTE' || role === 'PROFESIONAL';
  if (route.name === 'notifications') return role === 'CLIENTE' || role === 'PROFESIONAL' || isTester;
  return false;
}

class RouteErrorBoundary extends React.Component<{children:React.ReactNode},{failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  render(){if(this.state.failed)return <main className="bf-page bf-error-state"><section><h1>No pudimos mostrar esta pantalla</h1><p>Tu información sigue protegida. Puedes volver a intentarlo o regresar al inicio.</p><button onClick={()=>this.setState({failed:false})}>Reintentar</button><a className="bf-button bf-button-secondary" href="#/">Ir al inicio</a></section></main>;return this.props.children;}
}

function AppContent(){
  const {show}=useToast();
  const [route,setRoute]=useState<Route>(parseHash);
  const [role,setRole]=useState<string|null>(null);
  const [isTester,setIsTester]=useState(false);
  const [profileId,setProfileId]=useState<string|null>(null);
  const [sessionLoading,setSessionLoading]=useState(true);

  useEffect(()=>{const h=()=>setRoute(parseHash()); window.addEventListener('hashchange',h); return()=>window.removeEventListener('hashchange',h)},[]);

  useEffect(()=>{
    let alive=true;
    let generation=0;
    const loadSession=()=>{
      const current=++generation;
      setSessionLoading(true);
      getMe().then((r:any)=>{
        if(!alive || current!==generation) return;
        const nextRole=r?.data?.user?.rol_nombre||null;
        setRole(nextRole);
        setProfileId(r?.data?.user?.perfil_id||null);
        setIsTester(Boolean(r?.data?.user?.es_tester));
        if(nextRole){
          const socket=initSocket();
          if(nextRole==='PROFESIONAL') socket.emit('join_professional',r.data.user.id);
        }else disconnectSocket();
      }).catch(()=>{
        if(alive && current===generation){setRole(null);setProfileId(null);setIsTester(false);}
      }).finally(()=>{
        if(alive && current===generation) setSessionLoading(false);
      });
    };
    loadSession();
    window.addEventListener('beautyflow:session-changed',loadSession);
    return()=>{
      alive=false;
      generation++;
      window.removeEventListener('beautyflow:session-changed',loadSession);
    };
  },[]);

  useEffect(()=>{
    if(sessionLoading || role!=='PROFESIONAL' || profileId || route.name==='onboarding') return;
    window.location.hash='#/onboarding';
  },[sessionLoading,role,profileId,route.name]);

  const protectedRoute = !isPublicRoute(route);
  const allowed = canAccessRoute(route, role, isTester);

  useEffect(()=>{
    if(sessionLoading || !protectedRoute || allowed) return;
    if(role){
      show('Esta sección no está disponible para tu tipo de cuenta. Te llevamos a tu espacio.','error');
      window.location.hash = role === 'SUPERADMIN' ? '#/admin/dashboard' : '#/';
      return;
    }
    try{window.sessionStorage.setItem('beautyflow:return-to',window.location.hash||'#/');}catch{}
    window.location.hash = '#/login';
  },[sessionLoading,protectedRoute,allowed,role,route.name,show]);

  if(protectedRoute && sessionLoading) {
    return <PublicLayout route={route} role={role} isTester={isTester}><main className="bf-page bf-session-check" role="status" aria-live="polite"><span className="bf-eyebrow">BEAUTYFLOW</span><h1>Comprobando tu sesión</h1><p>Estamos preparando tu espacio seguro.</p><div className="bf-loading-line" aria-hidden="true"/></main></PublicLayout>;
  }
  if(protectedRoute && !allowed) return <PublicLayout route={route} role={role} isTester={isTester}><main className="bf-page bf-session-check" role="status"><h1>Redirigiendo a tu espacio…</h1></main></PublicLayout>;

  const page = <RouteErrorBoundary key={route.name+':'+(route.id||route.slug||'')}>{route.name==='home'?(role==='SUPERADMIN'?<AdminDashboard/>:<Home/>):
    route.name==='login'?<Login/>:
    route.name==='not-found'?<NotFound/>:
    route.name==='register'?<Register/>:
    route.name==='forgot-password'?<ForgotPassword/>:
    route.name==='reset-password'?<ResetPassword/>:
    route.name==='verify-email'?<VerifyEmail/>:
    route.name==='profile'?(route.id||route.slug||role==='PROFESIONAL'?<ProfileView slug={route.slug} id={route.id}/>:<ClientAccount role={role}/>):
    route.name==='profile.edit'||route.name==='onboarding'||route.name==='professional-request'?<ProfileEdit/>:
    route.name==='service'?<ServiceDetail id={route.id}/>:
    route.name==='services'?<ServicesManager/>:
    route.name==='catalog'?<CatalogManager/>:
    route.name==='clients'?<ProfessionalClients/>:
    route.name==='calendar'?<CalendarView/>:
    route.name==='reservations'?<ReservationsList/>:
    route.name==='favorites'?<FavoritesList/>:
    route.name==='ratings'?<RatingsView/>:
    route.name==='notifications'?<NotificationCenter/>:
    route.name==='directory'?<DirectorySearch/>:
    route.name==='subscription'?<SubscriptionManager/>:
    route.name==='admin'&&route.id==='dashboard'?<AdminDashboard/>:
    route.name==='admin'&&route.id==='requests'?<ProfessionalRequests/>:
    route.name==='admin'&&route.id==='testers'?<TestersManagement/>:
    route.name==='admin'?<AdminOperations section={route.id}/>:
    route.name==='beta'?<BetaFeatures/>:
    route.name==='audit'?<AuditLogs/>:<Home/>}</RouteErrorBoundary>;

  const simple=['login','register','forgot-password','reset-password','verify-email'].includes(route.name);
  if(simple) return <PublicLayout route={route} role={role} isTester={isTester}>{page}</PublicLayout>;
  const publicRoute=isPublicRoute(route) && route.name!=='home';
  if(route.name==='home' && role==='PROFESIONAL') return <ProfessionalLayout route={route} role={role} isTester={isTester}>{page}</ProfessionalLayout>;
  if(route.name==='home' && role==='SUPERADMIN') return <AdminLayout route={route} role={role} isTester={isTester}>{page}</AdminLayout>;
  if(route.name==='home' && (role==='CLIENTE'||role==='TESTER')) return <ClientLayout route={route} role={role} isTester={isTester}>{page}</ClientLayout>;
  if(publicRoute || route.name==='home') return <PublicLayout route={route} role={role} isTester={isTester}>{page}</PublicLayout>;
  if(role==='SUPERADMIN') return <AdminLayout route={route} role={role} isTester={isTester}>{page}</AdminLayout>;
  if(role==='PROFESIONAL') return <ProfessionalLayout route={route} role={role} isTester={isTester}>{page}</ProfessionalLayout>;
  return <ClientLayout route={route} role={role} isTester={isTester}>{page}</ClientLayout>;
}

export default function App(){return <AppErrorBoundary><ThemeProvider defaultMode="SYSTEM"><ToastProvider><AppContent/></ToastProvider></ThemeProvider></AppErrorBoundary>}
