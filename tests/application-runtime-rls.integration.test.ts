import { afterAll, describe, expect, it } from 'vitest';
import pool, { query } from '../backend/src/db';
import { runWithDbContext } from '../backend/src/db/context';

const integrationDescribe = process.env.RUN_POSTGRES_INTEGRATION === 'true' ? describe : describe.skip;

integrationDescribe('application runtime RLS tenant isolation', () => {
  const ids = [
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'
  ];
  const profileIds = [
    'aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa',
    'bbbbbbbb-2222-4222-8222-bbbbbbbbbbbb'
  ];

  afterAll(async () => {
    await pool.query('DELETE FROM usuarios WHERE id=ANY($1::uuid[])', [ids]);
    await pool.end();
  });

  it('denies cross-account reads and writes while preserving owner and admin access', async () => {
    await pool.query('DELETE FROM usuarios WHERE id=ANY($1::uuid[])', [ids]);
    const clientRole = await pool.query("SELECT id FROM roles WHERE nombre='CLIENTE' LIMIT 1");
    await pool.query(
      `INSERT INTO usuarios(id,rol_id,nombre,email,password_hash)
       VALUES($1,$3,'Tenant A','tenant-a-rls@example.invalid','test'),
             ($2,$3,'Tenant B','tenant-b-rls@example.invalid','test')`,
      [...ids, clientRole.rows[0].id]
    );
    await pool.query(
      `INSERT INTO perfiles_profesionales(id,usuario_id,nombre_negocio,slug,visible,estado_publicacion)
       VALUES($1,$3,'Private A','tenant-a-private',false,'BORRADOR'),
             ($2,$4,'Private B','tenant-b-private',false,'BORRADOR')`,
      [...profileIds, ...ids]
    );

    const ownerRows = await runWithDbContext({ userId: ids[0], role: 'CLIENTE' }, () =>
      query('SELECT id FROM usuarios ORDER BY id')
    );
    expect(ownerRows.rows.map(row => row.id)).toEqual([ids[0]]);

    const ownerProfiles = await runWithDbContext({ userId: ids[0], role: 'CLIENTE' }, () =>
      query('SELECT id FROM perfiles_profesionales ORDER BY id')
    );
    expect(ownerProfiles.rows.map(row => row.id)).toEqual([profileIds[0]]);

    const crossUpdate = await runWithDbContext({ userId: ids[0], role: 'CLIENTE' }, () =>
      query('UPDATE usuarios SET nombre=$1 WHERE id=$2 RETURNING id', ['Compromised', ids[1]])
    );
    expect(crossUpdate.rowCount).toBe(0);

    const crossDelete = await runWithDbContext({ userId: ids[0], role: 'CLIENTE' }, () =>
      query('DELETE FROM perfiles_profesionales WHERE id=$1 RETURNING id', [profileIds[1]])
    );
    expect(crossDelete.rowCount).toBe(0);

    const adminRows = await runWithDbContext({ userId: ids[0], role: 'SUPERADMIN' }, () =>
      query('SELECT id FROM usuarios WHERE id=ANY($1::uuid[]) ORDER BY id', [ids])
    );
    expect(adminRows.rows.map(row => row.id)).toEqual([...ids].sort());

    const systemRows = await runWithDbContext({ system: true, role: 'SYSTEM' }, () =>
      query('SELECT id FROM perfiles_profesionales WHERE id=ANY($1::uuid[]) ORDER BY id', [profileIds])
    );
    expect(systemRows.rows.map(row => row.id)).toEqual([...profileIds].sort());
  });
});
