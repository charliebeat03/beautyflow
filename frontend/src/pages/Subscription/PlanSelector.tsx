import React,{useCallback,useEffect,useMemo,useState} from 'react';
import {getPlans,getMySubscription,getSubscriptionHistory,getMyPayments,subscribe,renewSubscription,cancelSubscription,createPayment} from '../../api';
import {useToast} from '../../components/Toast';
import Icon from '../../components/Icon';
import PageHeader from '../../components/ui/PageHeader';
import StatePanel from '../../components/ui/StatePanel';
import {calculatePlanTotalPrice} from '../../lib/planPricing';

type Plan={id:string;nombre:string;descripcion?:string;precio_monthly:number;moneda?:string;periodo?:string;duracion_dias?:number;descuento_porcentaje?:number;beneficios?:unknown};
type Subscription={id:string;plan_id:string;plan_nombre?:string;estado:string;inicio?:string;vence?:string;precio_monthly:number;moneda?:string;periodo?:string;duracion_dias?:number;descuento_porcentaje?:number};
type Payment={id:string;suscripcion_id:string;monto:number;moneda?:string;metodo_pago?:string;referencia?:string;estado:string;creado_en?:string;fecha_pago?:string;razon_rechazo?:string};
const rows=(value:any,keys:string[])=>{if(Array.isArray(value))return value;for(const key of keys)if(Array.isArray(value?.[key]))return value[key];return []};
const money=(amount:any,currency='CUP')=>`${Number(amount||0).toLocaleString('es-CU',{maximumFractionDigits:2})} ${currency}`;
const date=(value?:string)=>value?new Date(value).toLocaleDateString('es-CU',{day:'numeric',month:'short',year:'numeric'}):'Pendiente';
const statusLabel=(value:string)=>({ACTIVE:'Activa',PENDING_PAYMENT:'Pago pendiente',EXPIRED:'Vencida',CANCELLED:'Cancelada',PENDIENTE:'En revisión',APROBADO:'Aprobado',RECHAZADO:'Rechazado'}[String(value||'').toUpperCase()]||value||'Sin estado');

