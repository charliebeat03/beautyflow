import {randomBytes,createHash} from 'crypto';
import {query,withTransaction} from '../db/index';
import {runWithDbContext} from '../db/context';
import {hashPassword} from '../lib/password';

const hashToken=(token:string)=>createHash('sha256').update(token).digest('hex');
const systemContext={system:true,role:'SYSTEM'};

export async function requestPasswordReset(email:string){
 return runWithDbContext(systemContext,async()=>{
  const found=await query('SELECT id,email,nombre FROM private.auth_lookup_user_by_email($1) WHERE activo=true AND deleted_at IS NULL LIMIT 1',[email.trim().toLowerCase()]);
  const user=found.rows[0];
  if(!user)return {sent:false};
  const token=randomBytes(32).toString('base64url');
  const tokenHash=hashToken(token);
  await query('UPDATE password_reset_tokens SET used_at=now() WHERE usuario_id=$1 AND used_at IS NULL',[user.id]);
  await query('INSERT INTO password_reset_tokens(usuario_id,token_hash,expires_at,created_at) VALUES($1,$2,now()+interval \'30 minutes\',now())',[user.id,tokenHash]);
  const origin=(process.env.CLIENT_ORIGIN||'http://localhost:5173').split(',')[0].replace(/\/$/,'');
  const link=origin+'/#/reset-password?token='+encodeURIComponent(token);
  const apiKey=process.env.RESEND_API_KEY;
  const from=process.env.RESEND_FROM_EMAIL;
  if(apiKey&&from){
   const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},body:JSON.stringify({from,to:[user.email],subject:'Restablece tu contraseña de BeautyFlow',html:'<div style="font-family:Arial,sans-serif;color:#29232a;max-width:560px;margin:auto"><h1>Restablece tu contraseña</h1><p>Hola '+String(user.nombre||'')+', recibimos una solicitud para cambiar la contraseña de tu cuenta.</p><p><a href="'+link+'" style="display:inline-block;padding:13px 20px;background:#b72c91;color:#fff;text-decoration:none;border-radius:8px">Crear nueva contraseña</a></p><p>El enlace vence en 30 minutos y solo puede utilizarse una vez. Si no solicitaste este cambio, ignora este correo.</p><p>BeautyFlow</p></div>'})});
   if(!response.ok)throw new Error('El proveedor de correo no pudo enviar el mensaje.');
  }else if(process.env.NODE_ENV!=='production'){
   console.info('[BeautyFlow password reset development link]',link);
  }else{
   throw new Error('El envío de correo no está configurado. Define RESEND_API_KEY y RESEND_FROM_EMAIL.');
  }
  return {sent:true};
 });
}

export async function resetPassword(token:string,password:string){
 return runWithDbContext(systemContext,async()=>{
  const tokenHash=hashToken(token);
  const passwordHash=await hashPassword(password);
  return withTransaction(async client=>{
   const found=await client.query('SELECT id,usuario_id FROM password_reset_tokens WHERE token_hash=$1 AND used_at IS NULL AND expires_at>now() FOR UPDATE',[tokenHash]);
   const row=found.rows[0];
   if(!row)throw new Error('El enlace ha caducado o ya fue utilizado. Solicita uno nuevo.');
   await client.query('UPDATE usuarios SET password_hash=$1,updated_at=now() WHERE id=$2 AND activo=true AND deleted_at IS NULL',[passwordHash,row.usuario_id]);
   await client.query('DELETE FROM refresh_tokens WHERE usuario_id=$1',[row.usuario_id]);
   await client.query('UPDATE password_reset_tokens SET used_at=now() WHERE id=$1',[row.id]);
   return {success:true};
  });
 });
}
