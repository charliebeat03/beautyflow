import React,{useCallback,useEffect,useState} from 'react';
import {get,post} from '../../api';
import {useToast} from '../../components/Toast';
import PageHeader from '../../components/ui/PageHeader';
import StatePanel from '../../components/ui/StatePanel';

type RequestItem={id:string;usuario_id:string;nombre?:string;apellido?:string;email?:string;nombre_negocio:string;descripcion?:string;whatsapp?:string;estado:string;created_at:string;categoria_nombre?:string;municipio_nombre?:string;provincia_nombre?:string};
export default function ProfessionalRequests(){
 const [items,setItems]=useState<RequestItem[]>([]);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 const [busy,setBusy]=useState('');
 const [reasons,setReasons]=useState<Record<string,string>>({});
 const {show}=useToast();
 const load=useCallback(async()=>{setLoading(true);setError('');try{const data=await get('/api/v1/professional-requests/admin/pending');const rows=Array.isArray(data)?data:data?.requests||data?.data||[];setItems(Array.isArray(rows)?rows:[])}catch(e:any){setError(e?.message||'No se pudieron cargar las solicitudes')}finally{setLoading(false)}},[]);
 useEffect(()=>{void load()},[load]);
 async function approve(item:RequestItem){if(!window.confirm('¿Aprobar la solicitud de '+item.nombre_negocio+'? Se habilitará su cuenta profesional y se creará el perfil.'))return;setBusy(item.id);try{await post('/api/v1/professional-requests/admin/'+item.id+'/approve');show('Solicitud aprobada. La cuenta ya tiene acceso profesional.','success');await load()}catch(e:any){show(e?.message||'No se pudo aprobar la solicitud','error')}finally{setBusy('')}}
 async function reject(item:RequestItem){const motivo=reasons[item.id]?.trim()||'';if(!window.confirm('¿Rechazar la solicitud de '+item.nombre_negocio+'?'))return;setBusy(item.id);try{await post('/api/v1/professional-requests/admin/'+item.id+'/reject',{motivo:motivo||undefined});show('Solicitud rechazada','success');await load()}catch(e:any){show(e?.message||'No se pudo rechazar la solicitud','error')}finally{setBusy('')}}
 return <div className="bf-page bf-admin-page"><PageHeader eyebrow="SUPERADMIN" title="Solicitudes profesionales" description="Revisa los datos del negocio antes de habilitar el acceso profesional." action={{label:"Actualizar",onClick:load,variant:"secondary"}}/>
  {loading?<StatePanel kind="loading" title="Cargando solicitudes"/>:error?<StatePanel kind="error" title="No se pudieron cargar las solicitudes" description={error} actionLabel="Reintentar" onAction={load}/>:items.length===0?<StatePanel title="No hay solicitudes pendientes" description="Las nuevas solicitudes de acceso profesional aparecerán aquí."/>:<div className="bf-admin-list">{items.map(item=><article className="bf-admin-row bf-professional-request-row" key={item.id}><div className="bf-admin-row-main"><strong>{item.nombre_negocio}</strong><span>{[item.nombre,item.apellido].filter(Boolean).join(' ')||'Cuenta sin nombre'} · {item.email||'Correo no disponible'}</span><small>{[item.categoria_nombre,item.municipio_nombre,item.provincia_nombre].filter(Boolean).join(' · ')||'Especialidad o ubicación sin indicar'}</small>{item.descripcion&&<p>{item.descripcion}</p>}{item.whatsapp&&<small>WhatsApp: {item.whatsapp}</small>}<small>Enviada {new Intl.DateTimeFormat('es-CU',{dateStyle:'medium'}).format(new Date(item.created_at))}</small><label className="bf-professional-request-reason">Motivo de rechazo (opcional)<textarea rows={2} maxLength={500} value={reasons[item.id]||''} onChange={e=>setReasons(v=>({...v,[item.id]:e.target.value}))} placeholder="Explica qué debe corregir antes de volver a solicitar acceso."/></label></div><div className="bf-admin-payment-actions"><button className="bf-button bf-button-primary" disabled={busy===item.id} onClick={()=>approve(item)}>{busy===item.id?'Procesando…':'Aprobar'}</button><button className="bf-button bf-button-danger" disabled={busy===item.id} onClick={()=>reject(item)}>Rechazar</button></div></article>)}</div>}
 </div>;
}
