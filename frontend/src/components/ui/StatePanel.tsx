import React from 'react';

type Props={kind?:'loading'|'empty'|'error'|'success';title:string;description?:string;actionLabel?:string;onAction?:()=>void};
export default function StatePanel({kind='empty',title,description,actionLabel,onAction}:Props){
  return <section className={`bf-state-panel bf-state-${kind}`} role={kind==='error'?'alert':'status'}>
    <span className="bf-state-symbol" aria-hidden="true">{kind==='loading'?'…':kind==='error'?'!':kind==='success'?'✓':'✦'}</span>
    <h2>{title}</h2>{description&&<p>{description}</p>}
    {actionLabel&&onAction&&<button className="bf-button bf-button-secondary" onClick={onAction}>{actionLabel}</button>}
  </section>;
}
