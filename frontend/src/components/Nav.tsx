import React,{useEffect,useState} from 'react';
import Icon from './Icon';
import ThemeToggle from './ThemeToggle';
import { getMe,logout } from '../api';
import logo from '../assets/logos/beautyflow-logo.png';

const items=[['','Panel','grid'],['calendar','Calendario','calendar'],['reservations','Reservas','clipboard'],['service','Servicios','briefcase'],['directory','Clientes','users'],['subscription','Ingresos','wallet'],['profile/edit','Ajustes','settings']];
export default function Nav({desktop=false,mobile=false}:{desktop?:boolean;mobile?:boolean}){
 const [role,setRole]=useState<string|null>(null);const [hash,setHash]=useState(window.location.hash||'#/');
 useEffect(()=>{const onHash=()=>setHash(window.location.hash||'#/');window.addEventListener('hashchange',onHash);return()=>window.removeEventListener('hashchange',onHash)},[]);
 useEffect(()=>{getMe().then((r:any)=>setRole(r?.data?.user?.rol_nombre||null)).catch(()=>setRole(null))},[]);
 const isPro=role==='PROFESIONAL'||role==='SUPERADMIN'; const isAdmin=role==='SUPERADMIN'; const isTester=role==='TESTER'||isAdmin;
 if(mobile) return <div style={{width:'100%',display:'flex',justifyContent:'space-between',alignItems:'center'}}><a className="brand" href="#/"><img className="brand-logo" src={logo} alt="BeautyFlow"/></a><ThemeToggle size="sm" showLabel={false}/></div>;
 if(!desktop) return null;
 const links=isPro?items:[items[0],['directory','Profesionales','users'],['reservations','Reservas','calendar']];
 return <><a className="brand" href="#/"><img className="brand-logo" src={logo} alt="BeautyFlow"/></a><nav className="sidebar-nav">{links.map(([path,label,icon])=><a className={`nav-link ${(hash===`#/${path}` || (path===''&&hash==='#/'))?'active':''}`} href={`#/${path}`} key={path}><Icon name={icon as any} size={15}/><span>{label}</span></a>)}{isTester&&<a className="nav-link" href="#/beta"><Icon name="sparkles" size={15}/>Beta</a>}{isAdmin&&<><a className="nav-link" href="#/audit"><Icon name="clipboard" size={15}/>Auditoría</a><a className="nav-link" href="#/admin/dashboard"><Icon name="settings" size={15}/>Administración</a></>}</nav><div className="sidebar-bottom"><ThemeToggle size="sm" showLabel={false}/>{role&&<button className="nav-link" style={{width:'100%',background:'transparent',border:'0'}} onClick={async()=>{await logout().catch(()=>{});window.location.hash='#/login'}}><Icon name="close" size={15}/>Cerrar sesión</button>}</div></>;
}
