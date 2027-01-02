import { Request, Response } from 'express';
import {randomUUID} from 'crypto';
import {runWithDbContext} from '../db/context';
import { registerSchema, loginSchema } from '../schemas/auth.schema';
import * as authService from '../services/authService';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  getTokenExpiryIso
} from '../lib/jwt';
import { getCookieOptions } from '../lib/cookies';
import { comparePassword, hashPassword } from '../lib/password';
import { deleteStoredImage } from './mediaController';
import * as passwordResetService from '../services/passwordResetService';

function safeUser(user: any) {
  if (!user) return null;
  const { password_hash, ...rest } = user;
  return rest;
}

function clearAuthCookies(res: Response) {
  const options = getCookieOptions();
  const clearOptions = {
    httpOnly: true,
    secure: options.secure,
    sameSite: options.sameSite,
    path: '/'
  };
  res.clearCookie('accessToken', clearOptions as any);
  res.clearCookie('refreshToken', clearOptions as any);
}

export async function requestPasswordReset(req:Request,res:Response){
 const email=String(req.body?.email||'').trim().toLowerCase();
 if(!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email))return res.status(400).json({success:false,message:'Introduce un correo electrónico válido.'});
 try{
  await passwordResetService.requestPasswordReset(email);
  return res.json({success:true,message:'Si existe una cuenta asociada, recibirás un enlace para restablecer tu contraseña.'});
 }catch(err:any){return res.status(503).json({success:false,message:err?.message||'No se pudo enviar el correo. Inténtalo más tarde.'})}
}
export async function resetPassword(req:Request,res:Response){
 const token=String(req.body?.token||'');
 const password=String(req.body?.password||'');
 if(token.length<30||password.length<8)return res.status(400).json({success:false,message:'El enlace o la nueva contraseña no son válidos.'});
 try{await passwordResetService.resetPassword(token,password);clearAuthCookies(res);return res.json({success:true,message:'Tu contraseña se actualizó. Inicia sesión con la nueva contraseña.'})}
 catch(err:any){return res.status(400).json({success:false,message:err?.message||'No se pudo restablecer la contraseña.'})}
}

export async function register(req: Request, res: Response) {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: parsed.error.message });
  }

  const { nombre, apellido, email, telefono, password, accountType } = parsed.data;
  const existing = await authService.findUserByEmail(email);
  if (existing) return res.status(409).json({ success: false, message: 'Email already registered' });

  const role = await authService.findRoleByName(accountType === 'PROFESIONAL' ? 'PROFESIONAL' : 'CLIENTE');
  const userId=randomUUID();
  let user;
  try {
    user = await runWithDbContext({userId,role:accountType},()=>accountType === 'PROFESIONAL'
      ? authService.createProfessionalAccount({id:userId,nombre,apellido,email,telefono,password,rol_id:role?.id})
      : authService.createUser({id:userId,nombre,apellido,email,telefono,password,rol_id:role?.id||null}));
  } catch (error: any) {
    if (error?.code === '23505') {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }
    throw error;
  }

  const payload = { sub: user.id, email: user.email, role: role?.nombre || 'CLIENTE' };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  await runWithDbContext({userId:user.id,role:role?.nombre||'CLIENTE'},()=>authService.saveRefreshToken(user.id, refreshToken, getTokenExpiryIso(refreshToken)));

  const cookieOptions = getCookieOptions();
  res.cookie('accessToken', accessToken, cookieOptions as any);
  res.cookie('refreshToken', refreshToken, cookieOptions as any);
  return res.status(201).json({ success: true, data: { user: safeUser(user) } });
}

