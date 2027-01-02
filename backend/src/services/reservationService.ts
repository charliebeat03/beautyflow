import { query, withTransaction } from '../db/index';
import { createNotification } from './notificationsService';

export async function createReservation(data: {
  cliente_id: string;
  perfil_id?: string;
  profesional_id?: string;
  servicio_id?: string | null;
  disponibilidad_id: string;
  notas?: string | null;
  foto_referencia?: string | null;
}) {
  const created = await withTransaction(async (client) => {
    // Lock the availability row so concurrent bookings cannot both pass validation.
    const availability = await client.query(
      `SELECT d.*, p.usuario_id AS profesional_id
       FROM disponibilidad d
       JOIN perfiles_profesionales p ON p.id = d.perfil_id
       WHERE d.id = $1 AND p.visible = true AND p.estado_publicacion = 'PUBLICADO' AND ((d.fecha + d.hora_inicio) AT TIME ZONE 'America/Havana') > now()
       FOR UPDATE`,
      [data.disponibilidad_id]
    );
    const slot = availability.rows[0];
    if (!slot) throw new Error('Horario no encontrado');
    if (slot.estado !== 'DISPONIBLE') throw new Error('Ese horario ya no está disponible');
    if (data.perfil_id && data.perfil_id !== slot.perfil_id) throw new Error('El horario no pertenece al perfil seleccionado');
    if (data.profesional_id && data.profesional_id !== slot.profesional_id) throw new Error('Profesional no válido para ese horario');

    if (data.servicio_id) {
      const service = await client.query(
        'SELECT id, duracion_minutos FROM servicios WHERE id = $1 AND perfil_id = $2 AND activo = true LIMIT 1',
        [data.servicio_id, slot.perfil_id]
      );
      if (!service.rows[0]) throw new Error('Servicio no válido para ese perfil');
      const slotMinutes = (new Date(`1970-01-01T${slot.hora_fin}`).getTime() - new Date(`1970-01-01T${slot.hora_inicio}`).getTime()) / 60000;
      if (service.rows[0].duracion_minutos && Number(service.rows[0].duracion_minutos) > slotMinutes) throw new Error('El servicio no cabe en el horario seleccionado');
    }

    const inserted = await client.query(
      `INSERT INTO reservas
       (cliente_id, profesional_id, perfil_id, servicio_id, disponibilidad_id, estado, notas, foto_referencia, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,'PENDIENTE',$6,$7,now(),now())
       RETURNING *`,
      [data.cliente_id, slot.profesional_id, slot.perfil_id, data.servicio_id || null, data.disponibilidad_id, data.notas || null, data.foto_referencia || null]
    );

    await client.query(
      `UPDATE disponibilidad SET estado = 'RESERVADO', updated_at = now() WHERE id = $1`,
      [data.disponibilidad_id]
    );

    return inserted.rows[0];
  });

  (created as any).perfil_id = created.perfil_id;

  // Resolve display details after the reservation transaction has committed.
  // Notification failures must never prevent the booking or suppress the other channel.
  const detailsResult = await query(
    `SELECT cu.nombre AS cliente_nombre, cu.apellido AS cliente_apellido,
            s.nombre AS servicio_nombre, d.fecha, d.hora_inicio, d.hora_fin,
            p.nombre_negocio
     FROM reservas r
     LEFT JOIN usuarios cu ON cu.id = r.cliente_id
     LEFT JOIN servicios s ON s.id = r.servicio_id
     LEFT JOIN disponibilidad d ON d.id = r.disponibilidad_id
     LEFT JOIN perfiles_profesionales p ON p.id = r.perfil_id
     WHERE r.id = $1 LIMIT 1`,
    [created.id]
  ).catch(err => { console.warn('Could not load reservation notification details:', err); return { rows: [] }; });
  const detail = detailsResult.rows[0] || {};
  const clientName = [detail.cliente_nombre, detail.cliente_apellido].filter(Boolean).join(' ') || 'Una clienta';
  const serviceName = detail.servicio_nombre || 'un servicio';
  const dateTime = detail.fecha
    ? new Date(String(detail.fecha).slice(0, 10) + 'T12:00:00').toLocaleDateString('es-CU', { day: 'numeric', month: 'long' }) +
      (detail.hora_inicio ? ' a las ' + String(detail.hora_inicio).slice(0, 5) : '')
    : 'un horario reservado';
  const reservationPayload = {
    reserva_id: created.id,
    disponibilidad_id: created.disponibilidad_id,
    servicio_id: created.servicio_id,
    titulo: 'Nueva reserva',
    mensaje: clientName + ' reservó ' + serviceName + ' para ' + dateTime + '.',
    url: '/#/reservations'
  };

  try {
    await createNotification(created.profesional_id, 'NUEVA_RESERVA', reservationPayload, `reservation:${created.id}:professional`);
  } catch (err) {
    console.warn('Could not persist professional reservation notification:', err);
  }

  const clientPayload = {
    ...reservationPayload,
    titulo: 'Solicitud de reserva recibida',
    mensaje: 'Tu solicitud de ' + serviceName + ' para ' + dateTime + ' fue enviada. Te avisaremos cuando el profesional responda.',
    url: '/#/reservations'
  };
  try {
    await createNotification(created.cliente_id, 'SISTEMA', clientPayload, `reservation:${created.id}:client`);
  } catch (err) {
    console.warn('Could not persist client reservation notification:', err);
  }

  try {
    const io = (global as any).io;
    if (io && created.profesional_id) {
      io.to(`prof_${created.profesional_id}`).emit('reservation_created', created);
      io.to(`profile_${created.perfil_id || ''}`).emit('availability_changed', { disponibilidad_id: created.disponibilidad_id, estado: 'RESERVADO' });
    }
  } catch (err) {
    console.warn('Failed to emit reservation_created via socket.io', err);
  }

  return created;
}

