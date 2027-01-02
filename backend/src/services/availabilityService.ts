import { query, withTransaction } from '../db/index';
import {runWithDbContext} from '../db/context';

export async function createAvailability(data: any) {
  return withTransaction(async (client) => {
    // Serialize schedule creation for this professional and date to prevent concurrent overlaps.
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1::text), hashtext($2::text))', [data.perfil_id, data.fecha]);
    const overlap = await client.query(
      `SELECT id FROM disponibilidad
       WHERE perfil_id = $1 AND fecha = $2
         AND hora_inicio < $4 AND hora_fin > $3
       LIMIT 1`,
      [data.perfil_id, data.fecha, data.hora_inicio, data.hora_fin]
    );
    if (overlap.rows[0]) throw new Error('El horario se solapa con otro horario existente');
    const res = await client.query(
      `INSERT INTO disponibilidad (perfil_id, fecha, hora_inicio, hora_fin, estado, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,now(),now()) RETURNING *`,
      [data.perfil_id, data.fecha, data.hora_inicio, data.hora_fin, data.estado || 'DISPONIBLE']
    );
    return res.rows[0];
  });
}

export async function getAvailabilityById(id: string) {
  const res = await query('SELECT * FROM disponibilidad WHERE id = $1 LIMIT 1', [id]);
  return res.rows[0];
}

const allowedUpdateKeys = new Set(['fecha','hora_inicio','hora_fin','estado']);
export async function updateAvailability(id: string, updates: any) {
  const safeUpdates: Record<string, unknown> = {};
  for (const key of Object.keys(updates)) if (allowedUpdateKeys.has(key)) safeUpdates[key] = updates[key];
  if (!Object.keys(safeUpdates).length) return getAvailabilityById(id);

  return withTransaction(async (client) => {
    // Serialize edits against bookings and other edits of the same slot.
    const currentResult = await client.query(
      'SELECT * FROM disponibilidad WHERE id = $1 FOR UPDATE',
      [id]
    );
    const current = currentResult.rows[0];
    if (!current) return null;
    if (current.estado === 'RESERVADO') throw new Error('No puedes modificar un horario reservado');

    const next = { ...current, ...safeUpdates };
    // Use the same per-profile/day lock as creation so edits cannot race new slots.
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1::text), hashtext($2::text))', [current.perfil_id, next.fecha]);
    if (String(next.hora_inicio) >= String(next.hora_fin)) {
      throw new Error('La hora de fin debe ser posterior a la hora de inicio');
    }

    const overlap = await client.query(
      `SELECT id FROM disponibilidad
       WHERE perfil_id = $1 AND id <> $2 AND fecha = $3
         AND hora_inicio < $5 AND hora_fin > $4
       LIMIT 1`,
      [current.perfil_id, id, next.fecha, next.hora_inicio, next.hora_fin]
    );
    if (overlap.rows[0]) throw new Error('El horario se solapa con otro horario existente');

    const fields: string[] = [];
    const values: any[] = [];
    let idx = 1;
    for (const [key, value] of Object.entries(safeUpdates)) {
      fields.push(`${key} = $${idx++}`);
      values.push(value);
    }
    values.push(id);
    const updated = await client.query(
      `UPDATE disponibilidad SET ${fields.join(', ')}, updated_at = now()
       WHERE id = $${idx} AND estado <> 'RESERVADO' RETURNING *`,
      values
    );
    if (!updated.rows[0]) throw new Error('No puedes modificar un horario reservado');
    return updated.rows[0];
  });
}

export async function deleteAvailability(id: string) {
  const res = await query('DELETE FROM disponibilidad WHERE id = $1 AND estado <> \'RESERVADO\'', [id]);
  return (res.rowCount ?? 0) > 0;
}

async function materializeRecurringSlots(perfilId:string,fromDate:string,toDate:string,owner=false){
 const templates=await query('SELECT dia_semana,hora_inicio,hora_fin,duracion_slot_minutos FROM disponibilidad_semanal WHERE perfil_id=$1 AND activo=true ORDER BY dia_semana,hora_inicio',[perfilId]);
 if(!templates.rows.length)return;
 const exceptions=await query('SELECT fecha::text,tipo,hora_inicio,hora_fin FROM excepciones_disponibilidad WHERE perfil_id=$1 AND fecha BETWEEN $2 AND $3',[perfilId,fromDate,toDate]);
 const exceptionMap=new Map(exceptions.rows.map((x:any)=>[String(x.fecha),x]));
 const start=new Date(fromDate+'T12:00:00Z'),end=new Date(toDate+'T12:00:00Z');
 await runWithDbContext({system:true,role:'SYSTEM'},()=>withTransaction(async client=>{
  for(let cursor=new Date(start);cursor<=end;cursor.setUTCDate(cursor.getUTCDate()+1)){
   const date=cursor.toISOString().slice(0,10),weekday=cursor.getUTCDay(),exception:any=exceptionMap.get(date);
   if(exception?.tipo==='DIA_LIBRE')continue;
   const dayTemplates=templates.rows.filter((x:any)=>Number(x.dia_semana)===weekday);
   let ranges=dayTemplates;
   if(exception?.tipo==='HORARIO_ESPECIAL')ranges=[{hora_inicio:exception.hora_inicio,hora_fin:exception.hora_fin,duracion_slot_minutos:60}];
   if(!ranges.length)continue;
   await client.query('SELECT pg_advisory_xact_lock(hashtext($1::text),hashtext($2::text))',[perfilId,date]);
   for(const item of ranges){
    const startTime=String(item.hora_inicio).slice(0,5),endTime=String(item.hora_fin).slice(0,5),step=Number(item.duracion_slot_minutos)||60;
    const toMinutes=(v:string)=>Number(v.slice(0,2))*60+Number(v.slice(3,5));
    const toTime=(v:number)=>String(Math.floor(v/60)).padStart(2,'0')+':'+String(v%60).padStart(2,'0');
    for(let minute=toMinutes(startTime);minute+step<=toMinutes(endTime);minute+=step){
     const slotStart=toTime(minute),slotEnd=toTime(minute+step);
     const overlap=await client.query('SELECT id FROM disponibilidad WHERE perfil_id=$1 AND fecha=$2 AND hora_inicio<$4 AND hora_fin>$3 LIMIT 1',[perfilId,date,slotStart,slotEnd]);
     if(overlap.rows[0])continue;
     await client.query("INSERT INTO disponibilidad(perfil_id,fecha,hora_inicio,hora_fin,estado,origen,created_at,updated_at) VALUES($1,$2,$3,$4,'DISPONIBLE','RECURRENTE',now(),now())",[perfilId,date,slotStart,slotEnd]);
    }
   }
  }
 }));
}

