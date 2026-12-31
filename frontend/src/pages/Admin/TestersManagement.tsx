import React,{useCallback,useEffect,useState} from 'react';
import {get,post,del} from '../../api';
import {useToast} from '../../components/Toast';
import PageHeader from '../../components/ui/PageHeader';
import StatePanel from '../../components/ui/StatePanel';

type Tester={id:string;usuario_id:string;email:string;nombre?:string;apellido?:string;rol_base:string;activo:boolean;cuenta_activa:boolean;fecha_fin?:string|null;motivo?:string};
type Feedback={id:string;email:string;nombre?:string;apellido?:string;tipo:string;feature_key?:string;comentario:string;created_at:string};
const date=(v?:string|null)=>v?new Intl.DateTimeFormat('es-CU',{dateStyle:'medium'}).format(new Date(v)):'Sin vencimiento';
const isTesterActive=(t:Tester)=>t.activo&&t.cuenta_activa&&(!t.fecha_fin||new Date(t.fecha_fin)>new Date());
const testerStatus=(t:Tester)=>!t.cuenta_activa?'Cuenta suspendida':t.fecha_fin&&new Date(t.fecha_fin)<=new Date()?'Acceso vencido':t.activo?'Acceso activo':'Acceso revocado';
export default function TestersManagement(){
 const [testers,setTesters]=useState<Tester[]>([]),[feedback,setFeedback]=useState<Feedback[]>([]);
 const [email,setEmail]=useState(''),[expiry,setExpiry]=useState(''),[reason,setReason]=useState('');
 const [loading,setLoading]=useState(true),[error,setError]=useState(''),[busy,setBusy]=useState('');
 const {show}=useToast();
 const load=useCallback(async()=>{setLoading(true);setError('');try{const [t,f]=await Promise.all([get('/api/v1/admin/testers'),get('/api/v1/admin/tester-feedback?limit=50')]);setTesters(t?.testers||[]);setFeedback(f?.feedback||[])}catch(e:any){setError(e?.message||'No se pudo cargar el programa tester')}finally{setLoading(false)}},[]);
 useEffect(()=>{void load()},[load]);
 async function assign(e:React.FormEvent){e.preventDefault();setBusy('assign');try{await post('/api/v1/admin/testers',{email:email.trim(),fecha_fin:expiry?new Date(expiry+'T23:59:59').toISOString():undefined,motivo:reason.trim()||undefined});setEmail('');setExpiry('');setReason('');show('Acceso tester asignado sin modificar el rol base.','success');await load()}catch(e:any){show(e?.message||'No se pudo asignar el tester','error')}finally{setBusy('')}}
 async function revoke(t:Tester){setBusy(t.usuario_id);try{await del('/api/v1/admin/testers/'+t.usuario_id);show('Acceso al programa tester revocado.','success');await load()}catch(e:any){show(e?.message||'No se pudo revocar el acceso','error')}finally{setBusy('')}}
 return <div className="bf-page bf-testers-admin">
  <PageHeader eyebrow="OPERACIONES SAAS" title="Programa tester" description="Asigna acceso beta sin sustituir el rol base del usuario. Los clientes siguen siendo clientes y los profesionales siguen siendo profesionales." action={{label:'Actualizar',onClick:load,variant:'secondary'}}/>
  <section className="bf-editor-panel">
   <h2>Invitar una cuenta existente</h2>
   <form onSubmit={assign} className="bf-tester-invite-form">
    <label className="bf-field">Correo de la cuenta<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="persona@correo.com"/></label>
    <label className="bf-field">Acceso hasta (opcional)<input type="date" min={new Date().toISOString().slice(0,10)} value={expiry} onChange={e=>setExpiry(e.target.value)}/></label>
    <label className="bf-field bf-field-wide">Motivo / nota<input maxLength={500} value={reason} onChange={e=>setReason(e.target.value)} placeholder="Grupo de pruebas, versión o contexto"/></label>
    <button className="bf-button bf-button-primary" disabled={busy==='assign'}>{busy==='assign'?'Asignando…':'Conceder acceso tester'}</button>
   </form>
  </section>
  {loading?<StatePanel kind="loading" title="Cargando testers y comentarios"/>:error?<StatePanel kind="error" title="No se pudo abrir el programa" description={error} actionLabel="Reintentar" onAction={load}/>:<>
   <section className="bf-admin-table-section"><div className="bf-section-heading"><div><h2>Accesos activos e históricos</h2><p>{testers.filter(isTesterActive).length} accesos activos · el rol original se conserva.</p></div></div>
    {testers.length===0?<StatePanel title="Todavía no hay testers" description="Asigna una cuenta existente para comenzar las pruebas beta."/>:<div className="bf-admin-list">{testers.map(t=><article className="bf-admin-list-row" key={t.usuario_id}><div><strong>{[t.nombre,t.apellido].filter(Boolean).join(' ')||t.email}</strong><p>{t.email} · Base: {t.rol_base} · {date(t.fecha_fin)}</p>{t.motivo&&<small>{t.motivo}</small>}</div><span className={t.activo&&t.cuenta_activa?'bf-status-active':'bf-status-muted'}>{testerStatus(t)}</span>{t.activo&&<button className="bf-button bf-button-secondary" disabled={busy===t.usuario_id} onClick={()=>revoke(t)}>{busy===t.usuario_id?'…':'Revocar'}</button>}</article>)}</div>}
   </section>
   <section className="bf-admin-table-section"><div className="bf-section-heading"><div><h2>Feedback recibido</h2><p>Comentarios, errores e ideas enviados por testers.</p></div></div>
    {feedback.length===0?<StatePanel title="No hay comentarios todavía" description="El feedback aparecerá aquí cuando los testers envíen sus observaciones."/>:<div className="bf-admin-list">{feedback.map(item=><article className="bf-admin-list-row bf-feedback-row" key={item.id}><div><strong>{[item.nombre,item.apellido].filter(Boolean).join(' ')||item.email} · {item.tipo}</strong><p>{item.email} · {item.feature_key||'General'} · {date(item.created_at)}</p><small>{item.comentario}</small></div></article>)}</div>}
   </section>
  </>}
 </div>;
}
