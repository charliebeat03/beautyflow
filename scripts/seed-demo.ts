import 'dotenv/config';
import {Pool,PoolClient} from 'pg';
import bcrypt from 'bcryptjs';
import {randomUUID} from 'crypto';

const isClear=process.argv.includes('--clear');
if(process.env.NODE_ENV==='production'&&process.env.SEED_DEMO!=='true')throw new Error('En producción, define SEED_DEMO=true explícitamente para habilitar el seed demo.');
const connectionString=process.env.DATABASE_URL;
if(!connectionString)throw new Error('DATABASE_URL no está configurada.');
const pool=new Pool({connectionString,max:2});

async function clearDemo(client:PoolClient){
 const runs=await client.query('SELECT user_ids FROM demo_seed_registry ORDER BY created_at DESC');
 const ids=[...new Set(runs.rows.flatMap(r=>r.user_ids||[]))];
 if(ids.length)await client.query('DELETE FROM usuarios WHERE id=ANY($1::uuid[])', [ids]);
 await client.query('DELETE FROM demo_seed_registry');
 process.stdout.write('Datos demo eliminados: '+ids.length+' cuentas registradas.\n');
}

async function main(){
 const client=await pool.connect();
 try{
  await client.query('BEGIN');
  await client.query("SELECT pg_advisory_xact_lock(hashtext('beautyflow-demo-seed'))");
  if(isClear){await clearDemo(client);await client.query('COMMIT');return}
  const required=['DEMO_SUPERADMIN_EMAIL','DEMO_SUPERADMIN_PASSWORD','DEMO_CLIENT_EMAIL','DEMO_CLIENT_PASSWORD','DEMO_PROFESSIONAL_1_EMAIL','DEMO_PROFESSIONAL_1_PASSWORD','DEMO_PROFESSIONAL_2_EMAIL','DEMO_PROFESSIONAL_2_PASSWORD','DEMO_PROFESSIONAL_3_EMAIL','DEMO_PROFESSIONAL_3_PASSWORD'];
  const missing=required.filter(k=>!process.env[k]);
  if(missing.length)throw new Error('Faltan variables de seed: '+missing.join(', '));
  const duplicate=await client.query("SELECT 1 FROM demo_seed_registry WHERE run_key='beautyflow-demo-v1'");
  if(duplicate.rows[0])throw new Error('El seed demo ya existe. Ejecuta pnpm run seed:demo:clear antes de volver a crearlo.');
  const roles=await client.query("SELECT nombre,id FROM roles WHERE nombre IN ('SUPERADMIN','CLIENTE','PROFESIONAL')");
  const role=(name:string)=>roles.rows.find(r=>r.nombre===name)?.id;
  if(!role('SUPERADMIN')||!role('CLIENTE')||!role('PROFESIONAL'))throw new Error('Faltan roles base. Ejecuta las migraciones.');
  const category=await client.query("SELECT id FROM categorias_profesionales WHERE lower(nombre)='manicurista' AND activa=true LIMIT 1");
  let municipality=await client.query("SELECT id FROM municipios ORDER BY nombre LIMIT 1");
  if(!municipality.rows[0]){const province=await client.query("SELECT id FROM provincias WHERE lower(nombre)='santiago de cuba' LIMIT 1");if(!province.rows[0])throw new Error('No existe la provincia Santiago de Cuba en el catálogo.');municipality=await client.query("INSERT INTO municipios(provincia_id,nombre,created_at,updated_at) VALUES($1,'Santiago de Cuba',now(),now()) RETURNING id",[province.rows[0].id]);}
  if(!category.rows[0])throw new Error('Se necesita la categoría Manicurista para crear perfiles demo.');
  const createdUsers:string[]=[];
  const makeUser=async(email:string,password:string,name:string,roleId:string)=>{
   const exists=await client.query('SELECT id FROM usuarios WHERE lower(email)=lower($1) AND deleted_at IS NULL',[email]);
   if(exists.rows[0])throw new Error('El correo demo ya está registrado: '+email);
   const id=randomUUID(),hash=await bcrypt.hash(password,12);
   await client.query("INSERT INTO usuarios(id,rol_id,nombre,email,password_hash,activo,email_verificado,created_at,updated_at) VALUES($1,$2,$3,$4,$5,true,true,now(),now())",[id,roleId,name,email,hash]);
   createdUsers.push(id);return id;
  };
  const adminEmail=process.env.DEMO_SUPERADMIN_EMAIL;
  const adminPassword=process.env.DEMO_SUPERADMIN_PASSWORD;
  if(adminEmail&&adminPassword){
   const existing=await client.query("SELECT u.id FROM usuarios u JOIN roles r ON r.id=u.rol_id WHERE r.nombre='SUPERADMIN' AND u.deleted_at IS NULL LIMIT 1");
   if(!existing.rows[0])await makeUser(adminEmail,adminPassword,'BeautyFlow Demo Admin',role('SUPERADMIN')!);
  }
  const clientId=await makeUser(process.env.DEMO_CLIENT_EMAIL!,process.env.DEMO_CLIENT_PASSWORD!,'Cliente Demo',role('CLIENTE')!);
  const professionalData=[
   {email:process.env.DEMO_PROFESSIONAL_1_EMAIL!,password:process.env.DEMO_PROFESSIONAL_1_PASSWORD!,name:'Studio Magnolia',description:'Manicura profesional, cuidado de uñas y diseños personalizados.'},
   {email:process.env.DEMO_PROFESSIONAL_2_EMAIL!,password:process.env.DEMO_PROFESSIONAL_2_PASSWORD!,name:'Nails Atelier',description:'Manicura clásica, semipermanente y acabados delicados.'},
   {email:process.env.DEMO_PROFESSIONAL_3_EMAIL!,password:process.env.DEMO_PROFESSIONAL_3_PASSWORD!,name:'Casa de Uñas',description:'Diseños creativos, cuidado de manos y nail art.'}
  ];
  const profIds:string[]=[];
  for(let i=0;i<professionalData.length;i++){
   const data=professionalData[i],userId=await makeUser(data.email,data.password,data.name,role('PROFESIONAL')!);
   profIds.push(userId);
   const slug=data.name.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-'+userId.slice(0,6);
   const profile=await client.query("INSERT INTO perfiles_profesionales(usuario_id,categoria_id,municipio_id,slug,nombre_negocio,descripcion,whatsapp,direccion_referencia,estado_publicacion,visible,created_at,updated_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8,'PUBLICADO',true,now(),now()) RETURNING id",[userId,category.rows[0].id,municipality.rows[0].id,slug,data.name,data.description,'+535000000'+(i+1),'Servicio a domicilio']);
   const profileId=profile.rows[0].id;
   await client.query("INSERT INTO servicios(perfil_id,nombre,descripcion,precio_base,duracion_minutos,activo,created_at,updated_at) VALUES($1,$2,$3,$4,$5,true,now(),now())",[profileId,'Manicura '+(i===0?'semipermanente':i===1?'clásica':'con diseño'),'Servicio de demostración de BeautyFlow.',800+i*150,60+i*15]);
   const catalog=await client.query("INSERT INTO catalogo(perfil_id,titulo,descripcion,creado_por,created_at,updated_at) VALUES($1,$2,$3,$4,now(),now()) RETURNING id",[profileId,'Trabajo de ejemplo','Imagen ilustrativa de portafolio.']);
   const image='https://images.unsplash.com/photo-1604654894610-df63bc536371?w=900&auto=format&fit=crop&q=80';
   await client.query('INSERT INTO catalogo_imagenes(catalogo_id,url,orden,created_at) VALUES($1,$2,0,now())',[catalog.rows[0].id,image]);
   await client.query("INSERT INTO beneficios_especiales(perfil_id,tipo,motivo,fecha_inicio,activo,creado_por) VALUES($1,'EXENTO_PAGO','Cuenta de demostración',now(),true,NULL)",[profileId]);
   const day=new Date();day.setDate(day.getDate()+7+i);const date=day.toISOString().slice(0,10);
   const slot=await client.query("INSERT INTO disponibilidad(perfil_id,fecha,hora_inicio,hora_fin,estado,created_at,updated_at) VALUES($1,$2,'10:00','11:30','RESERVADO',now(),now()) RETURNING id",[profileId,date]);
   await client.query("INSERT INTO reservas(cliente_id,profesional_id,perfil_id,servicio_id,disponibilidad_id,estado,notas,created_at,updated_at) SELECT $1,$2,$3,s.id,$4,'PENDIENTE','Reserva de demostración',now(),now() FROM servicios s WHERE s.perfil_id=$3 ORDER BY s.created_at DESC LIMIT 1",[clientId,userId,profileId,slot.rows[0].id]);
  }
  await client.query("INSERT INTO demo_seed_registry(run_key,user_ids,created_at) VALUES('beautyflow-demo-v1',$1,now())",[createdUsers]);
  await client.query('COMMIT');
  process.stdout.write('Seed demo creado. Cuentas: 1 cliente, '+profIds.length+' profesionales'+(adminEmail?' y bootstrap de Superadmin si no existía':'')+'.\n');
 }catch(error){await client.query('ROLLBACK');throw error}
 finally{client.release();await pool.end()}
}
main().catch(async error=>{process.stderr.write((error?.message||'Error ejecutando seed demo')+'\n');await pool.end();process.exitCode=1});
