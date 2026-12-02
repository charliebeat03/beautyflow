import { Request, Response } from 'express';
import * as auditService from '../services/auditService';

export async function listAuditLogsHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });

  const isAdmin = user.rol_nombre === 'SUPERADMIN';
  if (!isAdmin) return res.status(403).json({ error: 'Forbidden' });

  const limit = Math.min(Math.max(Number(req.query.limit ?? 100) || 100, 1), 100);
  const offset = Math.max(Number(req.query.offset ?? 0) || 0, 0);

  try {
    const logs = await auditService.listAuditLogs(limit, offset);
    const count = await auditService.countAuditLogs();
    res.json({ logs, total: count });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function getAuditLogHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });

  const isAdmin = user.rol_nombre === 'SUPERADMIN';
  if (!isAdmin) return res.status(403).json({ error: 'Forbidden' });

  const { id } = req.params;

  try {
    const log = await auditService.getAuditLogById(id);
    if (!log) return res.status(404).json({ error: 'Log not found' });
    res.json(log);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function listUserAuditLogsHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });

  const isAdmin = user.rol_nombre === 'SUPERADMIN';
  if (!isAdmin) return res.status(403).json({ error: 'Forbidden' });

  const { usuario_id } = req.params;
  const { limit = 50, offset = 0 } = req.query;

  try {
    const logs = await auditService.listAuditLogsByUser(usuario_id, parseInt(limit as string, 10), parseInt(offset as string, 10));
    res.json(logs);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function listActionAuditLogsHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });

  const isAdmin = user.rol_nombre === 'SUPERADMIN';
  if (!isAdmin) return res.status(403).json({ error: 'Forbidden' });

  const { accion } = req.params;
  const { limit = 50, offset = 0 } = req.query;

  try {
    const logs = await auditService.listAuditLogsByAction(accion, parseInt(limit as string), parseInt(offset as string));
    res.json(logs);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}