export async function login(req: Request, res: Response) {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: parsed.error.message });
  }

  const { email, password } = parsed.data;
  const user = await authService.findUserByEmail(email);
  if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials' });

  const passwordMatches = await comparePassword(password, user.password_hash || '');
  if (!passwordMatches) return res.status(401).json({ success: false, message: 'Invalid credentials' });
  if (user.activo === false || user.deleted_at) {
    return res.status(403).json({ success: false, message: 'Account inactive' });
  }

  const role = user.rol_id
    ? await authService.findRoleById(user.rol_id)
    : await authService.findRoleByName('CLIENTE');
  const payload = { sub: user.id, email: user.email, role: role?.nombre || 'CLIENTE' };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  await runWithDbContext({userId:user.id,role:role?.nombre||'CLIENTE'},()=>authService.saveRefreshToken(user.id, refreshToken, getTokenExpiryIso(refreshToken)));

  const cookieOptions = getCookieOptions();
  res.cookie('accessToken', accessToken, cookieOptions as any);
  res.cookie('refreshToken', refreshToken, cookieOptions as any);
  return res.json({ success: true, data: { user: safeUser(user) } });
}

export async function refresh(req: Request, res: Response) {
  const token = req.cookies?.refreshToken || req.body?.refreshToken || req.headers['x-refresh-token'];
  if (!token) return res.status(401).json({ success: false, message: 'No refresh token' });

  try {
    const payload = verifyRefreshToken(String(token));
    const stored = await runWithDbContext({userId:String(payload.sub),role:String(payload.role||'')},()=>authService.findRefreshToken(String(token)));
    if (!stored || stored.usuario_id !== payload.sub) {
      return res.status(401).json({ success: false, message: 'Invalid refresh token' });
    }

    const newAccess = signAccessToken({
      sub: payload.sub, email: payload.email, role: payload.role
    });
    const newRefresh = signRefreshToken({
      sub: payload.sub, email: payload.email, role: payload.role
    });
    const rotated = await runWithDbContext({userId:String(payload.sub),role:String(payload.role||'')},()=>authService.rotateRefreshToken(
      String(payload.sub), String(token), newRefresh, getTokenExpiryIso(newRefresh)
    ));

    if (!rotated) {
      return res.status(401).json({ success: false, message: 'Refresh token already used' });
    }

    const cookieOptions = getCookieOptions();
    res.cookie('accessToken', newAccess, cookieOptions as any);
    res.cookie('refreshToken', newRefresh, cookieOptions as any);
    return res.json({ success: true });
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid refresh token' });
  }
}

export async function logout(req: Request, res: Response) {
  const token = req.cookies?.refreshToken || req.body?.refreshToken || req.headers['x-refresh-token'];
  if (token) { try { const payload=verifyRefreshToken(String(token)); await runWithDbContext({userId:String(payload.sub),role:String(payload.role||'')},()=>authService.deleteRefreshToken(String(token))); } catch { /* expired or invalid tokens are simply cleared */ } }
  clearAuthCookies(res);
  return res.json({ success: true });
}