export async function manageProfessionalReservation(id:string,professionalId:string,action:'ACCEPT'|'REJECT'|'RESCHEDULE',reason?:string,newAvailabilityId?:string){
 const updated = await withTransaction(async client=>{
  const currentResult=await client.query('SELECT * FROM reservas WHERE id=$1 AND profesional_id=$2 FOR UPDATE',[id,professionalId]);
  const current=currentResult.rows[0];
  if(!current)throw new Error('Reserva no encontrada.');
  if(action==='RESCHEDULE'&&!['PENDIENTE','CONFIRMADA'].includes(current.estado))throw new Error('Esta reserva ya no puede reprogramarse.');
  if(action!=='RESCHEDULE'&&current.estado!=='PENDIENTE')throw new Error('Esta reserva ya fue procesada.');
  if(action==='ACCEPT'){
   const r=await client.query("UPDATE reservas SET estado='CONFIRMADA',updated_at=now() WHERE id=$1 RETURNING *",[id]);
   return r.rows[0];
  }
  if(action==='REJECT'){
   const r=await client.query("UPDATE reservas SET estado='CANCELADA',cancelled_at=now(),cancelada_por=$2,notas=concat_ws(E'\\n',notas,$3),updated_at=now() WHERE id=$1 RETURNING *",[id,professionalId,reason?('Motivo de rechazo: '+reason):null]);
   if(current.disponibilidad_id)await client.query("UPDATE disponibilidad SET estado='DISPONIBLE',updated_at=now() WHERE id=$1 AND estado='RESERVADO' AND ((fecha+hora_inicio) AT TIME ZONE 'America/Havana')>now()",[current.disponibilidad_id]);
   return r.rows[0];
  }
  if(!newAvailabilityId)throw new Error('Selecciona un nuevo horario.');
  const slotResult=await client.query("SELECT * FROM disponibilidad WHERE id=$1 AND perfil_id=$2 AND estado='DISPONIBLE' AND ((fecha+hora_inicio) AT TIME ZONE 'America/Havana')>now() FOR UPDATE",[newAvailabilityId,current.perfil_id]);
  const slot=slotResult.rows[0];
  if(!slot)throw new Error('El nuevo horario ya no está disponible.');
  const conflict=await client.query("SELECT id FROM reservas WHERE disponibilidad_id=$1 AND estado<>'CANCELADA' AND id<>$2 LIMIT 1",[newAvailabilityId,id]);
  if(conflict.rows[0])throw new Error('El nuevo horario ya está reservado.');
  await client.query("UPDATE disponibilidad SET estado='DISPONIBLE',updated_at=now() WHERE id=$1 AND estado='RESERVADO'",[current.disponibilidad_id]);
  await client.query("UPDATE disponibilidad SET estado='RESERVADO',updated_at=now() WHERE id=$1",[newAvailabilityId]);
  const r=await client.query("UPDATE reservas SET disponibilidad_id=$1,estado='PENDIENTE',notas=concat_ws(E'\\n',notas,'Horario propuesto por el profesional'),updated_at=now() WHERE id=$2 RETURNING *",[newAvailabilityId,id]);
  return r.rows[0];
 });
 const notificationType=action==='REJECT'?'RESERVA_CANCELADA':action==='RESCHEDULE'?'SISTEMA':'RESERVA_CONFIRMADA';
 const message=action==='ACCEPT'?'Tu reserva fue aceptada.':action==='REJECT'?'Tu profesional no puede atender esta reserva.' :'Tu profesional propuso un nuevo horario. Revisa los detalles de la reserva.';
 try{await createNotification(updated.cliente_id,notificationType,{reserva_id:id,titulo:action==='ACCEPT'?'Reserva aceptada':action==='REJECT'?'Reserva rechazada':'Cambio de horario',mensaje:message+(reason?' Motivo: '+reason:''),url:'/#/reservations'},'reservation:'+id+':professional:'+action+':'+updated.updated_at)}catch(err){console.warn('Could not notify client about professional reservation action:',err)}
 return updated;
}

export async function findReservationById(id: string, userId?: string) {
  const params: any[] = [id];
  let where = 'WHERE r.id = $1';
  if (userId) {
    params.push(userId);
    where += ' AND (r.cliente_id = $2 OR r.profesional_id = $2)';
  }
  const res = await query(`SELECT r.* FROM reservas r ${where} LIMIT 1`, params);
  return res.rows[0];
}

