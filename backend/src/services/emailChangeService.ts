import {randomBytes,createHash} from 'crypto';
import {query,withTransaction} from '../db/index';
import {runWithDbContext} from '../db/context';

const hash=(token:string)=>createHash('sha256').update(token).digest('hex');
const system={system:true,role:'SYSTEM'};

export async function requestEmailChange(userId:string,email:string){
 return runWithDbContext(system,async()=>{
  const normalized=email.trim().toLowerCase();
  const existing=await query('SELECT id FROM private.auth_lookup_user_by_email($1) LIMIT 1',[normalized]);
  if(existing.rows[0]&&existing.rows[0].id!==userId)throw new Error('Ese correo ya está asociado a otra cuenta.');
  const user=await query('SELECT id,email,nombre FROM usuarios WHERE id=$1 AND activo=true AND deleted_at IS NULL LIMIT 1',[userId]);
  if(!user.rows[0])throw new Error('No se encontró la cuenta.');
  const token=randomBytes(32).toString('base64url'),tokenHash=hash(token);
  await query('UPDATE email_change_tokens SET used_at=now() WHERE usuario_id=$1 AND used_at IS NULL',[userId]);
  await query("INSERT INTO email_change_tokens(usuario_id,email_nuevo,token_hash,expires_at,created_at) VALUES($1,$2,$3,now()+interval '30 minutes',now())",[userId,normalized,tokenHash]);
  const origin=(process.env.CLIENT_ORIGIN||'http://localhost:5173').split(',')[0].replace(/\/$/,'');
  const link=origin+'/#/verify-email?token='+encodeURIComponent(token);
  const apiKey=process.env.RESEND_API_KEY,from=process.env.RESEND_FROM_EMAIL;
  if(apiKey&&from){
   const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},body:JSON.stringify({from,to:[normalized],subject:'Confirma tu nuevo correo de BeautyFlow',html:'<div style="font-family:Arial,sans-serif;color:#29232a;max-width:560px;margin:auto"><h1>Confirma tu correo</h1><p>Hola '+String(user.rows[0].nombre||'')+', confirma que quieres utilizar este correo en tu cuenta de BeautyFlow.</p><p><a href="'+link+'" style="display:inline-block;padding:13px 20px;background:#b72c91;color:#fff;text-decoration:none;border-radius:8px">Confirmar correo</a></p><p>El enlace vence en 30 minutos y solo puede utilizarse una vez.</p><p>BeautyFlow</p></div>'})});
   if(!response.ok)throw new Error('El proveedor de correo no pudo enviar la verificación.');
  }else if(process.env.NODE_ENV!=='production'){console.info('[BeautyFlow email verification development link]',link)}
  else throw new Error('El envío de correo no está configurado. Define RESEND_API_KEY y RESEND_FROM_EMAIL.');
  return {sent:true};
 });
}
export async function confirmEmailChange(token:string){
 return runWithDbContext(system,()=>withTransaction(async client=>{
  const tokenHash=hash(token);
  const found=await client.query('SELECT id,usuario_id,email_nuevo FROM email_change_tokens WHERE token_hash=$1 AND used_at IS NULL AND expires_at>now() FOR UPDATE',[tokenHash]);
  const row=found.rows[0];if(!row)throw new Error('El enlace ha caducado o ya fue utilizado.');
  const collision=await client.query('SELECT id FROM usuarios WHERE lower(email)=lower($1) AND id<>$2 AND deleted_at IS NULL LIMIT 1',[row.email_nuevo,row.usuario_id]);
  if(collision.rows[0])throw new Error('Ese correo ya está asociado a otra cuenta.');
  await client.query('UPDATE usuarios SET email=$1,email_verificado=true,updated_at=now() WHERE id=$2 AND activo=true',[row.email_nuevo,row.usuario_id]);
  await client.query('UPDATE email_change_tokens SET used_at=now() WHERE id=$1',[row.id]);
  await client.query('DELETE FROM refresh_tokens WHERE usuario_id=$1',[row.usuario_id]);
  return {email:row.email_nuevo};
 }));
}
