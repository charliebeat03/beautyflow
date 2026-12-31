import { Request, Response } from 'express';
import * as notificationsService from '../services/notificationsService';
import type { NotificationType } from '../services/notificationsService';

export async function createNotificationHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });

  if(user.rol_nombre!=='SUPERADMIN')return res.status(403).json({error:'Only superadmin can create manual notifications'});
  const { tipo, payload } = req.body;
  const allowedTypes=new Set(['NUEVA_RESERVA','RESERVA_CANCELADA','RESERVA_CONFIRMADA','MENSAJE','SISTEMA','HORARIO_DISPONIBLE','PAGO_REGISTRADO','PAGO_APROBADO','PAGO_RECHAZADO','SUSCRIPCION_POR_VENCER','SUSCRIPCION_VENCIDA']);
  if (typeof tipo!=='string'||!allowedTypes.has(tipo)||!payload||typeof payload!=='object'||Array.isArray(payload)||Buffer.byteLength(JSON.stringify(payload),'utf8')>5000) return res.status(400).json({ error: 'Notification payload is invalid' });

  try {
    const notification = await notificationsService.createNotification(user.id, tipo as NotificationType, payload);
    res.status(201).json(notification);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function getNotificationHandler(req: Request, res: Response) {
  const { id } = req.params;
  
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
    const notification = await notificationsService.getNotificationById(id, user.id);
    if (!notification) return res.status(404).json({ error: 'Notification not found' });
    res.json(notification);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function listNotificationsHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });

  const limit = Math.min(Math.max(Number(req.query.limit ?? 50) || 50, 1), 100);
  const offset = Math.max(Number(req.query.offset ?? 0) || 0, 0);

  try {
    const notifications = await notificationsService.listNotificationsForUser(
      user.id,
      limit,
      offset
    );
    res.json(notifications);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function listUnreadHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });

  try {
    const notifications = await notificationsService.listUnreadNotifications(user.id);
    res.json(notifications);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function markAsReadHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });

  const { id } = req.params;

  try {
    const notification = await notificationsService.markAsRead(id, user.id);
    if (!notification) return res.status(404).json({ error: 'Notification not found' });
    res.json(notification);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function markAllAsReadHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });

  try {
    const notifications = await notificationsService.markAllAsRead(user.id);
    res.json({ success: true, count: notifications.length });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function deleteNotificationHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });

  const { id } = req.params;

  try {
    const deleted = await notificationsService.deleteNotification(id, user.id);
    if (!deleted) return res.status(404).json({ error: 'Notification not found' });
    res.json({ success: true });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function getUnreadCountHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });

  try {
    const count = await notificationsService.getUnreadCount(user.id);
    res.json({ count });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}
