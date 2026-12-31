import React,{useCallback,useEffect,useMemo,useState} from 'react';
import Icon from '../../components/Icon';
import PushNotificationManager from '../../components/PushNotificationManager';
import {getNotifications,getUnreadCount,markNotificationAsRead,markAllNotificationsAsRead,deleteNotification} from '../../api';
import {useToast} from '../../components/Toast';
import PageHeader from '../../components/ui/PageHeader';
import StatePanel from '../../components/ui/StatePanel';
import {initSocket} from '../../lib/socket';

type Notification={id:string;tipo:string;payload?:any;leido?:boolean;leida?:boolean;created_at:string};
const isRead=(n:Notification)=>Boolean(n.leido??n.leida??false);
function notificationTitle(n:Notification){const p=n.payload||{};if(p.titulo||p.title)return p.titulo||p.title;const labels:Record<string,string>={NUEVA_RESERVA:'Nueva reserva',RESERVA_CANCELADA:'Reserva cancelada',RESERVA_CONFIRMADA:'Reserva confirmada',RESERVA_COMPLETADA:'Reserva completada',NUEVA_VALORACION:'Nueva valoración',PAGO_REGISTRADO:'Pago registrado',PAGO_APROBADO:'Pago aprobado',PAGO_RECHAZADO:'Pago rechazado',SUSCRIPCION_POR_VENCER:'Suscripción próxima a vencer',PAGO_APROBADO:'Pago aprobado',PAGO_RECHAZADO:'Pago rechazado',SUSCRIPCION_VENCIDA:'Suscripción vencida',SUSCRIPCION_VENCIDA:'Suscripción vencida'};return labels[n.tipo]||String(n.tipo||'Notificación').replace(/_/g,' ').toLowerCase().replace(/^./,s=>s.toUpperCase())}
function notificationMessage(n:Notification){const p=n.payload||{};return p.mensaje||p.message||p.descripcion||p.description||'Tienes una actualización en tu cuenta de BeautyFlow.'}
function dateLabel(value:string){const date=new Date(value);return Number.isNaN(date.getTime())?'Fecha no disponible':new Intl.DateTimeFormat('es-CU',{dateStyle:'medium',timeStyle:'short'}).format(date)}
function notificationGlyph(type:string){if(type.includes('RESERVA'))return '▦';if(type.includes('PAGO')||type.includes('SUSCRIPCION'))return '$';if(type.includes('VALORACION'))return '★';return '✦'}

