import {query} from '../db/index';

export async function listProfessionalClients(professionalId:string,profileId:string){
 const result=await query(
  `SELECT u.id,u.nombre,u.apellido,u.telefono,u.foto_perfil,
    COUNT(DISTINCT r.id)::int AS total_reservas,
    MAX(r.created_at) AS ultima_reserva,
    COALESCE(json_agg(json_build_object('id',n.id,'nota',n.nota,'created_at',n.created_at) ORDER BY n.created_at DESC) FILTER(WHERE n.id IS NOT NULL),'[]'::json) AS notas
   FROM reservas r
   JOIN usuarios u ON u.id=r.cliente_id
   LEFT JOIN notas_clientes n ON n.cliente_id=u.id AND n.perfil_id=$2
   WHERE r.profesional_id=$1 AND r.perfil_id=$2
   GROUP BY u.id
   ORDER BY MAX(r.created_at) DESC NULLS LAST,u.nombre ASC`,
  [professionalId,profileId]
 );
 return result.rows;
}
export async function addClientNote(professionalId:string,profileId:string,clientId:string,note:string){
 const owns=await query('SELECT 1 FROM reservas WHERE profesional_id=$1 AND perfil_id=$2 AND cliente_id=$3 LIMIT 1',[professionalId,profileId,clientId]);
 if(!owns.rows[0])throw new Error('Este cliente todavía no tiene reservas contigo.');
 const result=await query('INSERT INTO notas_clientes(perfil_id,cliente_id,nota,creado_por,created_at,updated_at) VALUES($1,$2,$3,$4,now(),now()) RETURNING *',[profileId,clientId,note.trim(),professionalId]);
 return result.rows[0];
}
export async function deleteClientNote(professionalId:string,profileId:string,noteId:string){
 const result=await query('DELETE FROM notas_clientes n USING perfiles_profesionales p WHERE n.id=$1 AND n.perfil_id=$2 AND p.id=n.perfil_id AND p.usuario_id=$3 RETURNING n.id',[noteId,profileId,professionalId]);
 return result.rows[0];
}
