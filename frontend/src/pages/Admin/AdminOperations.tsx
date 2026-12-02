import React,{useEffect,useState} from 'react';
import {getAdminUsers,getAdminProfessionals,getAdminSubscriptions,getAdminPayments,suspendUser,activateUser} from '../../api';
import {useToast} from '../../components/Toast';
import PageHeader from '../../components/ui/PageHeader';
import StatePanel from '../../components/ui/StatePanel';

type Section='users'|'professionals'|'subscriptions'|'payments';
const labels:Record<Section,{title:string;description:string}>={users:{title:'Usuarios',description:'Consulta las cuentas y administra su estado.'},professionals:{title:'Profesionales',description:'Supervisa los perfiles profesionales registrados.'},subscriptions:{title:'Suscripciones',description:'Revisa los planes y estados de suscripción.'},payments:{title:'Pagos',description:'Consulta los pagos registrados en la plataforma.'}};
export default function AdminOperations({section='users'}:{section?:string}){
 const current=(['users','professionals','subscriptions','payments'].includes(section)?section:'users') as Section;
 const [items,setItems]=useState<any[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[query,setQuery]=useState(''),[busy,setBusy]=useState('');
 const {show}=useToast();
 async function load(){setLoading(true);setError('');try{const data=current==='users'?await getAdminUsers():current==='professionals'?await getAdminProfessionals():current==='subscriptions'?await getAdminSubscriptions():await getAdminPayments();const list=Array.isArray(data)?data:data?.usuarios||data?.users||data?.profesionales||data?.professionals||data?.suscripciones||data?.subscriptions||data?.pagos||data?.payments||[];setItems(list)}catch(e:any){setError(e.message||'No se pudieron cargar los datos administrativos')}finally{setLoading(false)}}
 useEffect(()=>{load()},[current]);
 async function toggleUser(item:any){const id=item.id||item.usuario_id;if(!id)return;setBusy(id);try{const active=String(item.estado||'').toUpperCase()==='ACTIVO'||item.activo===true;if(active)await suspendUser(id);else await activateUser(id);show(active?'Cuenta suspendida':'Cuenta activada','success');await load()}catch(e:any){show(e.message||'No se pudo actualizar la cuenta','error')}finally{setBusy('')}}
 const visible=items.filter(x=>JSON.stringify(x).toLowerCase().includes(query.toLowerCase()));
 const title=labels[current];
 function primary(item:any){return item.nombre_negocio||item.nombre||item.email||item.plan_nombre||item.referencia||item.id||'Registro'}
 function secondary(item:any){return item.email||item.nombre_completo||item.plan_nombre||item.proveedor||item.estado||''}
 return <div className="bf-page"><PageHeader eyebrow="SUPERADMIN" title={title.title} description={title.description}/>
 <div className="bf-admin-tabs">{(['users','professionals','subscriptions','payments'] as Section[]).map(s=><a key={s} className={current===s?'active':''} href={'#/admin/'+s}>{labels[s].title}</a>)}</div>
 <div className="bf-admin-toolbar"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar en los registros…"/><span>{visible.length} registros</span></div>
 {loading?<StatePanel kind="loading" title="Cargando información"/>:error?<StatePanel kind="error" title="No se pudo cargar el módulo" description={error} actionLabel="Reintentar" onAction={load}/>:visible.length===0?<StatePanel title="No hay registros para mostrar" description="Cuando existan datos que coincidan con esta sección, aparecerán aquí."/>:<div className="bf-admin-list">{visible.map((item,i)=>{const id=item.id||item.usuario_id||String(i);const status=String(item.estado|| (item.activo===true?'ACTIVO':item.activo===false?'INACTIVO':'')).toUpperCase();return <article className="bf-admin-row" key={id}><div className="bf-admin-avatar">{primary(item).slice(0,1).toUpperCase()}</div><div className="bf-admin-row-main"><strong>{primary(item)}</strong><span>{secondary(item)}</span></div><div className="bf-admin-row-meta">{status&&<span className={'bf-status '+(status==='ACTIVO'||status==='VIGENTE'||status==='APROBADO'?'':'bf-status-muted')}>{status}</span>}{item.monto!=null&&<strong>{Number(item.monto).toLocaleString('es-CU')} CUP</strong>}{item.vence&&<small>Vence {new Date(item.vence).toLocaleDateString('es-CU')}</small>}</div>{current==='users'&&<button className="bf-button bf-button-secondary" disabled={busy===id} onClick={()=>toggleUser(item)}>{busy===id?'Guardando…':status==='ACTIVO'?'Suspender':'Activar'}</button>}</article>})}</div>}
 </div>;
}
