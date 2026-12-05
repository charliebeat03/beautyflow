import { Request, Response } from 'express';
import * as paymentService from '../services/paymentService';
import { createPaymentSchema, rejectPaymentSchema } from '../schemas/payment.schema';

export async function createPaymentHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  if (user.rol_nombre !== 'PROFESIONAL') return res.status(403).json({ success: false, message: 'Solo profesionales pueden registrar pagos de suscripciones' });
  const parsed = createPaymentSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success:false, message:parsed.error.message });
  try {
    const payment = await paymentService.createPayment(user.id, parsed.data.suscripcion_id, parsed.data.monto, parsed.data.proveedor, parsed.data.proveedor_id || '', parsed.data.metodo_pago, parsed.data.referencia);
    res.status(201).json(payment);
  } catch (err:any) { res.status(400).json({ error: err.message }); }
}
export async function getPaymentHandler(req: Request, res: Response) {
  const { id } = req.params;
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  const isAdmin = user.rol_nombre === 'SUPERADMIN';
  try {
    const payment = await paymentService.getPaymentById(id, isAdmin ? undefined : user.id);
    if (!payment) return res.status(404).json({ error: 'Payment not found' });
    res.json(payment);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function listMyPaymentsHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });

  try {
    const payments = await paymentService.listPaymentsForUser(user.id);
    res.json(payments);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function listAllPaymentsHandler(req: Request,res: Response){const user=req.user;if(!user)return res.status(401).json({message:'Not authenticated'});if(user.rol_nombre!=='SUPERADMIN')return res.status(403).json({error:'Forbidden'});res.json(await paymentService.listAllPayments(Math.min(Number(req.query.limit)||100,100),Math.max(Number(req.query.offset)||0,0)));}

export async function listPendingPaymentsHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });

  // Verify admin
  const isAdmin = user.rol_nombre === 'SUPERADMIN';
  if (!isAdmin) return res.status(403).json({ error: 'Forbidden' });

  try {
    const payments = await paymentService.listPendingPayments();
    res.json(payments);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function approvePaymentHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });

  const isAdmin = user.rol_nombre === 'SUPERADMIN';
  if (!isAdmin) return res.status(403).json({ error: 'Forbidden' });

  const { id } = req.params;

  try {
    const payment = await paymentService.approvePayment(id, user.id);
    if (!payment) return res.status(404).json({ error: 'Payment not found' });
    res.json(payment);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function rejectPaymentHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });

  const isAdmin = user.rol_nombre === 'SUPERADMIN';
  if (!isAdmin) return res.status(403).json({ error: 'Forbidden' });

  const { id } = req.params;
  const parsed = rejectPaymentSchema.safeParse(req.body ?? {});
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });

  try {
    const payment = await paymentService.rejectPayment(id, parsed.data.razon, user.id);
    if (!payment) return res.status(404).json({ error: 'Payment not found' });
    res.json(payment);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}
