import React,{useEffect,useState} from 'react';
import Icon from './Icon';
import ThemeToggle from './ThemeToggle';
import {getMe,logout,getUnreadCount} from '../api';
import {initSocket,disconnectSocket} from '../lib/socket';
const logo='/brand/beautyflow-wordmark.svg';
type LinkItem={path:string;label:string;icon:string};
export default function Nav({desktop=false,mobile=false}:{desktop?:boolean;mobile?:boolean}){
 const [role,setRole]=useState<string|null>(null);const [isTester,setIsTester]=useState(false);
 const [hash,setHash]=useState(window.location.hash||'#/');const [name,setName]=useState('');const [unread,setUnread]=useState(0);
 useEffect(()=>{const onHash=()=>setHash(window.location.hash||'#/');window.addEventListener('hashchange',onHash);return()=>window.removeEventListener('hashchange',onHash)},[]);
 useEffect(()=>{let alive=true;const loadUser=()=>getMe().then((r:any)=>{if(!alive)return;setRole(r?.data?.user?.rol_nombre||null);setIsTester(Boolean(r?.data?.user?.es_tester));setName(r?.data?.user?.nombre||'')}).catch(()=>{if(alive){setRole(null);setIsTester(false);setName('')}});loadUser();window.addEventListener('beautyflow:session-changed',loadUser);return()=>{alive=false;window.removeEventListener('beautyflow:session-changed',loadUser)}},[]);
 useEffect(()=>{let alive=true;const load=()=>getUnreadCount().then((r:any)=>{if(alive)setUnread(Number(r?.count||0))}).catch(()=>{});load();const timer=window.setInterval(load,30000);const onVisible=()=>{if(document.visibilityState==='visible')load()};const socket=role?initSocket():null;const onNotification=()=>load();const onConnect=()=>load();socket?.on('notification:new',onNotification);socket?.on('connect',onConnect);document.addEventListener('visibilitychange',onVisible);return()=>{alive=false;window.clearInterval(timer);document.removeEventListener('visibilitychange',onVisible);socket?.off('notification:new',onNotification);socket?.off('connect',onConnect)}},[role]);
 const isPro=role==='PROFESIONAL';
 const isAdmin=role==='SUPERADMIN';
 const testerActive=isTester;
 if(mobile)return <div className="bf-mobile-brand"><a className="brand" href="#/" aria-label="BeautyFlow"><img className="brand-logo" src={logo} alt="BeautyFlow"/></a><div className="bf-mobile-actions">{role&&role!=="SUPERADMIN"&&<a className="bf-mobile-notification-link" href="#/notifications" aria-label="Notificaciones"><Icon name="bell" size={18}/>{unread>0&&<span>{unread>99?"99+":unread}</span>}</a>}{name&&<span>{name}</span>}</div></div>;
 if(!desktop)return null;
 const links:LinkItem[]=isAdmin?[]:isPro?[
  {path:'',label:'Resumen',icon:'grid'},{path:'calendar',label:'Calendario',icon:'calendar'},{path:'reservations',label:'Reservas',icon:'clipboard'},{path:'clients',label:'Clientes',icon:'users'},{path:'services',label:'Servicios',icon:'briefcase'},{path:'catalog',label:'Mi catálogo',icon:'image'},{path:'ratings',label:'Valoraciones',icon:'star'},{path:'subscription',label:'Suscripción',icon:'wallet'},{path:'profile/edit',label:'Mi perfil',icon:'settings'},{path:'notifications',label:'Avisos',icon:'bell'}
 ]:role==='TESTER'?[
  {path:'',label:'Inicio',icon:'home'},{path:'directory',label:'Profesionales',icon:'users'},{path:'favorites',label:'Favoritos',icon:'heart'},{path:'notifications',label:'Avisos',icon:'bell'},{path:'profile',label:'Mi cuenta',icon:'user'}
 ]:[
  {path:'',label:'Inicio',icon:'home'},{path:'directory',label:'Profesionales',icon:'users'},{path:'favorites',label:'Favoritos',icon:'heart'},{path:'reservations',label:'Mis reservas',icon:'calendar'},{path:'notifications',label:'Avisos',icon:'bell'},{path:'profile',label:'Mi cuenta',icon:'user'}
 ];
 if(testerActive&&!isAdmin) links.push({path:'beta',label:'Programa beta',icon:'shield'});
 if(isAdmin) links.push({path:'admin/dashboard',label:'Centro de control',icon:'shield'},{path:'admin/users',label:'Usuarios',icon:'users'},{path:'admin/professionals',label:'Profesionales',icon:'users'},{path:'admin/requests',label:'Solicitudes profesionales',icon:'clipboard'},{path:'admin/subscriptions',label:'Suscripciones',icon:'wallet'},{path:'admin/plans',label:'Planes y precios',icon:'credit-card'},{path:'admin/payments',label:'Pagos',icon:'wallet'},{path:'admin/benefits',label:'Beneficios especiales',icon:'star'},{path:'admin/features',label:'Funciones beta',icon:'settings'},{path:'admin/testers',label:'Programa tester',icon:'users'},{path:'audit',label:'Auditoría',icon:'clipboard'});
 return <><a className="brand" href="#/" aria-label="BeautyFlow"><img className="brand-logo" src={logo} alt="BeautyFlow"/></a><div className="bf-sidebar-caption">{isAdmin?'ADMINISTRACIÓN':isPro?'MI ESTUDIO':role?'MI ESPACIO':'DESCUBRE BEAUTYFLOW'}</div><nav className="sidebar-nav" aria-label="Navegación principal">{links.map(item=>{const target='#/'+item.path;const active=hash===target||(item.path===''&&hash==='#/');return <a className={`nav-link ${active?'active':''}`} href={target} key={item.path||'home'}><Icon name={item.icon as any} size={17}/><span>{item.label}</span>{item.path==='notifications'&&unread>0&&<span className='bf-nav-unread'>{unread>99?'99+':unread}</span>}</a>})}</nav><div className="sidebar-bottom">{!role&&<div className="bf-visitor-actions"><a href="#/login">Iniciar sesión</a><a href="#/register">Crear cuenta</a></div>}<ThemeToggle size="sm" showLabel/><div className="bf-sidebar-account">{name&&<span>{name}</span>}<button className="nav-link" style={{width:'100%',background:'transparent',border:0}} onClick={async()=>{await logout().catch(()=>{});disconnectSocket();window.dispatchEvent(new Event('beautyflow:session-changed'));try{sessionStorage.removeItem('beautyflow:return-to')}catch{};window.location.hash='#/'}}><Icon name="log-out" size={16}/><span>Cerrar sesión</span></button></div></div></>;
}
