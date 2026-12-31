import React,{useCallback,useEffect,useMemo,useState} from 'react';
import Icon from '../../components/Icon';
import {createAvailability,getAvailability,getMe,deleteAvailability,updateAvailability} from '../../api';
import {useToast} from '../../components/Toast';
import PageHeader from '../../components/ui/PageHeader';
import StatePanel from '../../components/ui/StatePanel';

type Slot={id:string;fecha:string;hora_inicio:string;hora_fin:string;estado:string};
const pad=(n:number)=>String(n).padStart(2,'0');
function dateKey(d:Date){return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`}
function fromKey(key:string){const [y,m,d]=key.split('-').map(Number);return new Date(y,m-1,d,12)}
function shiftDate(key:string,amount:number){const d=fromKey(key);d.setDate(d.getDate()+amount);return dateKey(d)}
function formatDay(key:string,options:Intl.DateTimeFormatOptions){return new Intl.DateTimeFormat('es-CU',options).format(fromKey(key))}
function normalizeSlots(value:any):Slot[]{const rows=Array.isArray(value)?value:value?.disponibilidad||value?.horarios||value?.slots||value?.data||[];return (Array.isArray(rows)?rows:[]).slice().sort((a,b)=>String(a.hora_inicio).localeCompare(String(b.hora_inicio)))}

export default function CalendarView(){
 const [profileId,setProfileId]=useState('');
 const [selectedDate,setSelectedDate]=useState(()=>dateKey(new Date()));
 const [slots,setSlots]=useState<Slot[]>([]);
 const [loading,setLoading]=useState(true);
 const [saving,setSaving]=useState(false);
 const [error,setError]=useState('');
 const [start,setStart]=useState('09:00');
 const [end,setEnd]=useState('10:00');
 const [editingId,setEditingId]=useState('');
 const [busyId,setBusyId]=useState('');
 const {show}=useToast();
 const today=dateKey(new Date());
 const isPast=selectedDate<today;

 const load=useCallback(async(id=profileId,date=selectedDate)=>{
  if(!id)return;
  setLoading(true);setError('');
  try{const result=await getAvailability(id,date);setSlots(normalizeSlots(result))}
  catch(e:any){setError(e?.message||'No se pudo cargar la disponibilidad')}
  finally{setLoading(false)}
 },[profileId,selectedDate]);

 useEffect(()=>{let active=true;getMe().then((r:any)=>{if(!active)return;const id=r?.data?.user?.perfil_id||'';setProfileId(id);if(!id){setLoading(false);setError('Tu cuenta todavía no tiene un perfil profesional asociado.');}}).catch((e:any)=>{if(active){setLoading(false);setError(e?.message||'No se pudo identificar tu perfil')}});return()=>{active=false}},[]);
 useEffect(()=>{if(profileId)load(profileId,selectedDate)},[profileId,selectedDate,load]);

 const week=useMemo(()=>{const selected=fromKey(selectedDate);const day=(selected.getDay()+6)%7;const monday=new Date(selected);monday.setDate(selected.getDate()-day);return Array.from({length:7},(_,i)=>{const d=new Date(monday);d.setDate(monday.getDate()+i);return dateKey(d)})},[selectedDate]);
 const activeSlots=slots.filter(s=>String(s.estado||'DISPONIBLE').toUpperCase()==='DISPONIBLE').length;
 const reservedSlots=slots.filter(s=>String(s.estado||'').toUpperCase()==='RESERVADO').length;

 function resetForm(){setEditingId('');setStart('09:00');setEnd('10:00')}
 function editSlot(slot:Slot){setEditingId(slot.id);setStart(String(slot.hora_inicio).slice(0,5));setEnd(String(slot.hora_fin).slice(0,5));document.getElementById('availability-form')?.scrollIntoView({behavior:'smooth',block:'center'})}
 async function submit(e:React.FormEvent){
  e.preventDefault();
  if(!profileId||isPast)return;
  if(start>=end){show('La hora de fin debe ser posterior a la hora de inicio.','error');return}
  setSaving(true);
  const payload={perfil_id:profileId,fecha:selectedDate,hora_inicio:start,hora_fin:end};
  try{
   if(editingId)await updateAvailability(editingId,payload);else await createAvailability(payload);
   show(editingId?'Horario actualizado':'Horario agregado','success');resetForm();await load(profileId,selectedDate);
  }catch(e:any){show(e?.message||'No se pudo guardar el horario. Comprueba que no coincida con otro.','error')}
  finally{setSaving(false)}
 }
 async function removeSlot(slot:Slot){
  if(!window.confirm('¿Eliminar este horario disponible?'))return;
  setBusyId(slot.id);
  try{await deleteAvailability(slot.id);show('Horario eliminado','success');await load(profileId,selectedDate)}
  catch(e:any){show(e?.message||'No se pudo eliminar el horario','error')}
  finally{setBusyId('')}
 }

 return <div className="bf-page bf-calendar-page">
  <PageHeader eyebrow="MI ESTUDIO" title="Calendario y disponibilidad" description="Organiza tus horarios y consulta de un vistazo la jornada seleccionada." action={{label:"Ver reservas",href:"#/reservations",variant:"secondary"}}/>
  <section className="bf-calendar-overview" aria-label="Resumen de disponibilidad">
   <div><span>Fecha seleccionada</span><strong>{formatDay(selectedDate,{weekday:'long',day:'numeric',month:'long'})}</strong></div>
   <div><span>Horarios disponibles</span><strong>{loading?'…':activeSlots}</strong></div>
   <div><span>Reservados</span><strong>{loading?'…':reservedSlots}</strong></div>
  </section>
  <section className="bf-calendar-panel">
   <div className="bf-calendar-heading">
    <div><span className="bf-calendar-eyebrow">TU AGENDA</span><h2>{formatDay(selectedDate,{month:'long',year:'numeric'})}</h2></div>
    <div className="bf-calendar-controls">
     <button type="button" className="bf-icon-control" aria-label="Día anterior" onClick={()=>setSelectedDate(v=>shiftDate(v,-1))}>‹</button>
     <button type="button" className="bf-button bf-button-secondary" onClick={()=>setSelectedDate(today)}>Hoy</button>
     <button type="button" className="bf-icon-control" aria-label="Día siguiente" onClick={()=>setSelectedDate(v=>shiftDate(v,1))}>›</button>
    </div>
   </div>
   <div className="bf-week-strip" aria-label="Seleccionar día de la semana">
    {week.map(day=><button type="button" key={day} className={day===selectedDate?'selected':''} onClick={()=>setSelectedDate(day)} aria-pressed={day===selectedDate}><span>{formatDay(day,{weekday:'short'}).replace('.','')}</span><strong>{fromKey(day).getDate()}</strong></button>)}
   </div>
   <div className="bf-calendar-date-picker"><label htmlFor="calendar-date">Ir a una fecha</label><input id="calendar-date" type="date" value={selectedDate} onChange={e=>e.target.value&&setSelectedDate(e.target.value)}/></div>
   <div className="bf-agenda-heading"><div><h3>Agenda del día</h3><p>{formatDay(selectedDate,{weekday:'long',day:'numeric',month:'long'})}</p></div><span>{slots.length} {slots.length===1?'bloque':'bloques'}</span></div>
   {loading?<StatePanel kind="loading" title="Actualizando agenda" description="Estamos consultando tus horarios."/>:
    error?<StatePanel kind="error" title="No se pudo cargar la agenda" description={error} actionLabel="Reintentar" onAction={()=>load()}/>:
    slots.length===0?<div className="bf-agenda-empty"><div className="bf-agenda-empty-icon"><Icon name="calendar" size={22}/></div><strong>Este día todavía está libre</strong><p>Añade los horarios en los que puedes recibir reservas. No se mostrarán turnos inventados ni se alterarán otras citas.</p></div>:
    <div className="bf-agenda-list">{slots.map(slot=>{const status=String(slot.estado||'DISPONIBLE').toUpperCase();const available=status==='DISPONIBLE';return <article className="bf-agenda-slot" key={slot.id}><div className="bf-agenda-time"><strong>{String(slot.hora_inicio).slice(0,5)}</strong><span>{String(slot.hora_fin).slice(0,5)}</span></div><div className="bf-agenda-track"><i className={available?'available':'reserved'}/></div><div className="bf-agenda-slot-info"><strong>{available?'Horario disponible':status==='RESERVADO'?'Horario reservado':status==='BLOQUEADO'?'Horario bloqueado':status}</strong><span>{available?'Puedes recibir una reserva en este horario':'Este bloque está protegido por su estado actual'}</span></div><div className="bf-agenda-slot-actions">{available&&<><button type="button" className="bf-button bf-button-quiet" onClick={()=>editSlot(slot)}>Editar</button><button type="button" className="bf-button bf-button-danger" disabled={busyId===slot.id} onClick={()=>removeSlot(slot)}>{busyId===slot.id?'…':'Eliminar'}</button></>}</div></article>})}</div>}
  </section>
  <section className="bf-calendar-form-card" id="availability-form">
   <div className="bf-calendar-form-heading"><div><span className="bf-calendar-eyebrow">{editingId?'EDITAR BLOQUE':'CONFIGURAR DISPONIBILIDAD'}</span><h2>{editingId?'Ajustar horario':'Añadir un horario'}</h2><p>Los cambios se guardan en tu agenda y la disponibilidad real se valida en el servidor.</p></div>{editingId&&<button className="bf-button bf-button-quiet" type="button" onClick={resetForm}>Cancelar edición</button>}</div>
   <form onSubmit={submit} className="bf-availability-form">
    <label>Fecha<input type="date" min={today} value={selectedDate} onChange={e=>{setSelectedDate(e.target.value);resetForm()}} required/></label>
    <label>Desde<input type="time" value={start} onChange={e=>setStart(e.target.value)} required/></label>
    <label>Hasta<input type="time" value={end} onChange={e=>setEnd(e.target.value)} required/></label>
    <button className="bf-button bf-button-primary" disabled={!profileId||isPast||saving}>{saving?'Guardando…':editingId?'Guardar cambios':'Añadir horario'}</button>
   </form>
   <p className="bf-calendar-note"><span aria-hidden="true">ⓘ</span> Para evitar solapamientos, el servidor comprueba la disponibilidad antes de guardar. Los días sin bloques disponibles permanecen cerrados a nuevas reservas.</p>
  </section>
 </div>
}