export async function listReservationsForUser(userId: string, role: 'CLIENTE' | 'PROFESIONAL') {
  const column = role === 'PROFESIONAL' ? 'profesional_id' : 'cliente_id';
  const res = await query(`
    SELECT r.*, d.fecha, d.hora_inicio, d.hora_fin, s.nombre AS servicio_nombre, s.precio_base, p.nombre_negocio, cu.nombre AS cliente_nombre, cu.apellido AS cliente_apellido
    FROM reservas r
    LEFT JOIN disponibilidad d ON d.id = r.disponibilidad_id
    LEFT JOIN servicios s ON s.id = r.servicio_id
    LEFT JOIN perfiles_profesionales p ON p.id = d.perfil_id
    LEFT JOIN usuarios cu ON cu.id = r.cliente_id
    WHERE r.${column} = $1 ORDER BY r.created_at DESC`, [userId]);
  return res.rows;
}

export async function cancelReservation(id: string, cancelledBy: string) {
  // Keep repeated cancellation requests idempotent: return the existing row,
  // but only notify users and publish events when this call changed its state.
  let cancellationApplied = false;
  let availabilityReleased = false;
  const row = await withTransaction(async (client) => {
    const current = await client.query(
      `SELECT * FROM reservas
       WHERE id = $1 AND (cliente_id = $2 OR profesional_id = $2)
       FOR UPDATE`,
      [id, cancelledBy]
    );
    const reservation = current.rows[0];
    if (!reservation) return null;
    if (reservation.estado === 'CANCELADA') return reservation;
    if (!['CONFIRMADA','PENDIENTE'].includes(reservation.estado)) throw new Error('La reserva ya no puede cancelarse');

    const updated = await client.query(
      `UPDATE reservas
       SET estado = 'CANCELADA', cancelled_at = now(), cancelada_por = $2, updated_at = now()
       WHERE id = $1
       RETURNING *`,
      [id, cancelledBy]
    );

    if (reservation.disponibilidad_id) {
      const released = await client.query(
        `UPDATE disponibilidad
         SET estado = 'DISPONIBLE', updated_at = now()
         WHERE id = $1 AND estado = 'RESERVADO' AND ((fecha + hora_inicio) AT TIME ZONE 'America/Havana') > now()`,
        [reservation.disponibilidad_id]
      );
      availabilityReleased = (released.rowCount ?? 0) > 0;
    }
    cancellationApplied = true;
    return updated.rows[0];
  });

  if (!row || !cancellationApplied) return row;

  if (row.profesional_id && row.cliente_id) {
    const recipient = cancelledBy === row.profesional_id ? row.cliente_id : row.profesional_id;
    try { await createNotification(recipient,'RESERVA_CANCELADA',{reserva_id:row.id,disponibilidad_id:row.disponibilidad_id,cancelada_por:cancelledBy,titulo:'Reserva cancelada',mensaje:'Una reserva ha sido cancelada. El horario vuelve a estar disponible.',url:'/#/reservations'}, `reservation:${row.id}:cancelled:${recipient}`); } catch(err){ console.warn('Could not persist cancellation notification:',err); }
  }
  if (row.perfil_id && availabilityReleased) {
    try {
      const interested = await query(`SELECT DISTINCT r.cliente_id FROM reservas r JOIN disponibilidad d ON d.id=r.disponibilidad_id WHERE r.perfil_id=$1 AND r.estado IN ('CONFIRMADA','PENDIENTE') AND r.cliente_id<>$2 AND r.cliente_id<>$3 AND ((d.fecha+d.hora_inicio) AT TIME ZONE 'America/Havana')>now() LIMIT 20`, [row.perfil_id,cancelledBy,row.profesional_id]);
      for (const item of interested.rows) {
        const payload = {perfil_id:row.perfil_id,disponibilidad_id:row.disponibilidad_id,titulo:'Horario disponible',mensaje:'Se liberó un horario con tu profesional. Puedes consultar la disponibilidad actualizada.',url:'/#/profile/'+row.perfil_id};
        try {
          await createNotification(item.cliente_id,'HORARIO_DISPONIBLE',payload, `availability:${row.disponibilidad_id}:released:${item.cliente_id}`);
        } catch(err) {
          console.warn('Could not persist available-slot notification:',err);
        }
      }
    } catch(err) {
      console.warn('Availability notification recipient lookup failed:',err);
    }
  }
  try {
    const io = (global as any).io;
    if (io && row.profesional_id) {
      io.to(`prof_${row.profesional_id}`).emit('reservation_cancelled', row);
      if (row.perfil_id && availabilityReleased) io.to(`profile_${row.perfil_id}`).emit('availability_changed', { disponibilidad_id: row.disponibilidad_id, estado: 'DISPONIBLE' });
    }
  } catch (err) {
    console.warn('Failed to emit reservation_cancelled via socket.io', err);
  }
  return row;
}
