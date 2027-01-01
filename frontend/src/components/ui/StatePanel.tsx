import React from 'react';
import Icon from '../Icon';

type Props={kind?:'loading'|'empty'|'error'|'success';title:string;description?:string;actionLabel?:string;onAction?:()=>void};
export default function StatePanel({kind='empty',title,description,actionLabel,onAction}:Props){
  const icon=kind==='error'?'close':kind==='success'?'check':'search';
  return <section className={`bf-state-panel bf-state-${kind}`} role={kind==='error'?'alert':'status'} aria-live={kind==='error'?'assertive':'polite'}>
    <span className="bf-state-symbol" aria-hidden="true">{kind==='loading'?<span className="bf-state-spinner"/>:<Icon name={icon} size={22}/>}</span>
    <h2>{title}</h2>{description&&<p>{description}</p>}
    {actionLabel&&onAction&&<button className="bf-button bf-button-secondary" onClick={onAction}>{actionLabel}</button>}
  </section>;
}
