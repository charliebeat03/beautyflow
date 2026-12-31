import { Request, Response } from 'express';
import { registerSchema, loginSchema } from '../schemas/auth.schema';
import * as authService from '../services/authService';
import { signAccessToken, signRefreshToken, verifyRefreshToken, getTokenExpiryIso } from '../lib/jwt';
import { getCookieOptions } from '../lib/cookies';
import { comparePassword } from '../lib/password';
import { deleteStoredImage } from './mediaController';

function safeUser(user: any) {
  if (!user) return null;
  const { password_hash, ...rest } = user;
  return rest;
}

export async function register(req: Request, res: Response) {
  const parse = registerSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ success: false, message: parse.error.message });

  const { nombre, apellido, email, telefono, password } = parse.data;
  const existing = await authService.findUserByEmail(email);
  if (existing) return res.status(409).json({ success: false, message: 'Email already registered' });

  // default role: CLIENTE
  const role = await authService.findRoleByName('CLIENTE');
  let user;
  try {
    user = await authService.createUser({ nombre, apellido, email, telefono, password, rol_id: role?.id || null });
  } catch (err: any) {
    if (err?.code === '23505') return res.status(409).json({ success: false, message: 'Email already registered' });
    throw err;
  }

  const payload = { sub: user.id, email: user.email, role: role?.nombre || 'CLIENTE' };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  // store refresh token (use decode to read expiry)
  const expiresAt = getTokenExpiryIso(refreshToken);
  await authService.saveRefreshToken(user.id, refreshToken, expiresAt);

  // set cookies
  const cookieOptions = getCookieOptions();
  res.cookie('accessToken', accessToken, cookieOptions as any);
  res.cookie('refreshToken', refreshToken, cookieOptions as any);

  return res.status(201).json({ success: true, data: { user: safeUser(user) } });
}

export async function login(req: Request, res: Response) {
  const parse = loginSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ success: false, message: parse.error.message });

  const { email, password } = parse.data;
  const user = await authService.findUserByEmail(email);
  if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials' });

  const ok = await comparePassword(password, user.password_hash || '');
  if (!ok) return res.status(401).json({ success: false, message: 'Invalid credentials' });

  const role = user.rol_id ? await authService.findRoleById(user.rol_id) : await authService.findRoleByName('CLIENTE');
  const payload = { sub: user.id, email: user.email, role: role?.nombre || 'CLIENTE' };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  // save refresh token (use decode to read expiry)
  const expiresAtLogin = getTokenExpiryIso(refreshToken);
  await authService.saveRefreshToken(user.id, refreshToken, expiresAtLogin);

  const cookieOptionsLogin = getCookieOptions();
  res.cookie('accessToken', accessToken, cookieOptionsLogin as any);
  res.cookie('refreshToken', refreshToken, cookieOptionsLogin as any);

  return res.json({ success: true, data: { user: safeUser(user) } });
}

export async function refresh(req: Request, res: Response) {
  const token = req.cookies?.refreshToken || req.body?.refreshToken || req.headers['x-refresh-token'];
  if (!token) return res.status(401).json({ success: false, message: 'No refresh token' });

  try {
    const payload = verifyRefreshToken(token);
    const stored = await authService.findRefreshToken(token);
    if (!stored) return res.status(401).json({ success: false, message: 'Invalid refresh token' });

    const newAccess = signAccessToken({ sub: payload.sub, email: payload.email, role: payload.role });
    const newRefresh = signRefreshToken({ sub: payload.sub, email: payload.email, role: payload.role });

    // rotate tokens: delete old, store new
    await authService.deleteRefreshToken(token);
    const expiresNew = getTokenExpiryIso(newRefresh);
    await authService.saveRefreshToken(payload.sub, newRefresh, expiresNew);

    const cookieOptionsRef = getCookieOptions();
    res.cookie('accessToken', newAccess, cookieOptionsRef as any);
    res.cookie('refreshToken', newRefresh, cookieOptionsRef as any);

    return res.json({ success: true });
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid refresh token' });
  }
}

export async function logout(req: Request, res: Response) {
  const token = req.cookies?.refreshToken || req.body?.refreshToken || req.headers['x-refresh-token'];
  if (token) {
    await authService.deleteRefreshToken(token as string);
  }
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');
  return res.json({ success: true });
}

export async function updateMyAvatar(req: Request,res: Response){
 const user=req.user;if(!user)return res.status(401).json({message:'Not authenticated'});const url=String(req.body?.url||'');try{new URL(url)}catch{return res.status(400).json({message:'URL inválida'})}const previous=user.foto_perfil;const r=await authService.updateUserAvatar(user.id,url);if(previous&&previous!==url){try{await deleteStoredImage(previous,user.id)}catch(err){console.warn('Could not remove previous avatar image:',err)}}return res.json({success:true,data:r});
}

export async function deleteAccount(req: Request,res: Response){
 const user=req.user;if(!user)return res.status(401).json({success:false,message:'Not authenticated'});
 await authService.softDeleteUser(user.id);res.clearCookie('accessToken');res.clearCookie('refreshToken');return res.json({success:true});
}

export async function me(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  return res.json({ success: true, data: { user } });
}
