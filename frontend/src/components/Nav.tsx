import React,{useEffect,useState} from 'react';
import Icon from './Icon';
import ThemeToggle from './ThemeToggle';
import {getMe,logout} from '../api';
const logo='/brand/beautyflow-wordmark.svg';
type LinkItem={path:string;label:string;icon:string};
export default function Nav({desktop=false,mobile=false}:{desktop?:boolean;mobile?:boolean}){
 const [role,setRole]=useState<string|null>(null);
 const [hash,setHash]=useState(window.location.hash||'#/');const [name,setName]=useState('');
 useEffect(()=>{const onHash=()=>setHash(window.location.hash||'#/');window.addEventListener('hashchange',onHash);return()=>window.removeEventListener('hashchange',onHash)},[]);
 useEffect(()=>{getMe().then((r:any)=>{setRole(r?.data?.user?.rol_nombre||null);setName(r?.data?.user?.nombre||'')}).catch(()=>setRole(null))},[]);
 const isPro=role==='PROFESIONAL'||role==='SUPERADMIN';
 const isAdmin=role==='SUPERADMIN';
 const isTester=role==='TESTER'||isAdmin;
 if(mobile)return <div className="bf-mobile-brand"><a className="brand" href="#/" aria-label="BeautyFlow"><img className="brand-logo" src={logo} alt="BeautyFlow"/></a><div className="bf-mobile-actions">{!role&&<a className="bf-login-link" href="#/login">Entrar</a>}{name&&<span>{name}</span>}<ThemeToggle size="sm" showLabel={false}/></div></div>;
 if(!desktop)return null;
 const links:LinkItem[]=isPro?[
  {path:'',label:'Resumen',icon:'grid'},{path:'calendar',label:'Calendario',icon:'calendar'},{path:'reservations',label:'Reservas',icon:'clipboard'},{path:'services',label:'Servicios',icon:'briefcase'},{path:'catalog',label:'Mi catálogo',icon:'image'},{path:'ratings',label:'Valoraciones',icon:'star'},{path:'subscription',label:'Suscripción',icon:'wallet'},{path:'profile/edit',label:'Mi perfil',icon:'settings'}
 ]:[
  {path:'',label:'Inicio',icon:'home'},{path:'directory',label:'Profesionales',icon:'users'},{path:'favorites',label:'Favoritos',icon:'heart'},{path:'reservations',label:'Mis reservas',icon:'calendar'},{path:'notifications',label:'Avisos',icon:'bell'}
 ];
 if(isAdmin) links.push({path:'admin/dashboard',label:'Centro de control',icon:'shield'},{path:'admin/users',label:'Usuarios',icon:'users'},{path:'admin/professionals',label:'Profesionales',icon:'users'},{path:'admin/subscriptions',label:'Suscripciones',icon:'wallet'},{path:'admin/payments',label:'Pagos',icon:'wallet'},{path:'admin/benefits',label:'Beneficios especiales',icon:'star'},{path:'admin/features',label:'Funciones beta',icon:'sparkles'},{path:'audit',label:'Auditoría',icon:'clipboard'});
 return <><a className="brand" href="#/" aria-label="BeautyFlow"><img className="brand-logo" src={logo} alt="BeautyFlow"/></a><div className="bf-sidebar-caption">{isAdmin?'ADMINISTRACIÓN':isPro?'MI ESTUDIO':role?'MI ESPACIO':'DESCUBRE BEAUTYFLOW'}</div><nav className="sidebar-nav" aria-label="Navegación principal">{links.map(item=>{const target='#/'+item.path;const active=hash===target||(item.path===''&&hash==='#/');return <a className={`nav-link ${active?'active':''}`} href={target} key={item.path||'home'}><Icon name={item.icon as any} size={17}/><span>{item.label}</span></a>})}{isTester&&<a className={`nav-link ${hash==='#/beta'?'active':''}`} href="#/beta"><Icon name="sparkles" size={17}/><span>Funciones beta</span></a>}</nav><div className="sidebar-bottom">{!role&&<div className="bf-visitor-actions"><a href="#/login">Iniciar sesión</a><a href="#/register">Crear cuenta</a></div>}<ThemeToggle size="sm" showLabel/><div className="bf-sidebar-account">{name&&<span>{name}</span>}<button className="nav-link" style={{width:'100%',background:'transparent',border:0}} onClick={async()=>{await logout().catch(()=>{});window.location.hash='#/login'}}><Icon name="log-out" size={16}/><span>Cerrar sesión</span></button></div></div></>;
}