export async function getAvailabilityByProfile(perfil_id:string,fecha?:string){
 const start=fecha||new Date().toISOString().slice(0,10);
 const end=fecha||(()=>{const d=new Date(start+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+45);return d.toISOString().slice(0,10)})();
 await materializeRecurringSlots(perfil_id,start,end,false);
 const params:any[]=[perfil_id];let where="WHERE d.perfil_id=$1 AND p.visible=true AND p.estado_publicacion='PUBLICADO'";
 if(fecha){params.push(fecha);where+=' AND d.fecha=$2'}
 const result=await query('SELECT d.* FROM disponibilidad d JOIN perfiles_profesionales p ON p.id=d.perfil_id '+where+' ORDER BY d.fecha,d.hora_inicio',params);
 return result.rows;
}

export async function getAvailabilityByProfileForOwner(perfil_id:string,fecha?:string){
 const start=fecha||new Date().toISOString().slice(0,10);
 const end=fecha||(()=>{const d=new Date(start+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+45);return d.toISOString().slice(0,10)})();
 await materializeRecurringSlots(perfil_id,start,end,true);
 const params:any[]=[perfil_id];let where='WHERE d.perfil_id=$1';
 if(fecha){params.push(fecha);where+=' AND d.fecha=$2'}
 const result=await query('SELECT d.* FROM disponibilidad d '+where+' ORDER BY d.fecha,d.hora_inicio',params);
 return result.rows;
}

export async function listWeeklySchedule(perfilId:string){
 const result=await query('SELECT * FROM disponibilidad_semanal WHERE perfil_id=$1 ORDER BY dia_semana,hora_inicio',[perfilId]);
 return result.rows;
}
export async function saveWeeklySchedule(perfilId:string,entries:Array<{dia_semana:number;hora_inicio:string;hora_fin:string;duracion_slot_minutos:number}>){
 return withTransaction(async client=>{
  await client.query('SELECT pg_advisory_xact_lock(hashtext($1::text),hashtext($2::text))',[perfilId,'weekly-template']);
  const future=await client.query("SELECT count(*)::int AS total FROM disponibilidad WHERE perfil_id=$1 AND estado='RESERVADO' AND fecha>=CURRENT_DATE",[perfilId]);
  await client.query("DELETE FROM disponibilidad WHERE perfil_id=$1 AND origen='RECURRENTE' AND estado='DISPONIBLE' AND fecha>=CURRENT_DATE",[perfilId]);
  await client.query('DELETE FROM disponibilidad_semanal WHERE perfil_id=$1',[perfilId]);
  for(const entry of entries){
   if(entry.dia_semana<0||entry.dia_semana>6||entry.hora_inicio>=entry.hora_fin||entry.duracion_slot_minutos<15||entry.duracion_slot_minutos>240)throw new Error('Hay un horario semanal no válido.');
   await client.query('INSERT INTO disponibilidad_semanal(perfil_id,dia_semana,hora_inicio,hora_fin,duracion_slot_minutos,activo,created_at,updated_at) VALUES($1,$2,$3,$4,$5,true,now(),now())',[perfilId,entry.dia_semana,entry.hora_inicio,entry.hora_fin,entry.duracion_slot_minutos]);
  }
  return {saved:entries.length,reservationsProtected:future.rows[0]?.total||0};
 });
}
export async function addDayOff(perfilId:string,fecha:string,nota?:string){
 return withTransaction(async client=>{
  await client.query('SELECT pg_advisory_xact_lock(hashtext($1::text),hashtext($2::text))',[perfilId,fecha]);
  const reserved=await client.query("SELECT id FROM disponibilidad WHERE perfil_id=$1 AND fecha=$2 AND estado='RESERVADO' LIMIT 1",[perfilId,fecha]);
  if(reserved.rows[0])throw new Error('No puedes marcar un día libre que ya tiene reservas. Gestiona primero esas reservas.');
  await client.query("DELETE FROM disponibilidad WHERE perfil_id=$1 AND fecha=$2 AND estado='DISPONIBLE'",[perfilId,fecha]);
  const result=await client.query("INSERT INTO excepciones_disponibilidad(perfil_id,fecha,tipo,nota,created_at,updated_at) VALUES($1,$2,'DIA_LIBRE',$3,now(),now()) ON CONFLICT(perfil_id,fecha) DO UPDATE SET tipo='DIA_LIBRE',hora_inicio=NULL,hora_fin=NULL,nota=EXCLUDED.nota,updated_at=now() RETURNING *",[perfilId,fecha,nota||null]);
  return result.rows[0];
 });
}
export async function removeDayOff(perfilId:string,fecha:string){
 await query("DELETE FROM excepciones_disponibilidad WHERE perfil_id=$1 AND fecha=$2 AND tipo='DIA_LIBRE'",[perfilId,fecha]);
}
