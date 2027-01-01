import React from 'react';
import PageHeader from '../components/ui/PageHeader';

export default function NotFound(){
 return <main className="bf-page bf-not-found" role="main">
  <span className="bf-eyebrow">404 · PÁGINA NO ENCONTRADA</span>
  <PageHeader title="Este rincón todavía no existe" description="El enlace puede haber cambiado o la dirección no es correcta. Vuelve al inicio y continúa explorando BeautyFlow."/>
  <a className="bf-button bf-button-primary" href="#/">Volver al inicio</a>
 </main>;
}
