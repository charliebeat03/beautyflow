import React,{useEffect,useMemo,useState} from 'react';
import {get as apiGet,post as apiPost,getMe,sendTesterFeedback} from '../../api';
import {useToast} from '../../components/Toast';
import Icon from '../../components/Icon';
import PageHeader from '../../components/ui/PageHeader';
import StatePanel from '../../components/ui/StatePanel';

type FeedbackType='GENERAL'|'BUG'|'IDEA'|'UX';
export default function BetaFeatures(){
 const [flags,setFlags]=useState<Record<string,boolean>>({});
 const [role,setRole]=useState('');const [isTester,setIsTester]=useState(false);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 const [busy,setBusy]=useState('');
 const [type,setType]=useState<FeedbackType>('GENERAL');
 const [feature,setFeature]=useState('');
 const [comment,setComment]=useState('');
 const [sending,setSending]=useState(false);
 const {show}=useToast();
 async function load(){setLoading(true);setError('');try{const [me,res]=await Promise.all([getMe(),apiGet('/api/v1/testers')]);setRole(me?.data?.user?.rol_nombre||'');setIsTester(Boolean(me?.data?.user?.es_tester));setFlags(res?.flags||{})}catch(e:any){setError(e?.message||'No se pudieron cargar las funciones beta')}finally{setLoading(false)}}
 useEffect(()=>{load()},[]);
 const active=useMemo(()=>Object.entries(flags).filter(([,enabled])=>enabled),[flags]);
 async function toggle(key:string){const next=!flags[key];setBusy(key);try{await apiPost(`/api/v1/testers/${encodeURIComponent(key)}?enable=${next}`);setFlags(v=>({...v,[key]:next}));show(next?'Función beta habilitada':'Función beta deshabilitada','success')}catch(e:any){show(e?.message||'No se pudo actualizar la función','error')}finally{setBusy('')}}
 async function submit(e:React.FormEvent){e.preventDefault();if(!comment.trim())return;setSending(true);try{await sendTesterFeedback({feature_key:feature||undefined,tipo:type,comentario:comment.trim()});setComment('');show('Gracias. Tu feedback quedó registrado.','success')}catch(e:any){show(e?.message||'No se pudo enviar el feedback','error')}finally{setSending(false)}}
 if(loading)return <div className="bf-page"><PageHeader eyebrow="PROGRAMA TESTER" title="Funciones beta"/><StatePanel kind="loading" title="Cargando novedades"/></div>;
 return <div className="bf-page bf-beta-page"><PageHeader eyebrow="PROGRAMA TESTER" title="Funciones beta" description="Prueba novedades de BeautyFlow y comparte cómo funcionan en situaciones reales."/>
  {error?<StatePanel kind="error" title="No se pudieron cargar las funciones" description={error} actionLabel="Reintentar" onAction={load}/>:<>
   <section className="bf-beta-intro"><div className="bf-beta-intro-icon"><Icon name="sparkles" size={22}/></div><div><strong>Un espacio para probar antes que nadie</strong><p>Las funciones beta pueden cambiar mientras las perfeccionamos. Tu feedback ayuda a detectar errores y mejorar la experiencia.</p></div><span>{active.length} activas</span></section>
   <section className="bf-beta-flags"><div className="bf-section-heading"><div><h2>Funciones disponibles</h2><p>Solo aparecen las funciones habilitadas para el programa beta.</p></div></div>{Object.keys(flags).length===0?<StatePanel title="No hay funciones beta configuradas" description="Cuando se habiliten nuevas pruebas, aparecerán aquí."/>:Object.entries(flags).map(([key,enabled])=><article className="bf-beta-flag" key={key}><div className="bf-beta-flag-icon"><Icon name="sparkles" size={17}/></div><div className="bf-beta-flag-info"><strong>{key.replace(/[_-]/g,' ')}</strong><span>{enabled?'Disponible para probar':'Deshabilitada'}</span></div>{role==='SUPERADMIN'&&<button className={`bf-button ${enabled?'bf-button-secondary':'bf-button-primary'}`} disabled={busy===key} onClick={()=>toggle(key)}>{busy===key?'…':enabled?'Deshabilitar':'Habilitar'}</button>}</article>)}</section>
   {(isTester||role==='SUPERADMIN')&&<section className="bf-beta-feedback"><div className="bf-section-heading"><div><h2>Enviar feedback</h2><p>Cuéntanos qué pasó, qué esperabas y cómo podemos mejorarlo.</p></div></div><form onSubmit={submit}><div className="bf-beta-feedback-grid"><label>Tipo de comentario<select value={type} onChange={e=>setType(e.target.value as FeedbackType)}><option value="GENERAL">Comentario general</option><option value="BUG">Reportar un error</option><option value="IDEA">Idea o sugerencia</option><option value="UX">Experiencia de uso</option></select></label><label>Función relacionada<select value={feature} onChange={e=>setFeature(e.target.value)}><option value="">General / no aplica</option>{Object.keys(flags).map(key=><option key={key} value={key}>{key}</option>)}</select></label></div><label className="bf-beta-comment-label">Tu comentario<textarea value={comment} onChange={e=>setComment(e.target.value)} required minLength={1} maxLength={3000} rows={5} placeholder="Describe el comportamiento, los pasos para reproducirlo o tu idea…"/></label><div className="bf-beta-submit-row"><span>{comment.length}/3000 caracteres</span><button className="bf-button bf-button-primary" disabled={sending||!comment.trim()}>{sending?'Enviando…':'Enviar feedback'}</button></div></form></section>}
  </>}
 </div>;
}
