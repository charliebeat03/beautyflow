import React,{useCallback,useEffect,useState} from 'react';
import Icon from '../../components/Icon';
import Avatar from '../../components/Avatar';
import {getMe,getRatings,getProfessionalStats} from '../../api';
import PageHeader from '../../components/ui/PageHeader';
import StatePanel from '../../components/ui/StatePanel';

type Rating={id:string;puntuacion:number;comentario?:string;cliente_id:string;nombre?:string;apellido?:string;foto_perfil?:string;created_at:string};
type Stats={total_ratings:number;average_rating:number;five_star:number;four_star:number;three_star:number;two_star:number;one_star:number};
const emptyStats:Stats={total_ratings:0,average_rating:0,five_star:0,four_star:0,three_star:0,two_star:0,one_star:0};

export default function RatingsView(){
 const [ratings,setRatings]=useState<Rating[]>([]);
 const [stats,setStats]=useState<Stats>(emptyStats);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 const load=useCallback(async()=>{
  setLoading(true);setError('');
  try{
   const me=await getMe();
   const professionalId=me?.data?.user?.id;
   if(!professionalId)throw new Error('No pudimos identificar tu cuenta profesional.');
   const [ratingsData,statsData]=await Promise.all([getRatings(professionalId),getProfessionalStats(professionalId)]);
   const rows=Array.isArray(ratingsData)?ratingsData:ratingsData?.ratings||ratingsData?.data?.ratings||[];
   setRatings(rows);
   setStats(statsData?.stats||statsData?.data||statsData||emptyStats);
  }catch(e:any){setError(e?.message||'No se pudieron cargar las valoraciones')}
  finally{setLoading(false)}
 },[]);
 useEffect(()=>{void load()},[load]);
 return <div className="bf-page bf-ratings-page">
  <PageHeader eyebrow="REPUTACIÓN" title="Valoraciones" description="Opiniones que tus clientas han compartido después de sus citas." action={{label:"Actualizar",onClick:load,variant:"secondary"}}/>
  {loading?<StatePanel kind="loading" title="Cargando valoraciones"/>:error?<StatePanel kind="error" title="No pudimos cargar las valoraciones" description={error} actionLabel="Reintentar" onAction={load}/>:<>
   <section className="bf-rating-overview"><div className="bf-rating-score"><strong>{Number(stats.average_rating||0).toFixed(1)}</strong><span aria-label={Math.round(Number(stats.average_rating||0))+' de 5 estrellas'}>{Array.from({length:5},(_,i)=><span key={i} style={{color:i<Math.round(Number(stats.average_rating||0))?'#D69B35':'var(--line)'}}><Icon name="star" size={17}/></span>)}</span><small>{Number(stats.total_ratings||ratings.length)} valoraciones</small></div><div className="bf-rating-bars">{([5,4,3,2,1] as const).map(star=>{const count=Number((stats as any)[({5:'five_star',4:'four_star',3:'three_star',2:'two_star',1:'one_star'} as any)[star]]||0);const total=Math.max(1,Number(stats.total_ratings||ratings.length));return <div key={star}><span>{star} <span style={{color:'#D69B35'}}><Icon name="star" size={12}/></span></span><i><b style={{width:Math.min(100,count/total*100)+'%'}}/></i><small>{count}</small></div>})}</div></section>
   {ratings.length===0?<StatePanel title="Todavía no tienes valoraciones" description="Cuando tus clientas compartan su experiencia después de una cita, aparecerá aquí."/>:<div className="bf-rating-list">{ratings.map(r=><article className="bf-rating-card" key={r.id}><div className="bf-rating-author"><Avatar initials={[r.nombre,r.apellido].filter((x):x is string=>Boolean(x)).map(x=>x[0]).join('').toUpperCase()||'BF'} alt={[r.nombre,r.apellido].filter(Boolean).join(' ')||'Clienta'} src={r.foto_perfil}/><div><strong>{[r.nombre,r.apellido].filter(Boolean).join(' ')||'Clienta'}</strong><time>{new Intl.DateTimeFormat('es-CU',{dateStyle:'medium'}).format(new Date(r.created_at))}</time></div><span className="bf-rating-stars">{Array.from({length:5},(_,i)=><span key={i} style={{color:i<r.puntuacion?'#D69B35':'var(--line)'}}><Icon name="star" size={13}/></span>)}</span></div>{r.comentario&&<p>{r.comentario}</p>}</article>)}</div>}
  </>}
 </div>;
}
