import React from 'react';

type Action = { label:string; onClick?:()=>void; href?:string; variant?:'primary'|'secondary' };
type Props = { eyebrow?:string; title:string; description?:string; action?:Action; children?:React.ReactNode };

export default function PageHeader({eyebrow,title,description,action,children}:Props){
  return <header className="bf-page-header">
    <div className="bf-page-heading">
      {eyebrow&&<span className="bf-eyebrow">{eyebrow}</span>}
      <h1>{title}</h1>
      {description&&<p>{description}</p>}
    </div>
    {(action||children)&&<div className="bf-page-actions">{children}{action&&(action.href?<a className={`bf-button bf-button-${action.variant||'primary'}`} href={action.href}>{action.label}</a>:<button type="button" className={`bf-button bf-button-${action.variant||'primary'}`} onClick={action.onClick}>{action.label}</button>)}</div>}
  </header>;
}
