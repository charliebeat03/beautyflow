import { query } from '../db/index';

// Provincias
export async function listProvincias() {
  const res = await query('SELECT * FROM provincias ORDER BY nombre ASC');
  return res.rows;
}

export async function getProvinciaById(id: string) {
  const res = await query('SELECT * FROM provincias WHERE id = $1 LIMIT 1', [id]);
  return res.rows[0];
}

export async function createProvincia(nombre: string) {
  const res = await query(
    'INSERT INTO provincias (id, nombre) VALUES (gen_random_uuid(), $1) RETURNING *',
    [nombre]
  );
  return res.rows[0];
}

// Municipios
export async function listMunicipios(provinciaId: string) {
  const res = await query(
    'SELECT * FROM municipios WHERE provincia_id = $1 ORDER BY nombre ASC',
    [provinciaId]
  );
  return res.rows;
}

export async function getMunicipioById(id: string) {
  const res = await query('SELECT * FROM municipios WHERE id = $1 LIMIT 1', [id]);
  return res.rows[0];
}

export async function createMunicipio(provinciaId: string, nombre: string) {
  const res = await query(
    'INSERT INTO municipios (id, provincia_id, nombre) VALUES (gen_random_uuid(), $1, $2) RETURNING *',
    [provinciaId, nombre]
  );
  return res.rows[0];
}

// Categorías
export async function listCategorias() {
  const res = await query('SELECT * FROM categorias_profesionales ORDER BY nombre ASC');
  return res.rows;
}

export async function getCategoriaById(id: string) {
  const res = await query('SELECT * FROM categorias_profesionales WHERE id = $1 LIMIT 1', [id]);
  return res.rows[0];
}

// Search: find professionals
export async function searchProfessionals(filters: { provinciaId?: string; municipioId?: string; categoriaId?: string; limit?: number; offset?: number }) {
  let whereConditions = [];
  let params = [];
  let paramCount = 1;

  if (filters.provinciaId) {
    whereConditions.push(`m.provincia_id = $${paramCount}`);
    params.push(filters.provinciaId);
    paramCount++;
  }

  if (filters.municipioId) {
    whereConditions.push(`p.municipio_id = $${paramCount}`);
    params.push(filters.municipioId);
    paramCount++;
  }

  if (filters.categoriaId) {
    whereConditions.push(`p.categoria_id = $${paramCount}`);
    params.push(filters.categoriaId);
    paramCount++;
  }

  const whereClause = whereConditions.length > 0 ? 'WHERE ' + whereConditions.join(' AND ') : '';
  const limit = filters.limit || 20;
  const offset = filters.offset || 0;

  params.push(limit);
  params.push(offset);

  const res = await query(
    `SELECT p.id,p.categoria_id,p.municipio_id,p.slug,p.nombre_negocio,p.descripcion,p.whatsapp,p.foto_portada,p.estado_publicacion,p.visible,p.created_at,p.updated_at,
            u.nombre,u.apellido,m.nombre AS municipio_nombre,pr.nombre AS provincia_nombre,c.nombre AS categoria_nombre
     FROM perfiles_profesionales p
     JOIN usuarios u ON p.usuario_id = u.id
     LEFT JOIN municipios m ON p.municipio_id = m.id
     LEFT JOIN provincias pr ON pr.id = m.provincia_id
     LEFT JOIN categorias_profesionales c ON c.id = p.categoria_id
     ${whereClause ? whereClause + ' AND' : 'WHERE'} p.visible = true AND p.estado_publicacion = 'PUBLICADO'
       AND u.activo = true AND u.deleted_at IS NULL
     ORDER BY p.created_at DESC
     LIMIT $${paramCount} OFFSET $${paramCount + 1}`,
    params
  );
  return res.rows;
}

export async function countSearchResults(filters: { provinciaId?: string; municipioId?: string; categoriaId?: string }) {
  let whereConditions = [];
  let params = [];

  if (filters.provinciaId) {
    whereConditions.push(`m.provincia_id = $1`);
    params.push(filters.provinciaId);
  }

  if (filters.municipioId) {
    whereConditions.push(`p.municipio_id = $${params.length + 1}`);
    params.push(filters.municipioId);
  }

  if (filters.categoriaId) {
    whereConditions.push(`p.categoria_id = $${params.length + 1}`);
    params.push(filters.categoriaId);
  }

  const whereClause = whereConditions.length > 0 ? 'WHERE ' + whereConditions.join(' AND ') : '';

  const res = await query(
    `SELECT COUNT(*) as count
     FROM perfiles_profesionales p
     LEFT JOIN municipios m ON p.municipio_id = m.id
     JOIN usuarios u ON p.usuario_id = u.id
     ${whereClause ? whereClause + ' AND' : 'WHERE'} p.visible = true AND p.estado_publicacion = 'PUBLICADO'
       AND u.activo = true AND u.deleted_at IS NULL`,
    params
  );
  return parseInt(res.rows[0].count);
}
