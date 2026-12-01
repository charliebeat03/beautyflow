import React, { useEffect, useState } from 'react';
import Card from '../../components/Card';
import { getServiceById } from '../../api';
export default function ServiceDetail({ id }: { id?: string }) {
  const [service, setService] = useState<any>(null); const [error, setError] = useState('');
  useEffect(() => { if (!id) return; getServiceById(id).then(setService).catch((e: any) => setError(e.message)); }, [id]);
  if (error) return <Card><p>{error}</p></Card>;
  if (!service) return <Card><p>Cargando servicio...</p></Card>;
  return <Card><h2>{service.nombre}</h2><p>{service.descripcion || 'Sin descripción'}</p><p><strong>{Number(service.precio_base || 0).toFixed(2)} CUP</strong></p><p>{service.duracion_minutos || 'Duración no indicada'} min</p></Card>;
}
