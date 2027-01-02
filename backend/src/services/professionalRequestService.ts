import { query, withTransaction } from '../db/index';
import { toSlug } from '../lib/slug';

export async function createRequest(usuarioId: string, data: {
  categoria_id?: string;
  municipio_id?: string;
  nombre_negocio: string;
  descripcion?: string;
  whatsapp?: string;
}) {
  const existingProfile = await query('SELECT id FROM perfiles_profesionales WHERE usuario_id = $1 LIMIT 1', [usuarioId]);
  if (existingProfile.rows[0]) throw new Error('Ya tienes un perfil profesional');

  const existing = await query(`SELECT id, estado FROM solicitudes_profesional WHERE usuario_id = $1 AND estado = 'PENDIENTE' LIMIT 1`, [usuarioId]);
  if (existing.rows[0]) throw new Error('Ya tienes una solicitud pendiente');

  const result = await query(
    `INSERT INTO solicitudes_profesional
      (usuario_id, categoria_id, municipio_id, nombre_negocio, descripcion, whatsapp, estado, created_at, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,'PENDIENTE',now(),now()) RETURNING *`,
    [usuarioId, data.categoria_id || null, data.municipio_id || null, data.nombre_negocio, data.descripcion || null, data.whatsapp || null]
  );
  return result.rows[0];
}

export async function submitMyRequest(usuarioId: string) {
  return withTransaction(async client => {
    const profile = await client.query(
      `SELECT id,nombre_negocio,categoria_id,municipio_id,whatsapp FROM perfiles_profesionales WHERE usuario_id=$1 FOR UPDATE`,
      [usuarioId]
    );
    const p = profile.rows[0];
    if (!p) throw new Error('Completa primero tu perfil profesional.');
    if (!p.nombre_negocio || !p.categoria_id || !p.municipio_id || !p.whatsapp) {
      throw new Error('Completa el nombre del negocio, especialidad, municipio y WhatsApp antes de enviar a revisión.');
    }
    const request = await client.query(
      `UPDATE solicitudes_profesional SET estado='PENDIENTE',nombre_negocio=$1,categoria_id=$2,municipio_id=$3,whatsapp=$4,updated_at=now()
       WHERE usuario_id=$5 AND estado IN ('BORRADOR','RECHAZADA') RETURNING *`,
      [p.nombre_negocio,p.categoria_id,p.municipio_id,p.whatsapp,usuarioId]
    );
    if (!request.rows[0]) {
      const existing = await client.query('SELECT * FROM solicitudes_profesional WHERE usuario_id=$1 ORDER BY created_at DESC LIMIT 1',[usuarioId]);
      if (existing.rows[0]?.estado === 'PENDIENTE') return existing.rows[0];
      throw new Error('No se pudo enviar la solicitud. Contacta con soporte.');
    }
    await client.query(`UPDATE perfiles_profesionales SET estado_publicacion='BORRADOR',visible=false,updated_at=now() WHERE usuario_id=$1`,[usuarioId]);
    return request.rows[0];
  });
}

export async function getMyPendingRequest(usuarioId: string) {
  const result = await query(
    `SELECT * FROM solicitudes_profesional WHERE usuario_id = $1 ORDER BY created_at DESC LIMIT 1`, [usuarioId]
  );
  return result.rows[0];
}

export async function listPendingRequests(limit = 100, offset = 0) {
  const result = await query(
    `SELECT s.*, u.nombre, u.apellido, u.email,
            c.nombre AS categoria_nombre, m.nombre AS municipio_nombre, pr.nombre AS provincia_nombre
     FROM solicitudes_profesional s
     JOIN usuarios u ON u.id = s.usuario_id
     LEFT JOIN categorias_profesionales c ON c.id = s.categoria_id
     LEFT JOIN municipios m ON m.id = s.municipio_id
     LEFT JOIN provincias pr ON pr.id = m.provincia_id
     WHERE s.estado = 'PENDIENTE'
     ORDER BY s.created_at ASC LIMIT $1 OFFSET $2`, [limit, offset]
  );
  return result.rows;
}

