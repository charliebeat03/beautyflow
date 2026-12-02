import React,{useEffect,useState} from 'react';
import {getProvincias,getMunicipios,getCategorias,searchProfessionals,addFavorite,removeFavorite} from '../../api';
import {useToast} from '../../components/Toast';
import PageHeader from '../../components/ui/PageHeader';
import StatePanel from '../../components/ui/StatePanel';
import defaultUser from '../../assets/defaults/default-user.jpg';

type Filters={provincia_id?:string;municipio_id?:string;categoria_id?:string};
type Professional={id:string;slug?:string;nombre_negocio?:string;nombre?:string;apellido?:string;descripcion?:string;ubicacion?:string;municipio_nombre?:string;provincia_nombre?:string;categoria_nombre?:string;foto_portada?:string;foto_perfil?:string;rating?:number|string};

export default function DirectorySearch(){
 const [professionals,setProfessionals]=useState<Professional[]>([]);
 const [provincias,setProvincias]=useState<any[]>([]);
 const [municipios,setMunicipios]=useState<any[]>([]);
 const [categorias,setCategorias]=useState<any[]>([]);
 const [filters,setFilters]=useState<Filters>({});
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 const [total,setTotal]=useState(0);
 const [favorites,setFavorites]=useState<Set<string>>(new Set());
 const {show}=useToast();

 useEffect(()=>{let active=true;(async()=>{try{const [p,c]=await Promise.all([getProvincias(),getCategorias()]);if(!active)return;setProvincias(Array.isArray(p)?p:p?.provincias||[]);setCategorias(Array.isArray(c)?c:c?.categorias||[])}catch(e:any){if(active)setError(e.message||'No se pudieron cargar los filtros')}})();return()=>{active=false}},[]);
 useEffect(()=>{let active=true;setLoading(true);setError('');searchProfessionals({...filters,limit:24}).then((r:any)=>{if(!active)return;const list=r?.professionals||r?.profesionales||[];setProfessionals(list);setTotal(Number(r?.total??list.length))}).catch((e:any)=>{if(active){setProfessionals([]);setError(e.message||'No se pudo completar la búsqueda')}}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[filters]);

 async function changeProvince(value:string){setFilters(v=>({...v,provincia_id:value||undefined,municipio_id:undefined}));setMunicipios([]);if(value){try{const r=await getMunicipios(value);setMunicipios(Array.isArray(r)?r:r?.municipios||[])}catch(e:any){show(e.message||'No se pudieron cargar los municipios','error')}}}
 async function toggleFavorite(id:string){try{if(favorites.has(id)){await removeFavorite(id);setFavorites(v=>{const n=new Set(v);n.delete(id);return n});show('Se quitó de favoritos','success')}else{await addFavorite(id);setFavorites(v=>new Set(v).add(id));show('Profesional guardada en favoritos','success')}}catch(e:any){show(e.message||'Inicia sesión para guardar favoritos','error')}}
 function openProfile(p:Professional){window.location.hash=p.slug?'#/pro/'+encodeURIComponent(p.slug):'#/profile/'+p.id}
 function clearFilters(){setFilters({});setMunicipios([])}

 return <div className="bf-page">
  <PageHeader eyebrow="DESCUBRIR" title="Encuentra tu profesional" description="Explora perfiles, servicios y trabajos de profesionales de belleza."/>
  <section className="bf-filter-panel" aria-label="Filtros del directorio">
   <div className="bf-filter-title"><div><strong>Filtrar resultados</strong><span>{total} perfiles encontrados</span></div><button type="button" className="bf-text-button" onClick={clearFilters}>Limpiar filtros</button></div>
   <div className="bf-filter-grid">
    <label className="bf-field"><span>Provincia</span><select value={filters.provincia_id||''} onChange={e=>changeProvince(e.target.value)}><option value="">Todas las provincias</option>{provincias.map(p=><option key={p.id} value={p.id}>{p.nombre}</option>)}</select></label>
    <label className="bf-field"><span>Municipio</span><select value={filters.municipio_id||''} disabled={!filters.provincia_id} onChange={e=>setFilters(v=>({...v,municipio_id:e.target.value||undefined}))}><option value="">Todos los municipios</option>{municipios.map(m=><option key={m.id} value={m.id}>{m.nombre}</option>)}</select></label>
    <label className="bf-field"><span>Especialidad</span><select value={filters.categoria_id||''} onChange={e=>setFilters(v=>({...v,categoria_id:e.target.value||undefined}))}><option value="">Todas las categorías</option>{categorias.map(c=><option key={c.id} value={c.id}>{c.nombre}</option>)}</select></label>
   </div>
  </section>
  {error&&!loading?<StatePanel kind="error" title="No pudimos cargar el directorio" description={error} actionLabel="Reintentar" onAction={()=>setFilters(v=>({...v}))}/>:loading?<div className="bf-professional-grid">{[1,2,3,4,5,6].map(x=><div className="bf-professional-skeleton" key={x}><div/><span/><span/></div>)}</div>:professionals.length===0?<StatePanel title="Aún no hay resultados" description="Prueba con otra provincia o elimina algunos filtros para descubrir más profesionales." actionLabel="Limpiar filtros" onAction={clearFilters}/>:<div className="bf-results">
   <div className="bf-results-heading"><h2>Profesionales disponibles</h2><span>{total} resultados</span></div>
   <div className="bf-professional-grid">{professionals.map(p=><article className="bf-professional-card" key={p.id}>
    <button className="bf-favorite" type="button" aria-label={favorites.has(p.id)?'Quitar de favoritos':'Guardar en favoritos'} onClick={()=>toggleFavorite(p.id)}>{favorites.has(p.id)?'♥':'♡'}</button>
    <button className="bf-profile-cover" type="button" onClick={()=>openProfile(p)} style={{backgroundImage:p.foto_portada?'url('+p.foto_portada+')':undefined}} aria-label={'Ver perfil de '+(p.nombre_negocio||'profesional')}/>
    <div className="bf-professional-body"><div className="bf-professional-title"><img src={p.foto_perfil||defaultUser} alt=""/><div><h3>{p.nombre_negocio||'Profesional de belleza'}</h3><span>{[p.nombre,p.apellido].filter(Boolean).join(' ')}</span></div></div>
     <p className="bf-professional-description">{p.descripcion||'Descubre sus servicios y trabajos publicados.'}</p>
     <div className="bf-professional-meta"><span>⌖ {[p.municipio_nombre,p.provincia_nombre].filter(Boolean).join(', ')||p.ubicacion||'Cuba'}</span>{p.rating&&<span>★ {p.rating}</span>}</div>
     <button type="button" className="bf-button bf-button-primary bf-button-full" onClick={()=>openProfile(p)}>Ver perfil</button>
    </div>
   </article>)}</div>
  </div>}
 </div>;
}
