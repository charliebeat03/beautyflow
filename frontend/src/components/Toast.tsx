import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

type ToastKind = 'success'|'error'|'info';
type Toast = { id: number; kind: ToastKind; message: string };
const ToastContext = createContext<{show:(message:string, kind?:ToastKind)=>void}>({show:()=>{}});

export function ToastProvider({children}:{children:React.ReactNode}) {
  const [items,setItems] = useState<Toast[]>([]);
  const show = useCallback((message:string, kind:ToastKind='info') => {
    const id = Date.now()+Math.random();
    setItems(v=>[...v,{id,kind,message}].slice(-3));
    window.setTimeout(()=>setItems(v=>v.filter(t=>t.id!==id)), 3200);
  },[]);
  const value = useMemo(()=>({show}),[show]);
  return <ToastContext.Provider value={value}>{children}<div className="toast-stack" aria-live="polite">{items.map(t=><div key={t.id} className={`toast toast-${t.kind}`}><span className="toast-icon"><Icon name={t.kind==='success'?'check':t.kind==='error'?'close':'sparkles'} size={16}/></span>{t.message}</div>)}</div></ToastContext.Provider>;
}

function Icon({name,size}:{name:'check'|'close'|'sparkles';size:number}) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={name==='check'?'m5 12 4 4L19 6':name==='close'?'m6 6 12 12M18 6 6 18':'m12 3 1.2 4.8L18 9l-4.8 1.2L12 15l-1.2-4.8L6 9l4.8-1.2z'}/></svg>
}
export const useToast = () => useContext(ToastContext);
