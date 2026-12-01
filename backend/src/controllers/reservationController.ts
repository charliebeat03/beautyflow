import { Request, Response } from 'express';
import * as reservationSvc from '../services/reservationService';
import { createReservationSchema } from '../schemas/reservation.schema';

export async function createReservationHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  if (user.rol_nombre !== 'CLIENTE') return res.status(403).json({ success: false, message: 'Solo las cuentas cliente pueden crear reservas' });
  const parsed = createReservationSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: parsed.error.message });
  try {
    const created = await reservationSvc.createReservation({ ...parsed.data, cliente_id: user.id });
    return res.status(201).json(created);
  } catch (err: any) {
    const message = err?.message || 'No se pudo crear la reserva';
    const status = /no está disponible|ya no está disponible|no encontrado|no válido|no pertenece/i.test(message) ? 409 : 400;
    return res.status(status).json({ success: false, message });
  }
}

export async function getReservationHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  const r = await reservationSvc.findReservationById(req.params.id, user.id);
  if (!r) return res.status(404).json({ error: 'not found' });
  res.json(r);
}

export async function listMyReservationsHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  const role = user.rol_nombre === 'PROFESIONAL' ? 'PROFESIONAL' : 'CLIENTE';
  const items = await reservationSvc.listReservationsForUser(user.id, role);
  res.json(items);
}

export async function cancelReservationHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  const cancelled = await reservationSvc.cancelReservation(req.params.id, user.id);
  if (!cancelled) return res.status(404).json({ error: 'not found' });
  res.json(cancelled);
}
