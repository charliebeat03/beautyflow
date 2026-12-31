import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../lib/jwt';
import { query } from '../db/index';
import {runWithDbContext,updateDbContext} from '../db/context';

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization as string | undefined;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.split(' ')[1] : req.cookies?.accessToken;
    if (!token) return res.status(401).json({ success: false, message: 'No token' });

    const payload: any = verifyAccessToken(token);
    if (!payload?.sub) return res.status(401).json({ success: false, message: 'Invalid token' });

    return runWithDbContext({userId:String(payload.sub)},async()=>{
      const userRes = await query(
        `SELECT u.id, u.rol_id, r.nombre as rol_nombre, u.nombre, u.apellido, u.email,
                u.telefono, u.foto_perfil, u.activo, u.email_verificado, u.created_at,
                pp.id AS perfil_id,
                (ta.usuario_id IS NOT NULL AND ta.activo = true AND (ta.fecha_fin IS NULL OR ta.fecha_fin > now())) AS es_tester
         FROM usuarios u
         LEFT JOIN roles r ON u.rol_id = r.id
         LEFT JOIN perfiles_profesionales pp ON pp.usuario_id = u.id
         LEFT JOIN tester_access ta ON ta.usuario_id = u.id
         WHERE u.id = $1 AND u.deleted_at IS NULL LIMIT 1`,
        [payload.sub]
      );
      const user = userRes.rows[0];
      if (!user) return res.status(401).json({ success: false, message: 'User not found' });
      if (user.activo === false) return res.status(403).json({ success: false, message: 'Account inactive' });
      user.es_tester = Boolean(user.es_tester);
      updateDbContext({role:user.rol_nombre||''});
      req.user = user;
      return next();
    });
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Authentication failed' });
  }
}

export const auth = authMiddleware;