export async function updateMyAccount(req:Request,res:Response){
 const user=req.user;
 if(!user)return res.status(401).json({success:false,message:'Not authenticated'});
 const nombre=typeof req.body?.nombre==='string'?req.body.nombre.trim():undefined;
 const apellido=typeof req.body?.apellido==='string'?req.body.apellido.trim():undefined;
 const telefono=typeof req.body?.telefono==='string'?req.body.telefono.trim():undefined;
 const currentPassword=String(req.body?.currentPassword||'');
 const newPassword=String(req.body?.newPassword||'');
 if(nombre!==undefined&&(!nombre||nombre.length>100))return res.status(400).json({success:false,message:'El nombre debe tener entre 1 y 100 caracteres.'});
 if(apellido!==undefined&&apellido.length>100)return res.status(400).json({success:false,message:'El apellido no puede superar 100 caracteres.'});
 if(telefono!==undefined&&telefono.length>30)return res.status(400).json({success:false,message:'El teléfono no puede superar 30 caracteres.'});
 if(newPassword){
  if(newPassword.length<8)return res.status(400).json({success:false,message:'La nueva contraseña debe tener al menos 8 caracteres.'});
  const stored=await authService.findUserByEmail(user.email);
  if(!stored||!await comparePassword(currentPassword,stored.password_hash||''))return res.status(403).json({success:false,message:'La contraseña actual no es correcta.'});
 }
 const fields:string[]=[];const values:any[]=[];let n=1;
 if(nombre!==undefined){fields.push('nombre=(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ message: 'Not authenticated' });

  const url = String(req.body?.url || '');
  try { new URL(url); } catch { return res.status(400).json({ message: 'URL inválida' }); }

  const previous = user.foto_perfil;
  const result = await authService.updateUserAvatar(user.id, url);
  if (previous && previous !== url) {
    try { await deleteStoredImage(previous, user.id); }
    catch (error) { console.warn('Could not remove previous avatar image:', error); }
  }
  return res.json({ success: true, data: result });
}

export async function deleteAccount(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  await authService.softDeleteUser(user.id);
  clearAuthCookies(res);
  return res.json({ success: true });
}

export async function me(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  return res.json({ success: true, data: { user } });
}
+n++);values.push(nombre)}
 if(apellido!==undefined){fields.push('apellido=(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ message: 'Not authenticated' });

  const url = String(req.body?.url || '');
  try { new URL(url); } catch { return res.status(400).json({ message: 'URL inválida' }); }

  const previous = user.foto_perfil;
  const result = await authService.updateUserAvatar(user.id, url);
  if (previous && previous !== url) {
    try { await deleteStoredImage(previous, user.id); }
    catch (error) { console.warn('Could not remove previous avatar image:', error); }
  }
  return res.json({ success: true, data: result });
}

export async function deleteAccount(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  await authService.softDeleteUser(user.id);
  clearAuthCookies(res);
  return res.json({ success: true });
}

export async function me(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  return res.json({ success: true, data: { user } });
}
+n++);values.push(apellido||null)}
 if(telefono!==undefined){fields.push('telefono=(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ message: 'Not authenticated' });

  const url = String(req.body?.url || '');
  try { new URL(url); } catch { return res.status(400).json({ message: 'URL inválida' }); }

  const previous = user.foto_perfil;
  const result = await authService.updateUserAvatar(user.id, url);
  if (previous && previous !== url) {
    try { await deleteStoredImage(previous, user.id); }
    catch (error) { console.warn('Could not remove previous avatar image:', error); }
  }
  return res.json({ success: true, data: result });
}

export async function deleteAccount(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  await authService.softDeleteUser(user.id);
  clearAuthCookies(res);
  return res.json({ success: true });
}

export async function me(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  return res.json({ success: true, data: { user } });
}
+n++);values.push(telefono||null)}
 if(newPassword){fields.push('password_hash=(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ message: 'Not authenticated' });

  const url = String(req.body?.url || '');
  try { new URL(url); } catch { return res.status(400).json({ message: 'URL inválida' }); }

  const previous = user.foto_perfil;
  const result = await authService.updateUserAvatar(user.id, url);
  if (previous && previous !== url) {
    try { await deleteStoredImage(previous, user.id); }
    catch (error) { console.warn('Could not remove previous avatar image:', error); }
  }
  return res.json({ success: true, data: result });
}

export async function deleteAccount(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  await authService.softDeleteUser(user.id);
  clearAuthCookies(res);
  return res.json({ success: true });
}

export async function me(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  return res.json({ success: true, data: { user } });
}
+n++);values.push(await hashPassword(newPassword))}
 if(!fields.length)return res.status(400).json({success:false,message:'No hay cambios para guardar.'});
 fields.push('updated_at=now()');values.push(user.id);
 const result=await runWithDbContext({userId:user.id,role:user.rol_nombre||''},()=>authService.updateAccountFields(user.id,fields,values));
 if(newPassword)await runWithDbContext({userId:user.id,role:user.rol_nombre||''},()=>authService.deleteAllRefreshTokens(user.id));
 return res.json({success:true,data:result});
}

export async function updateMyAvatar(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ message: 'Not authenticated' });

  const url = String(req.body?.url || '');
  try { new URL(url); } catch { return res.status(400).json({ message: 'URL inválida' }); }

  const previous = user.foto_perfil;
  const result = await authService.updateUserAvatar(user.id, url);
  if (previous && previous !== url) {
    try { await deleteStoredImage(previous, user.id); }
    catch (error) { console.warn('Could not remove previous avatar image:', error); }
  }
  return res.json({ success: true, data: result });
}

export async function deleteAccount(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  await authService.softDeleteUser(user.id);
  clearAuthCookies(res);
  return res.json({ success: true });
}

export async function me(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  return res.json({ success: true, data: { user } });
}
