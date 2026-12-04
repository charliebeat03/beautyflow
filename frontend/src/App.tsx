import React, { useEffect, useState } from 'react';
import './styles.css';
import { ThemeProvider } from './theme/ThemeContext';
import Nav from './components/Nav';
import Home from './pages/Home';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import ProfileView from './pages/Profile/ProfileView';
import ProfileEdit from './pages/Profile/ProfileEdit';
import ServiceDetail from './pages/Service/ServiceDetail';
import ServicesManager from './pages/Service/ServicesManager';
import CatalogManager from './pages/Catalog/CatalogManager';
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
import { ToastProvider } from './components/Toast';
import { getMe } from './api';\nimport { AuthLayout, PublicLayout, ClientLayout, ProfessionalLayout, AdminLayout, type AppRoute } from './layouts/AppLayouts';
import PWAInstallPrompt from './components/PWAInstallPrompt';

class AppErrorBoundary extends React.Component<{children:React.ReactNode},{error:string|null}> {
  state={error:null as string|null};
  static getDerivedStateFromError(error:unknown){return {error:error instanceof Error?error.message:String(error)};}
  componentDidCatch(error:Error,info:React.ErrorInfo){console.error('[BeautyFlow] Error al renderizar la aplicación:',error,info);}
  render(){
    if(this.state.error) return <main className="fatal-error"><section><span className="fatal-mark">!</span><h1>BeautyFlow no pudo iniciar</h1><p>Se produjo un error al mostrar esta pantalla.</p><pre>{this.state.error}</pre><button onClick={()=>window.location.reload()}>Volver a cargar</button></section></main>;
    return this.props.children;
  }
}

type Route = {name:string; id?:string; slug?:string};
function parseHash(): Route {
  const h=(window.location.hash||'#/').replace(/^#\/?/,'');
  const p=h.split('/');
  if(!p[0]) return {name:'home'};
  if(p[0]==='login') return {name:'login'};
  if(p[0]==='register') return {name:'register'};
  if(p[0]==='pro'&&p[1]) return {name:'profile',slug:decodeURIComponent(p[1])};
  if(p[0]==='profile'&&p[1]==='edit') return {name:'profile.edit'};
  if(p[0]==='profile') return {name:'profile',id:p[1]};
  if(p[0]==='service') return {name:'service',id:p[1]};
  return {name:p[0],id:p[1]};
}

function AppContent(){
  const [route,setRoute]=useState<Route>(parseHash);\n  const [role,setRole]=useState<string|null>(null);
  useEffect(()=>{const h=()=>setRoute(parseHash()); window.addEventListener('hashchange',h); return()=>window.removeEventListener('hashchange',h)},[]);
  useEffect(()=>{
    let alive=true;
    getMe().then((r:any)=>{
      if(!alive) return;
      const role=r?.data?.user?.rol_nombre;
      if(role==='PROFESIONAL' || role==='SUPERADMIN') import('./lib/socket').then(({initSocket})=>{
        const socket=initSocket(); socket.emit('join_professional',r.data.user.id);
      });
    }).catch(()=>{});
    return()=>{alive=false};
  },[]);

  const page = route.name==='home'?<Home/>:
    route.name==='login'?<Login/>:
    route.name==='register'?<Register/>:
    route.name==='profile'?<ProfileView slug={route.slug} id={route.id}/>:
    route.name==='profile.edit'?<ProfileEdit/>:
    route.name==='service'?<ServiceDetail id={route.id}/>:
    route.name==='services'?<ServicesManager/>:
    route.name==='catalog'?<CatalogManager/>:
    route.name==='calendar'?<CalendarView/>:
    route.name==='reservations'?<ReservationsList/>:
    route.name==='favorites'?<FavoritesList/>:
    route.name==='ratings'?<RatingsView/>:
    route.name==='notifications'?<NotificationCenter/>:
    route.name==='directory'?<DirectorySearch/>:
    route.name==='subscription'?<SubscriptionManager/>:
    route.name==='admin'&&route.id==='dashboard'?<AdminDashboard/>:
    route.name==='admin'?<AdminOperations section={route.id}/>:
    route.name==='beta'?<BetaFeatures/>:
    route.name==='audit'?<AuditLogs/>:<Home/>;

  const simple=['login','register'].includes(route.name);
  if(simple) return <AuthLayout>{page}</AuthLayout>;
  const publicRoute=['home','directory','profile','service'].includes(route.name);
  if(publicRoute) return <PublicLayout route={route} role={role}>{page}</PublicLayout>;
  if(role==='SUPERADMIN') return <AdminLayout route={route} role={role}>{page}</AdminLayout>;
  if(role==='PROFESIONAL') return <ProfessionalLayout route={route} role={role}>{page}</ProfessionalLayout>;
  return <ClientLayout route={route} role={role}>{page}</ClientLayout>;
}

export default function App(){return <AppErrorBoundary><ThemeProvider defaultMode="SYSTEM"><ToastProvider><AppContent/></ToastProvider></ThemeProvider></AppErrorBoundary>}
