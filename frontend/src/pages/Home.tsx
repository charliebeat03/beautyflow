import React,{useEffect,useState} from 'react';
import Icon from '../components/Icon';
import { getMe,getProfileById,getServicesByProfile,getReservations,getProfessionalStats,getProfessionalStatsByProfile,searchProfessionals } from '../api';
const logo='/brand/beautyflow-wordmark.svg';
const localDateKey=(date:Date)=>`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
import hero from '../assets/hero/hero-home.webp';
import heroArtwork from '../assets/hero/beautyflow-editorial.svg';
import defaultUser from '../assets/defaults/default-user.jpg';

type Props={profileOnly?:boolean};

function Logo(){return <a className="brand" href="#/" aria-label="BeautyFlow"><img className="brand-logo" src={logo} alt="BeautyFlow"/></a>}

function PublicHero({mobile=false}:{mobile?:boolean}){
 return <section className={mobile?'bf-home-hero bf-home-hero-mobile':'bf-home-hero'} aria-labelledby={mobile?'bf-mobile-hero-title':'bf-desktop-hero-title'}>
  <div className="bf-home-hero-copy">
   <span className="bf-home-hero-kicker"><span/> BEAUTYFLOW <i/> BELLEZA Y BIENESTAR</span>
   <h1 id={mobile?'bf-mobile-hero-title':'bf-desktop-hero-title'}>{mobile?'Tu próximo momento favorito empieza aquí.':'Tu belleza merece un espacio propio.'}</h1>
   <p>{mobile?'Descubre profesionales de belleza, explora sus trabajos y encuentra el servicio ideal para ti.':'Encuentra profesionales de confianza, descubre su trabajo y organiza tu próxima cita con una experiencia sencilla, cercana y hecha para ti.'}</p>
   <div className="bf-home-hero-actions"><a className="bf-button bf-button-primary" href="#/directory">Descubrir profesionales <span aria-hidden="true">↗</span></a><a className="bf-home-hero-secondary" href="#/register">Soy profesional</a></div>
   <div className="bf-home-hero-note"><span className="bf-home-hero-check">✓</span> Explora perfiles y servicios sin necesidad de registrarte.</div>
  </div>
  <div className="bf-home-hero-visual"><img src={heroArtwork} alt="Ilustración editorial de belleza, cuidado de uñas y esmaltes" loading="eager"/><div className="bf-hero-float bf-hero-float-top"><span className="bf-hero-sparkle"><Icon name="sparkles" size={17}/></span><div><strong>Tu espacio de belleza</strong><small>Todo empieza aquí</small></div></div><div className="bf-hero-float bf-hero-float-bottom"><span className="bf-hero-float-dot"/> Descubre talento cerca de ti</div></div>
 </section>
}

function MobilePublic({role}:{role:string|null}){
 const [pros,setPros]=useState<any[]>([]); const [loading,setLoading]=useState(true);
 useEffect(()=>{let active=true;searchProfessionals({limit:4}).then((r:any)=>{if(active)setPros(r?.professionals||[])}).catch(()=>{if(active)setPros([])}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
 function search(){window.location.hash='#/directory'}
 return <section className="mobile-public">
   <div className="mobile-top"><div className="mobile-topbar"><Logo/><a className="icon-button" href={role ? "#/notifications" : "#/login"} aria-label={role ? "Avisos" : "Iniciar sesión"}><Icon name="bell" size={16}/></a></div>
     <div className="mobile-search"><input readOnly value="Provincia, municipio o especialidad" onClick={search} onFocus={search}/><button className="pink-search" onClick={search}><Icon name="search" size={17}/></button></div>
   </div>
   <PublicHero mobile/>
   <div className="mobile-section"><h3>Categorías</h3><div className="category-row">{[['sparkles','Manicuristas'],['eye','Lashistas'],['star','Cejas'],['heart','Pedicuristas'],['sparkles','Maquillistas']].map(([ic,n])=><a className="category" href="#/directory" key={n}><div className="category-icon"><Icon name={ic as any} size={18}/></div>{n}</a>)}</div></div>
   <div className="mobile-section"><h3>Profesionales cerca de ti <a className="section-link" href="#/directory">Ver todas</a></h3><div className="pro-grid">{pros.slice(0,4).map((p,i)=><a className="pro-card" href={p.slug ? '#/pro/'+encodeURIComponent(p.slug) : '#/directory'} key={p.id||i}><img src={p.foto_portada||hero} alt={p.nombre_negocio||'Profesional de belleza'}/><div className="pro-card-body"><strong>{p.nombre_negocio||'Profesional'}</strong><span>{p.municipio_nombre||p.provincia_nombre||'Cuba'}</span><div className="mini-rating">★ {p.rating||'Nuevo perfil'}</div></div></a>)}
   {loading&&<div className="empty">Buscando profesionales…</div>}{!loading&&pros.length===0&&<div className="empty">Todavía no hay profesionales publicados. Vuelve pronto para descubrir nuevos perfiles.</div>}</div></div>
 </section>
}
function MobileProfessional(){
 const [me,setMe]=useState<any>(null),[profile,setProfile]=useState<any>(null),[reservations,setReservations]=useState<any[]>([]);
 useEffect(()=>{getMe().then(async(r:any)=>{setMe(r?.data?.user);const id=r?.data?.user?.perfil_id;if(id){const [p,rs]=await Promise.all([getProfileById(id),getReservations()]);setProfile(p?.data||p);setReservations(Array.isArray(rs)?rs:[])}}).catch(()=>{})},[]);
 const today=new Date();const key=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');const todayRs=reservations.filter(r=>String(r.fecha||'').slice(0,10)===key&&r.estado!=='CANCELADA');
 return <section className="mobile-pro-dashboard"><header className="mobile-pro-head"><div><span>BeautyFlow</span><h1>¡Hola, {me?.nombre||'profesional'}!</h1><small>Aquí tienes un resumen de tu negocio.</small></div><img src={me?.foto_perfil||defaultUser} alt=""/></header><div className="mobile-stat-grid"><div><span>Reservas hoy</span><b>{todayRs.length}</b></div><div><span>Ingresos hoy</span><b>{todayRs.reduce((n,r)=>n+Number(r.precio_base||0),0).toLocaleString('es-CU')} <small>CUP</small></b></div></div><div className="mobile-pro-card"><div className="section-heading"><h2>Calendario</h2><a href="#/calendar">Ver todo</a></div>{todayRs.length?todayRs.map(r=><div className="mobile-booking" key={r.id}><div><strong>{r.nombre_cliente||'Cliente'}</strong><span>{r.servicio_nombre||'Servicio'}</span></div><b>{String(r.hora_inicio||'').slice(0,5)}</b></div>):<div className="empty">No tienes reservas para hoy.</div>}</div><div className="mobile-pro-card"><div className="section-heading"><h2>Mi perfil</h2><a href="#/profile">Ver perfil</a></div><div className="mobile-profile-row"><img src={profile?.foto_portada||hero} alt=""/><div><strong>{profile?.nombre_negocio||'Mi negocio'}</strong><span>{profile?.municipio_nombre||profile?.provincia_nombre||'Cuba'}</span></div></div></div></section>
}

function Dashboard(){
 const [me,setMe]=useState<any>(null),[profile,setProfile]=useState<any>(null),[services,setServices]=useState<any[]>([]),[reservations,setReservations]=useState<any[]>([]),[stats,setStats]=useState<any>(null);
 useEffect(()=>{(async()=>{try{const m=await getMe();setMe(m?.data?.user);const pid=m?.data?.user?.perfil_id;if(pid){const [p,s,r]=await Promise.all([getProfileById(pid),getServicesByProfile(pid),getReservations()]);setProfile(p?.data||p);setServices(Array.isArray(s)?s:[]);setReservations(Array.isArray(r)?r:[]);if(m?.data?.user?.id){const st=await getProfessionalStats(m.data.user.id).catch(()=>null);setStats(st)}}}catch{}})()},[]);
 const demo=import.meta.env.VITE_DEMO_MODE==='true';
 const today=new Date(); const dateLabel=new Intl.DateTimeFormat('es',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(today); const todayKey=localDateKey(today);
 const todayReservations=reservations.filter(r=>String(r.fecha||'').slice(0,10)===todayKey && r.estado!=='CANCELADA');
 const income=todayReservations.reduce((n,r)=>n+Number(r.precio_base||0),0);
 const displayName=me?.nombre||'profesional'; const business=profile?.nombre_negocio||'Mi negocio';
 const upcoming=reservations.slice(0,3);
 const times=['9:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00'];
 return <div className="dashboard-page">
  <header className="dashboard-header"><div className="greeting"><h1>¡Hola, {displayName}!</h1><p>Aquí tienes un resumen de tu negocio.</p></div><div className="header-actions"><a className="icon-button" href="#/notifications" aria-label="Ver avisos"><Icon name="bell" size={16}/><span className="dot"/></a><a className="profile-mini" href="#/profile/edit" aria-label="Editar perfil"><img src={profile?.foto_perfil||defaultUser} alt=""/><div><strong>{business}</strong><span>Ver mi perfil</span></div></a></div></header>
  <div className="stats-grid"><div className="stat-card"><div className="label">Reservas hoy</div><div className="value pink">{demo?(todayReservations.length||5):todayReservations.length}</div></div><div className="stat-card"><div className="label">Ingresos hoy</div><div className="value money">$ {demo?(income?income.toLocaleString('es-CU'):'12,500'):income.toLocaleString('es-CU')} <small>CUP</small></div></div><div className="stat-card"><div className="label">Nuevos clientes</div><div className="value pink">{demo?(new Set(todayReservations.map(r=>r.cliente_id)).size||3):new Set(todayReservations.map(r=>r.cliente_id)).size}</div></div><div className="stat-card"><div className="label">Valoraciones</div><div className="value"><span className="stars">★</span> {Number(stats?.average_rating||0).toFixed(1)} <span className="sub">({stats?.total_ratings||0})</span></div></div></div>
  <div className="section-heading"><h2>Calendario</h2><a href="#/calendar">Ver calendario</a></div>
  <div className="calendar-layout"><div className="calendar-card"><div className="calendar-toolbar"><div className="date-title">{dateLabel}</div><a className="section-link" href="#/calendar">Abrir calendario completo</a></div><div className="calendar-body"><div className="times">{times.map(t=><div className="time" key={t}>{t}</div>)}</div><div className="day-grid">{times.map(t=><div className="day-slot" key={t}/>) }{demo?<><div className="booking" style={{top:45}}><strong>María González</strong><span>Manicura semipermanente</span></div><div className="booking purple" style={{top:90}}><strong>Ana López</strong><span>Extensiones de gel</span></div><div className="booking" style={{top:225}}><strong>Carla Ruiz</strong><span>Diseño personalizado</span></div><div className="booking green" style={{top:315}}><strong>Disponible</strong><span>Nuevo horario</span></div></>:todayReservations.map((r:any,i:number)=><div className="booking" key={r.id} style={{top:Math.max(0,i*45)}}><strong>{r.nombre_cliente||'Cliente'}</strong><span>{r.servicio_nombre||'Reserva'}</span></div>)}</div></div></div>
  <aside className="calendar-side"><div className="side-calendar"><div className="month-head"><Icon name="chevronLeft" size={13}/><span>{today.toLocaleString('es',{month:'long'})} {today.getFullYear()}</span><Icon name="chevronRight" size={13}/></div><div className="month-grid">{['L','M','M','J','V','S','D'].map((x,i)=><b key={i}>{x}</b>)}{Array.from({length:35},(_,i)=><span className={i===23?'selected':''} key={i}>{i<3?'':((i-2)%31)+1}</span>)}</div></div><div className="upcoming"><div className="section-heading"><h2>Próximas reservas</h2><a href="#/reservations">Ver todas</a></div>{upcoming.length?upcoming.map((r,i)=><div className="upcoming-row" key={r.id||i}><strong>{r.nombre_cliente||'Cliente'}</strong><span>{r.hora_inicio||['9:00 AM','11:00 AM','3:00 PM'][i]}</span></div>):demo?['María González','Ana López','Carla Ruiz'].map((n,i)=><div className="upcoming-row" key={n}><strong>{n}</strong><span>{['9:00 AM','11:00 AM','3:00 PM'][i]}</span></div>) : null}</div></aside></div>
 </div>
}

function ProfilePreview(){
 const [profile,setProfile]=useState<any>(null),[services,setServices]=useState<any[]>([]),[stats,setStats]=useState<any>(null);
 useEffect(()=>{getMe().then(async(r:any)=>{const pid=r?.data?.user?.perfil_id;if(pid){const [p,s,st]=await Promise.all([getProfileById(pid),getServicesByProfile(pid),getProfessionalStatsByProfile(pid).catch(()=>null)]);setProfile(p?.data||p);setServices(Array.isArray(s)?s:[]);setStats(st)}}).catch(()=>{})},[]);
 const demo=import.meta.env.VITE_DEMO_MODE==='true';
 if(!profile&&!demo)return null;
 const list=services;
 return <div className="profile-preview"><div className="cover" style={{backgroundImage:`url(${profile?.foto_portada||hero})`}}/><div className="profile-body"><img className="profile-avatar" src={profile?.foto_perfil||defaultUser} alt="Perfil"/><div className="profile-name"><h2>{profile?.nombre_negocio||'Mi negocio'}</h2><span className="verified">✓</span></div><div className="profile-meta">{profile?.categoria_nombre||'Manicurista'} · {profile?.municipio_nombre||profile?.provincia_nombre||'Ubicación no especificada'}</div><div className="profile-rating"><span className="stars">★</span><strong>{Number(stats?.average_rating||0).toFixed(1)}</strong><span>({stats?.total_ratings||0} valoraciones)</span></div><div className="profile-actions"><button className="primary-btn" onClick={()=>window.location.hash='#/reservations'}>▣ Reservar</button><button className="outline-btn" onClick={()=>{if(profile?.whatsapp)window.open(`https://wa.me/${String(profile.whatsapp).replace(/\D/g,'')}`,'_blank')}}><Icon name="whatsapp" size={13}/> WhatsApp</button></div><div className="service-tabs"><button className="active">Servicios</button><button>Trabajos</button><button>Valoraciones</button><button>Información</button></div>{list.slice(0,5).map((s,i)=><div className="service-row" key={s.id||i}><strong>{s.nombre}</strong><span>{s.precio_base!=null?`${Number(s.precio_base).toLocaleString('es-CU')} CUP`:''} {s.duracion_minutos?`${Math.floor(Number(s.duracion_minutos)/60)?Math.floor(Number(s.duracion_minutos)/60)+'h ':''}${Number(s.duracion_minutos)%60?Number(s.duracion_minutos)%60+'m':''}`:''}</span></div>)}{list.length===0&&<p className="empty">Este profesional todavía no ha publicado servicios.</p>}</div></div>
}

export default function Home({profileOnly=false}:Props){
 const [role,setRole]=useState<string|null>(null); useEffect(()=>{getMe().then((r:any)=>setRole(r?.data?.user?.rol_nombre||null)).catch(()=>setRole(null))},[]);
 if(profileOnly) return <ProfilePreview/>;
 return <>{role==='PROFESIONAL'||role==='SUPERADMIN'?<><div className="desktop-only"><Dashboard/></div><MobileProfessional/></>:<><MobilePublic role={role}/><div className="desktop-landing"><PublicHero/></div></> }</>}