export default function SubscriptionManager(){
 const [plans,setPlans]=useState<Plan[]>([]);
 const [current,setCurrent]=useState<Subscription|null>(null);
 const [history,setHistory]=useState<Subscription[]>([]);
 const [payments,setPayments]=useState<Payment[]>([]);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 const [planBusy,setPlanBusy]=useState('');
 const [paymentBusy,setPaymentBusy]=useState(false);
 const [method,setMethod]=useState<'TRANSFERENCIA'|'EFECTIVO'|'OTRO'>('TRANSFERENCIA');
 const [reference,setReference]=useState('');
 const {show}=useToast();

 const load=useCallback(async()=>{
  setLoading(true);setError('');
  try{
   const [p,s,h,pay]=await Promise.all([getPlans(),getMySubscription().catch(()=>null),getSubscriptionHistory().catch(()=>[]),getMyPayments().catch(()=>[])]);
   setPlans(rows(p,['planes','plans','data']));
   setCurrent(s?.suscripcion||s?.data||s||null);
   setHistory(rows(h,['suscripciones','subscriptions','data']));
   setPayments(rows(pay,['pagos','payments','data']));
  }catch(e:any){setError(e?.message||'No se pudo cargar la información de suscripción')}
  finally{setLoading(false)}
 },[]);
 useEffect(()=>{load()},[load]);

 const pendingPayment=useMemo(()=>payments.find(p=>p.suscripcion_id===current?.id&&String(p.estado).toUpperCase()==='PENDIENTE'),[payments,current]);
 const rejectedPayment=useMemo(()=>payments.find(p=>p.suscripcion_id===current?.id&&String(p.estado).toUpperCase()==='RECHAZADO'),[payments,current]);
 const isPending=String(current?.estado||'').toUpperCase()==='PENDING_PAYMENT';
 const isActive=String(current?.estado||'').toUpperCase()==='ACTIVE';
 const currentPrice=current?calculatePlanTotalPrice(current):0;

 async function choosePlan(plan:Plan){
  if(planBusy||current?.id&&String(current.estado).toUpperCase()==='PENDING_PAYMENT')return;
  setPlanBusy(plan.id);
  try{
   const result=await subscribe(plan.id);
   const sub=result?.suscripcion||result?.data||result;
   setCurrent(sub);
   show(calculatePlanTotalPrice(plan)===0?'Plan gratuito activado':'Plan seleccionado. Completa el registro del pago para enviarlo a revisión.','success');
   await load();
  }catch(e:any){show(e?.message||'No se pudo seleccionar el plan','error')}
  finally{setPlanBusy('')}
 }

 async function submitPayment(e:React.FormEvent){
  e.preventDefault();if(!current||!isPending)return;
  setPaymentBusy(true);
  try{
   await createPayment({suscripcion_id:current.id,monto:currentPrice,proveedor:'MANUAL',proveedor_id:'',metodo_pago:method,referencia:reference.trim()});
   setReference('');show('Comprobante registrado. Tu pago queda pendiente de aprobación.','success');await load();
  }catch(e:any){show(e?.message||'No se pudo registrar el pago','error')}
  finally{setPaymentBusy(false)}
 }
 async function renew(){
  setPaymentBusy(true);
  try{const result=await renewSubscription();setCurrent(result?.data||result);show('Renovación preparada. Revisa el estado del pago.','success');await load()}
  catch(e:any){show(e?.message||'No se pudo preparar la renovación','error')}
  finally{setPaymentBusy(false)}
 }
 async function cancel(){
  if(!current||!window.confirm('¿Cancelar esta suscripción? Esta acción detendrá el acceso asociado según el estado de la cuenta.'))return;
  setPaymentBusy(true);
  try{await cancelSubscription(current.id);show('Suscripción cancelada','success');await load()}
  catch(e:any){show(e?.message||'No se pudo cancelar la suscripción','error')}
  finally{setPaymentBusy(false)}
 }

 if(loading)return <div className="bf-page"><PageHeader eyebrow="MI ESTUDIO" title="Planes y suscripción" description="Gestiona tu plan y consulta tus pagos."/><StatePanel kind="loading" title="Cargando tu suscripción"/></div>;
 if(error)return <div className="bf-page"><PageHeader eyebrow="MI ESTUDIO" title="Planes y suscripción"/><StatePanel kind="error" title="No se pudo cargar la suscripción" description={error} actionLabel="Reintentar" onAction={load}/></div>;

 return <div className="bf-page bf-subscription-page">
  <PageHeader eyebrow="MI ESTUDIO" title="Planes y suscripción" description="Elige el ritmo que mejor acompaña a tu negocio. Los pagos se gestionan manualmente en CUP."/>
  {current&&<section className="bf-current-plan"><div className="bf-current-plan-icon"><Icon name="wallet" size={22}/></div><div className="bf-current-plan-info"><span className="bf-calendar-eyebrow">TU PLAN ACTUAL</span><h2>{current.plan_nombre||plans.find(p=>p.id===current.plan_id)?.nombre||'Suscripción'}</h2><p>{statusLabel(current.estado)}{current.vence? ` · Vence el ${date(current.vence)}`:''}</p></div><div className="bf-current-plan-price"><strong>{money(current.precio_monthly)}</strong><span>{current.duracion_dias? `/${current.duracion_dias} días`:'Plan contratado'}</span></div><div className="bf-current-plan-actions">{isActive&&<button className="bf-button bf-button-secondary" disabled={paymentBusy} onClick={renew}>Renovar</button>}{(isActive||isPending)&&<button className="bf-button bf-button-quiet" disabled={paymentBusy} onClick={cancel}>Cancelar</button>}</div></section>}
  {isPending&&<section className="bf-payment-panel"><div className="bf-payment-panel-heading"><div><span className="bf-calendar-eyebrow">SIGUIENTE PASO</span><h2>Completa tu pago</h2><p>Elige cómo realizaste el pago y añade la referencia para que el equipo pueda verificarlo.</p></div><strong>{money(currentPrice)}</strong></div>
   {!pendingPayment&&rejectedPayment&&<div className="bf-payment-rejected-notice" role="status"><strong>El pago anterior fue rechazado</strong><p>{rejectedPayment.razon_rechazo||'El equipo no pudo validar el pago.'} Puedes corregir la referencia y registrar un nuevo pago.</p></div>}
   {pendingPayment?<div className="bf-payment-pending"><span className="bf-payment-status-dot"/><div><strong>Pago enviado para revisión</strong><p>Referencia: {pendingPayment.referencia||'No indicada'} · {date(pendingPayment.creado_en)}</p></div><span>{statusLabel(pendingPayment.estado)}</span></div>:
    <form className="bf-payment-form" onSubmit={submitPayment}><label>Método de pago<select value={method} onChange={e=>setMethod(e.target.value as any)}><option value="TRANSFERENCIA">Transferencia</option><option value="EFECTIVO">Efectivo</option><option value="OTRO">Otro</option></select></label><label>Referencia o comprobante (opcional)<input value={reference} onChange={e=>setReference(e.target.value)} maxLength={120} placeholder="Número de transferencia o referencia"/></label><button className="bf-button bf-button-primary" disabled={paymentBusy}>{paymentBusy?'Enviando…':'Registrar pago'}</button></form>}
   <p className="bf-calendar-note"><Icon name="shield" size={14}/> Tu suscripción de pago solo se activa cuando el Superadmin aprueba el pago registrado.</p>
  </section>}
  <div className="bf-plans-heading"><div><span className="bf-calendar-eyebrow">OPCIONES DISPONIBLES</span><h2>Encuentra tu próximo plan</h2><p>Los períodos largos pueden incluir descuentos definidos por administración.</p></div></div>
  {plans.length===0?<StatePanel title="No hay planes disponibles" description="Los planes aparecerán aquí cuando estén publicados."/>:<div className="bf-plan-grid">{plans.map(plan=>{const selected=current?.plan_id===plan.id&&isActive;const price=calculatePlanTotalPrice(plan);const benefits=Array.isArray(plan.beneficios)?plan.beneficios:[];return <article className={`bf-plan-card ${selected?'current':''}`} key={plan.id}>{selected&&<span className="bf-plan-current-label">PLAN ACTUAL</span>}<div className="bf-plan-card-top"><h3>{plan.nombre}</h3>{Number(plan.descuento_porcentaje||0)>0&&<span>{plan.descuento_porcentaje}% menos</span>}</div><p>{plan.descripcion||'Herramientas para organizar y hacer crecer tu negocio.'}</p><div className="bf-plan-price"><strong>{money(price,plan.moneda||'CUP')}</strong><span>{plan.duracion_dias? `por ${plan.duracion_dias} días`:'por período'}</span></div>{benefits.length>0&&<ul>{benefits.map((b,i)=><li key={i}><Icon name="check" size={14}/>{String(b)}</li>)}</ul>}<button className={`bf-button ${selected?'bf-button-secondary':'bf-button-primary'}`} disabled={Boolean(planBusy)||selected||isPending} onClick={()=>choosePlan(plan)}>{planBusy===plan.id?'Procesando…':selected?'Plan activo':isPending?'Pago pendiente':'Elegir este plan'}</button></article>})}</div>}
  <section className="bf-payment-history"><div className="bf-section-heading"><div><h2>Historial de pagos</h2><p>Consulta el estado de tus operaciones.</p></div><span>{payments.length} registros</span></div>{payments.length===0?<div className="bf-inline-empty">Todavía no has registrado pagos.</div>:payments.map(payment=><article className="bf-payment-row" key={payment.id}><div className="bf-payment-row-icon"><Icon name="wallet" size={17}/></div><div className="bf-payment-row-main"><strong>{money(payment.monto,payment.moneda||'CUP')}</strong><span>{payment.metodo_pago||'Pago manual'}{payment.referencia? ` · ${payment.referencia}`:''}</span></div><div className="bf-payment-row-meta"><span className={`bf-payment-badge ${String(payment.estado).toLowerCase()}`}>{statusLabel(payment.estado)}</span><time>{date(payment.creado_en||payment.fecha_pago)}</time></div></article>)}</section>
  <section className="bf-subscription-history"><div className="bf-section-heading"><div><h2>Historial de suscripciones</h2><p>Planes anteriores y períodos registrados.</p></div><span>{history.length} registros</span></div>{history.length===0?<div className="bf-inline-empty">Tu historial aparecerá aquí.</div>:history.map(item=><article className="bf-subscription-row" key={item.id}><div><strong>{item.plan_nombre||'Plan'}</strong><span>{date(item.inicio)}{item.vence? ` · ${date(item.vence)}`:''}</span></div><span className="bf-payment-badge">{statusLabel(item.estado)}</span></article>)}</section>
 </div>
}