export async function approveRequest(requestId: string, adminId: string) {
  return withTransaction(async (client) => {
    const requestResult = await client.query(
      `SELECT * FROM solicitudes_profesional WHERE id = $1 AND estado = 'PENDIENTE' FOR UPDATE`, [requestId]
    );
    const request = requestResult.rows[0];
    if (!request) return null;

    const professionalRole = await client.query(`SELECT id FROM roles WHERE nombre = 'PROFESIONAL' LIMIT 1`);
    if (!professionalRole.rows[0]) throw new Error('Rol PROFESIONAL no existe');

    const existingProfile = await client.query(`SELECT id,slug FROM perfiles_profesionales WHERE usuario_id = $1 LIMIT 1 FOR UPDATE`, [request.usuario_id]);
    let profile;
    if (existingProfile.rows[0]) {
      profile = await client.query(
        `UPDATE perfiles_profesionales SET
          categoria_id=COALESCE($1,categoria_id), municipio_id=COALESCE($2,municipio_id),
          nombre_negocio=$3, descripcion=COALESCE($4,descripcion), whatsapp=COALESCE($5,whatsapp),
          estado_publicacion='PUBLICADO', visible=true, updated_at=now()
         WHERE usuario_id=$6 RETURNING *`,
        [request.categoria_id,request.municipio_id,request.nombre_negocio,request.descripcion,request.whatsapp,request.usuario_id]
      );
    } else {
      const baseSlug = toSlug(request.nombre_negocio) || `profesional-${String(request.usuario_id).slice(0,8)}`;
      let slug = baseSlug;
      for (let i=2;i<100;i++){ const taken=await client.query('SELECT 1 FROM perfiles_profesionales WHERE slug=$1 LIMIT 1',[slug]); if(!taken.rows[0]) break; slug=`${baseSlug}-${i}`; }
      profile = await client.query(
        `INSERT INTO perfiles_profesionales
         (usuario_id, categoria_id, municipio_id, slug, nombre_negocio, descripcion, whatsapp, estado_publicacion, visible, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,'PUBLICADO',true,now(),now()) RETURNING *`,
        [request.usuario_id, request.categoria_id, request.municipio_id, slug, request.nombre_negocio, request.descripcion, request.whatsapp]
      );
    }

    await client.query(`UPDATE usuarios SET rol_id = $1, updated_at = now() WHERE id = $2`, [professionalRole.rows[0].id, request.usuario_id]);
    const freePlan = await client.query(`SELECT id,duracion_dias FROM planes WHERE nombre='FREE' AND activo=true LIMIT 1`);
    if (freePlan.rows[0]) {
      const existsSub = await client.query(`SELECT 1 FROM suscripciones WHERE usuario_id=$1 AND estado IN ('ACTIVE','PENDING_PAYMENT') LIMIT 1`, [request.usuario_id]);
      if (!existsSub.rows[0]) {
        const days = Number(freePlan.rows[0].duracion_dias || 30);
        await client.query(`INSERT INTO suscripciones(id,usuario_id,plan_id,estado,inicio,vence,created_at) VALUES(gen_random_uuid(),$1,$2,'ACTIVE',now(),now()+($3 * interval '1 day'),now())`, [request.usuario_id,freePlan.rows[0].id,days]);
      }
    }
    await client.query(
      `UPDATE solicitudes_profesional SET estado='APROBADA', revisado_por=$1, revisado_at=now(), updated_at=now() WHERE id=$2`,
      [adminId, requestId]
    );
    return profile.rows[0];
  });
}

export async function rejectRequest(requestId: string, adminId: string, motivo?: string) {
  const result = await query(
    `UPDATE solicitudes_profesional SET estado='RECHAZADA', motivo_revision=$1, revisado_por=$2, revisado_at=now(), updated_at=now()
     WHERE id=$3 AND estado='PENDIENTE' RETURNING *`, [motivo || null, adminId, requestId]
  );
  return result.rows[0];
}
