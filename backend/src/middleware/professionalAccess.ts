import { Request, Response, NextFunction } from 'express';
import { query } from '../db/index';

/**
 * Protects professional-management operations.
 * SUPERADMIN bypasses subscription checks. Other professionals need an
 * ACTIVE subscription whose expiry has not passed.
 */
export async function professionalAccess(req: Request, res: Response, next: NextFunction) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  if (user.rol_nombre === 'SUPERADMIN') return next();
  if (user.rol_nombre !== 'PROFESIONAL') return res.status(403).json({ success: false, message: 'Solo profesionales pueden realizar esta acción' });

  try {
    // Draft profiles may complete onboarding, services and availability before public review.
    // Publicly approved profiles continue to follow subscription/benefit entitlement checks.
    const draft = await query(
      `SELECT 1 FROM perfiles_profesionales WHERE usuario_id=$1 AND estado_publicacion IN ('BORRADOR','PENDIENTE_REVISION') LIMIT 1`,
      [user.id]
    );
    if (draft.rows[0]) return next();
    const special = await query(`SELECT 1 FROM beneficios_especiales b WHERE b.perfil_id=$1 AND b.activo=true AND b.fecha_inicio<=now() AND (b.fecha_fin IS NULL OR b.fecha_fin>now()) LIMIT 1`, [user.perfil_id]);
    if (special.rows[0]) return next();
    const result = await query(
      `SELECT 1 FROM suscripciones
       WHERE usuario_id = $1 AND estado = 'ACTIVE' AND (vence IS NULL OR vence > now())
       ORDER BY vence DESC NULLS LAST LIMIT 1`,
      [user.id]
    );
    if (!result.rows[0]) {
      return res.status(403).json({ success: false, message: 'Tu suscripción no está activa. Selecciona o renueva un plan para continuar.' });
    }
    next();
  } catch (error) {
    return res.status(500).json({ success: false, message: 'No se pudo verificar el acceso profesional' });
  }
}
