import React,{useEffect,useState} from 'react';
import {getServiceById} from '../../api';
import PageHeader from '../../components/ui/PageHeader';
import StatePanel from '../../components/ui/StatePanel';

export default function ServiceDetail({id}:{id?:string}){
 const [service,setService]=useState<any>(null);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 useEffect(()=>{let active=true;if(!id){setError('El enlace no incluye un servicio válido.');setLoading(false);return()=>{active=false}}setLoading(true);getServiceById(id).then((r:any)=>{if(active){const item=r?.data||r;if(!item?.id)throw new Error('No encontramos ese servicio.');setService(item)}}).catch((e:any)=>{if(active)setError(e?.message||'No se pudo cargar el servicio')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[id]);
 if(loading)return <div className="bf-page"><StatePanel kind="loading" title="Cargando servicio"/></div>;
 if(error||!service)return <div className="bf-page"><StatePanel kind="error" title="No pudimos abrir este servicio" description={error||'El servicio no está disponible.'} actionLabel="Volver al directorio" onAction={()=>window.location.hash='#/directory'}/></div>;
 return <div className="bf-page"><PageHeader eyebrow="DETALLE DEL SERVICIO" title={service.nombre} description={service.descripcion||'Servicio profesional de belleza.'}/><section className="bf-service-detail-card"><strong>{Number(service.precio_base||0).toLocaleString('es-CU')} CUP</strong><span>{service.duracion_minutos||'Duración a consultar'} {service.duracion_minutos?'min':''}</span><a className="bf-button bf-button-primary" href={service.perfil_id?'#/profile/'+service.perfil_id:'#/directory'}>Ver profesional</a></section></div>;
}
