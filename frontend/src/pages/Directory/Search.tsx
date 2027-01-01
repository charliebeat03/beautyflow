import React,{useEffect,useMemo,useState} from 'react';
import {getProvincias,getMunicipios,getCategorias,searchProfessionals,addFavorite,removeFavorite} from '../../api';
import {useToast} from '../../components/Toast';
import PageHeader from '../../components/ui/PageHeader';
import StatePanel from '../../components/ui/StatePanel';
import defaultUser from '../../assets/defaults/default-user.jpg';
import Icon from '../../components/Icon';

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
 const [sheetOpen,setSheetOpen]=useState(false);
 const {show}=useToast();
 const hasFilters=Boolean(filters.provincia_id||filters.municipio_id||filters.categoria_id);

 useEffect(()=>{let active=true;(async()=>{try{const [p,c]=await Promise.all([getProvincias(),getCategorias()]);if(!active)return;setProvincias(Array.isArray(p)?p:p?.provincias||p?.data?.provincias||[]);setCategorias(Array.isArray(c)?c:c?.categorias||c?.data?.categorias||[])}catch(e:any){if(active)setError(e.message||'No se pudieron cargar los filtros')}})();return()=>{active=false}},[]);
 useEffect(()=>{let active=true;setLoading(true);setError('');searchProfessionals({...filters,limit:24}).then((r:any)=>{if(!active)return;const list=r?.professionals||r?.profesionales||r?.data?.professionals||[];setProfessionals(list);setTotal(Number(r?.total??r?.data?.total??list.length))}).catch((e:any)=>{if(active){setProfessionals([]);setTotal(0);setError(e.message||'No se pudo completar la búsqueda')}}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[filters]);
 async function changeProvince(value:string){setFilters(v=>({...v,provincia_id:value||undefined,municipio_id:undefined}));setMunicipios([]);if(value){try{const r=await getMunicipios(value);setMunicipios(Array.isArray(r)?r:r?.municipios||r?.data?.municipios||[])}catch(e:any){show(e.message||'No se pudieron cargar los municipios','error')}}}
 async function toggleFavorite(id:string){try{if(favorites.has(id)){await removeFavorite(id);setFavorites(v=>{const n=new Set(v);n.delete(id);return n});show('Se quitó de favoritos','success')}else{await addFavorite(id);setFavorites(v=>new Set(v).add(id));show('Profesional guardada en favoritos','success')}}catch(e:any){show(e.message||'Inicia sesión para guardar favoritos','error')}}
 function openProfile(p:Professional){window.location.hash=p.slug?'#/pro/'+encodeURIComponent(p.slug):'#/profile/'+p.id}
 function clearFilters(){setFilters({});setMunicipios([])}
 const chips=useMemo(()=>[
  filters.provincia_id?{key:'provincia_id',label:provincias.find(x=>x.id===filters.provincia_id)?.nombre||'Provincia'}:null,
  filters.municipio_id?{key:'municipio_id',label:municipios.find(x=>x.id===filters.municipio_id)?.nombre||'Municipio'}:null,
  filters.categoria_id?{key:'categoria_id',label:categorias.find(x=>x.id===filters.categoria_id)?.nombre||'Especialidad'}:null
 ].filter(Boolean) as {key:keyof Filters;label:string}[],[filters,provincias,municipios,categorias]);

 return <div className="bf-page">
  <PageHeader eyebrow="DESCUBRIR" title="Encuentra tu profesional" description="Explora perfiles, servicios y trabajos de profesionales de belleza."/>
  <section className="bf-directory-toolbar" aria-label="Controles del directorio">
   <button type="button" className="bf-button bf-button-secondary bf-directory-filter-trigger" onClick={()=>setSheetOpen(true)} aria-haspopup="dialog"><Icon name="search" size={16}/> Filtros {chips.length>0&&<span className="bf-filter-count">{chips.length}</span>}</button>
   <span className="bf-directory-count" aria-live="polite">{loading?'Buscando…':total+' perfiles encontrados'}</span>
  </section>
  {chips.length>0&&<div className="bf-active-filter-chips" aria-label="Filtros activos">{chips.map(chip=><button key={chip.key} type="button" onClick={()=>setFilters(v=>({...v,[chip.key]:undefined,...(chip.key==='provincia_id'?{municipio_id:undefined}:{})}))}>{chip.label}<Icon name="close" size={13}/></button>)}<button type="button" className="bf-clear-chips" onClick={clearFilters}>Limpiar todo</button></div>}
  {sheetOpen&&<div className="bf-sheet-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setSheetOpen(false)}}><section className="bf-filter-sheet" role="dialog" aria-modal="true" aria-labelledby="bf-filter-sheet-title"><header><div><span className="bf-eyebrow">DIRECTORIO</span><h2 id="bf-filter-sheet-title">Filtrar resultados</h2></div><button type="button" className="bf-icon-control" aria-label="Cerrar filtros" onClick={()=>setSheetOpen(false)}><Icon name="close" size={18}/></button></header>
   <label className="bf-field"><span>Provincia</span><select value={filters.provincia_id||''} onChange={e=>changeProvince(e.target.value)}><option value="">Todas las provincias</option>{provincias.map(p=><option key={p.id} value={p.id}>{p.nombre}</option>)}</select></label>
   <label className="bf-field"><span>Municipio</span><select value={filters.municipio_id||''} disabled={!filters.provincia_id} onChange={e=>setFilters(v=>({...v,municipio_id:e.target.value||undefined}))}><option value="">{filters.provincia_id?'Todos los municipios':'Elige primero una provincia'}</option>{municipios.map(m=><option key={m.id} value={m.id}>{m.nombre}</option>)}</select></label>
   <label className="bf-field"><span>Especialidad</span><select value={filters.categoria_id||''} onChange={e=>setFilters(v=>({...v,categoria_id:e.target.value||undefined}))}><option value="">Todas las especialidades</option>{categorias.map(c=><option key={c.id} value={c.id}>{c.nombre}</option>)}</select></label>
   <footer><button type="button" className="bf-button bf-button-secondary" onClick={clearFilters}>Limpiar filtros</button><button type="button" className="bf-button bf-button-primary" onClick={()=>setSheetOpen(false)}>Ver {total} resultados</button></footer>
  </section></div>}
  {error&&!loading?<StatePanel kind="error" title="No pudimos cargar el directorio" description={error} actionLabel="Reintentar" onAction={()=>setFilters(v=>({...v}))}/>:loading?<div className="bf-professional-grid">{[1,2,3,4,5,6].map(x=><div className="bf-professional-skeleton" key={x}><div/><span/><span/></div>)}</div>:professionals.length===0?<StatePanel title={hasFilters?'No encontramos profesionales con esos filtros':'Aún no hay profesionales publicados'} description={hasFilters?'Prueba con otra provincia, municipio o especialidad.':'Todavía no hay perfiles visibles en el directorio. Vuelve más tarde para descubrir nuevas profesionales.'} actionLabel={hasFilters?'Limpiar filtros':undefined} onAction={hasFilters?clearFilters:undefined}/>:<div className="bf-results">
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
