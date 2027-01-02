import 'dotenv/config';
import {Pool} from 'pg';
import bcrypt from 'bcryptjs';
import {randomUUID} from 'crypto';
import {createInterface} from 'readline/promises';
import {stdin,stdout} from 'process';

async function main(){
 const db=process.env.DATABASE_URL;
 if(!db)throw new Error('DATABASE_URL no está configurada.');
 const io=createInterface({input:stdin,output:stdout});
 const email=(process.env.SUPERADMIN_EMAIL||await io.question('Correo del Superadmin: ')).trim().toLowerCase();
 const password=process.env.SUPERADMIN_PASSWORD||await io.question('Contraseña (mínimo 12 caracteres): ');
 io.close();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error('Correo inválido.');
 if(password.length<12)throw new Error('La contraseña debe tener al menos 12 caracteres.');
 const pool=new Pool({connectionString:process.env.APP_DATABASE_URL||db,max:1});
 const client=await pool.connect();
 try{
  await client.query('BEGIN');
  await client.query("SELECT pg_advisory_xact_lock(hashtext('beautyflow-first-superadmin'))");
  const exists=await client.query("SELECT u.id FROM usuarios u JOIN roles r ON r.id=u.rol_id WHERE r.nombre='SUPERADMIN' AND u.deleted_at IS NULL LIMIT 1");
  if(exists.rows[0])throw new Error('Ya existe un Superadmin. No se creó ninguna cuenta.');
  const role=await client.query("SELECT id FROM roles WHERE nombre='SUPERADMIN' LIMIT 1");
  if(!role.rows[0])throw new Error('No existe el rol SUPERADMIN. Ejecuta primero las migraciones.');
  const hash=await bcrypt.hash(password,12);
  const result=await client.query("INSERT INTO usuarios(id,rol_id,nombre,email,password_hash,activo,email_verificado,created_at,updated_at) VALUES($1,$2,'Administrador',$3,$4,true,true,now(),now()) RETURNING id,email",[randomUUID(),role.rows[0].id,email,hash]);
  await client.query('COMMIT');
  process.stdout.write('Superadmin creado: '+result.rows[0].email+'\n');
 }catch(error){await client.query('ROLLBACK');throw error}
 finally{client.release();await pool.end()}
}
main().catch(error=>{process.stderr.write((error?.message||'Error creando Superadmin')+'\n');process.exitCode=1});
