import app from './app';
import dotenv from 'dotenv';
import {runMigrations} from './db/migrate';
import http from 'http';
import {Server as IOServer} from 'socket.io';
import {verifyAccessToken} from './lib/jwt';
import {query} from './db/index';
import {runWithDbContext,updateDbContext} from './db/context';
import {expireActiveSubscriptions,sendSubscriptionExpiryReminders} from './services/subscriptionService';
import {checkPersistentStorage} from './controllers/mediaController';
import {validatePushConfiguration} from './services/pushService';
import {bootstrapFirstSuperadmin} from './services/authService';
dotenv.config();
const port=process.env.PORT?Number(process.env.PORT):4000;
async function start(){
 try{
  await runMigrations();
  const bootstrap=await runWithDbContext({system:true,role:'SYSTEM'},()=>bootstrapFirstSuperadmin());
  if(bootstrap.created)console.log('Initial SUPERADMIN account created for configured email.');
  else if(bootstrap.reason==='already_exists')console.log('SUPERADMIN bootstrap skipped: an administrator already exists.');
  const dbRole=await query(`SELECT current_user AS role, r.rolsuper AS is_superuser, r.rolbypassrls AS bypasses_rls FROM pg_roles r WHERE r.rolname=current_user`);
  const role=dbRole.rows[0];
  if(role?.is_superuser||role?.bypasses_rls)console.error('SECURITY WARNING: runtime database role bypasses RLS; tenant isolation must be enforced by the API until APP_DATABASE_URL uses a NOBYPASSRLS role.');
  else console.log('Database runtime role is non-superuser and does not bypass RLS.');
  const pushHealth=validatePushConfiguration();
  if(pushHealth.valid)console.log('Push notification VAPID configuration is ready');else console.warn('Push notification configuration is unavailable:',pushHealth.error);
  const storageHealth=await checkPersistentStorage();
  if(storageHealth.healthy)console.log('Persistent Supabase Storage integration is healthy.');
  else if(storageHealth.configured)console.warn('Persistent Supabase Storage health check failed:',storageHealth.error||storageHealth.status);
  else console.warn('Persistent Supabase Storage is not configured; image uploads will return 503.');
  await runWithDbContext({system:true,role:'SYSTEM'},()=>Promise.all([expireActiveSubscriptions(),sendSubscriptionExpiryReminders()]));
 }catch(err){console.error('Failed to initialize BeautyFlow:',err);process.exit(1);}
 const server=http.createServer(app);
 const allowedOrigins=(process.env.CLIENT_ORIGIN||'http://localhost:5173').split(',').map(v=>v.trim()).filter(Boolean);
 const io=new IOServer(server,{cors:{origin:allowedOrigins,methods:['GET','POST'],credentials: true}});
 io.use(async(socket,next)=>{
  try{
   const cookieHeader=socket.handshake.headers.cookie||'';const match=cookieHeader.match(/(?:^|;\s*)accessToken=([^;]+)/);
   const token=socket.handshake.auth?.token||(match?decodeURIComponent(match[1]):null);
   if(!token)return next(new Error('Unauthorized'));
   const payload:any=verifyAccessToken(token);if(!payload?.sub)return next(new Error('Unauthorized'));
   const user=await runWithDbContext({userId:String(payload.sub)},async()=>{
    const result=await query(`SELECT u.id,r.nombre AS rol_nombre,pp.id AS perfil_id FROM usuarios u LEFT JOIN roles r ON r.id=u.rol_id LEFT JOIN perfiles_profesionales pp ON pp.usuario_id=u.id WHERE u.id=$1 AND u.activo=true AND u.deleted_at IS NULL LIMIT 1`,[payload.sub]);
    const current=result.rows[0];if(current)updateDbContext({role:current.rol_nombre||''});return current;
   });
   if(!user)return next(new Error('Unauthorized'));(socket.data as any).user=user;next();
  }catch{next(new Error('Unauthorized'));}
 });
 io.on('connection',socket=>{
  const connectedUser=(socket.data as any).user;if(connectedUser?.id)socket.join(`user_${connectedUser.id}`);
  socket.on('join_user',()=>{const user=(socket.data as any).user;if(user?.id)socket.join(`user_${user.id}`)});
  socket.on('join_professional',(profesionalId:string)=>{const user=(socket.data as any).user;if(user?.rol_nombre!=='PROFESIONAL'||user.id!==profesionalId)return;socket.join(`prof_${profesionalId}`)});
  socket.on('join_profile',async(perfilId:string)=>{if(!/^[0-9a-fA-F-]{36}$/.test(perfilId))return;const exists=await query(`SELECT 1 FROM perfiles_profesionales WHERE id=$1 AND visible=true AND estado_publicacion='PUBLICADO' LIMIT 1`,[perfilId]);if(exists.rows[0])socket.join(`profile_${perfilId}`)});
  socket.on('leave_profile',(perfilId:string)=>{if(/^[0-9a-fA-F-]{36}$/.test(perfilId))socket.leave(`profile_${perfilId}`)});
  socket.on('leave_professional',(profesionalId:string)=>{const user=(socket.data as any).user;if(user?.id===profesionalId)socket.leave(`prof_${profesionalId}`)});
 });
 (global as any).io=io;
 const expiryTimer=setInterval(()=>{runWithDbContext({system:true,role:'SYSTEM'},()=>Promise.all([expireActiveSubscriptions(),sendSubscriptionExpiryReminders()])).catch(err=>console.warn('Subscription lifecycle check failed:',err))},60*60*1000);expiryTimer.unref?.();
 server.listen(port,()=>console.log(`Server running on port ${port}`));
}
start();