export default function NotificationCenter(){
 const [items,setItems]=useState<Notification[]>([]);
 const [unread,setUnread]=useState(0);
 const [filter,setFilter]=useState<'all'|'unread'>('all');
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 const [busy,setBusy]=useState('');
 const {show}=useToast();
 const load=useCallback(async(silent=false)=>{
  if(!silent){setLoading(true);setError('')}
  try{const [raw,count]=await Promise.all([getNotifications(50,0),getUnreadCount()]);const rows=Array.isArray(raw)?raw:raw?.notificaciones||raw?.notifications||raw?.data||[];setItems(Array.isArray(rows)?rows:[]);setUnread(Number(count?.count??count?.no_leidas??0))}
  catch(e:any){if(!silent)setError(e?.message||'No se pudieron cargar las notificaciones')}
  finally{if(!silent)setLoading(false)}
 },[]);
 useEffect(()=>{void load();const refresh=()=>{if(document.visibilityState==='visible')void load(true)};const timer=window.setInterval(refresh,30000);document.addEventListener('visibilitychange',refresh);const socket=initSocket();const onNotification=()=>{void load(true)};const onConnect=()=>{void load(true)};socket.on('notification:new',onNotification);socket.on('connect',onConnect);return()=>{window.clearInterval(timer);document.removeEventListener('visibilitychange',refresh);socket.off('notification:new',onNotification);socket.off('connect',onConnect)}},[load]);
 const visible=useMemo(()=>filter==='unread'?items.filter(n=>!isRead(n)):items,[items,filter]);
 async function markRead(item:Notification){if(isRead(item))return;setBusy(item.id);try{await markNotificationAsRead(item.id);setItems(prev=>prev.map(n=>n.id===item.id?{...n,leido:true,leida:true}:n));setUnread(v=>Math.max(0,v-1))}catch(e:any){show(e?.message||'No se pudo marcar como leída','error')}finally{setBusy('')}}
 async function markAll(){if(!unread)return;setBusy('all');try{await markAllNotificationsAsRead();setItems(prev=>prev.map(n=>({...n,leido:true,leida:true})));setUnread(0);show('Todas las notificaciones están leídas','success')}catch(e:any){show(e?.message||'No se pudieron actualizar','error')}finally{setBusy('')}}
 async function remove(item:Notification){setBusy(item.id);try{await deleteNotification(item.id);setItems(prev=>prev.filter(n=>n.id!==item.id));if(!isRead(item))setUnread(v=>Math.max(0,v-1));show('Notificación eliminada','success')}catch(e:any){show(e?.message||'No se pudo eliminar','error')}finally{setBusy('')}}
 return <div className="bf-page bf-notifications-page">
  <PageHeader eyebrow="CENTRO DE AVISOS" title="Notificaciones" description="Mantente al día con tus reservas, actividad y cuenta." action={{label:"Actualizar",onClick:load,variant:"secondary"}}/>
  <div className="bf-notification-summary"><div><span>Sin leer</span><strong>{unread}</strong></div><div><span>Total reciente</span><strong>{items.length}</strong></div><button className="bf-button bf-button-quiet" onClick={markAll} disabled={!unread||busy==='all'}>{busy==='all'?'Actualizando…':'Marcar todo como leído'}</button></div>
  <section className="bf-push-card"><div><strong>Notificaciones en tu dispositivo</strong><p>Activa los avisos para enterarte de novedades aunque no tengas BeautyFlow abierto.</p></div><PushNotificationManager/></section>
  <div className="bf-notification-toolbar" role="tablist" aria-label="Filtrar notificaciones"><button role="tab" aria-selected={filter==='all'} className={filter==='all'?'active':''} onClick={()=>setFilter('all')}>Todas <span>{items.length}</span></button><button role="tab" aria-selected={filter==='unread'} className={filter==='unread'?'active':''} onClick={()=>setFilter('unread')}>Sin leer <span>{unread}</span></button></div>
  {loading?<StatePanel kind="loading" title="Cargando notificaciones" description="Estamos buscando tus avisos recientes."/>:
   error?<StatePanel kind="error" title="No pudimos cargar los avisos" description={error} actionLabel="Reintentar" onAction={load}/>:
   visible.length===0?<StatePanel title={filter==='unread'?'Todo está al día':'Todavía no tienes notificaciones'} description={filter==='unread'?'No hay avisos pendientes de leer.':'Cuando ocurra algo importante en tu cuenta, aparecerá aquí.'}/>:
   <div className="bf-notification-list">{visible.map(item=><article className={`bf-notification-item ${isRead(item)?'read':'unread'}`} key={item.id}><div className="bf-notification-glyph" aria-hidden="true">{notificationGlyph(item.tipo)}</div><div className="bf-notification-content"><div className="bf-notification-title-row"><h2>{notificationTitle(item)}</h2>{!isRead(item)&&<span className="bf-unread-dot" aria-label="Sin leer"/>}</div><p>{notificationMessage(item)}</p><time dateTime={item.created_at}>{dateLabel(item.created_at)}</time></div><div className="bf-notification-actions">{!isRead(item)&&<button className="bf-button bf-button-quiet" disabled={busy===item.id} onClick={()=>markRead(item)}>Marcar leída</button>}<button className="bf-notification-delete" aria-label="Eliminar notificación" disabled={busy===item.id} onClick={()=>remove(item)}><Icon name="close" size={15}/></button></div></article>)}</div>}
 </div>
}
