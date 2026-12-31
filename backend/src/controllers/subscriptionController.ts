import { Request, Response } from 'express';
import * as subscriptionService from '../services/subscriptionService';

export async function listPlansHandler(req: Request, res: Response) {
  try {
    const plans = await subscriptionService.listPlans();
    res.json(plans);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function getPlanHandler(req: Request, res: Response) {
  const { id } = req.params;
  
  try {
    const plan = await subscriptionService.getPlanById(id);
    if (!plan) return res.status(404).json({ error: 'Plan not found' });
    res.json(plan);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function createSubscriptionHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  if (user.rol_nombre !== 'PROFESIONAL' && user.rol_nombre !== 'SUPERADMIN') return res.status(403).json({ error: 'Solo los profesionales pueden contratar planes' });

  const { plan_id } = req.body;
  if (!plan_id) return res.status(400).json({ error: 'plan_id required' });

  try {
    const subscription = await subscriptionService.createSubscription(user.id, plan_id);
    res.status(201).json(subscription);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function getMySubscriptionHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });

  try {
    const subscription = await subscriptionService.getSubscriptionByUserId(user.id);
    if (!subscription) return res.status(404).json({ error: 'Subscription not found' });
    res.json(subscription);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}

export async function cancelSubscriptionHandler(req: Request,res: Response){const user=req.user;if(!user)return res.status(401).json({message:'Not authenticated'});if(user.rol_nombre!=='PROFESIONAL'&&user.rol_nombre!=='SUPERADMIN')return res.status(403).json({error:'Solo los profesionales pueden gestionar sus suscripciones'});const current=await subscriptionService.getSubscriptionById(req.params.id);if(!current||current.usuario_id!==user.id)return res.status(404).json({message:'Subscription not found'});const r=await subscriptionService.cancelSubscription(req.params.id,user.id);res.json(r);}

export async function subscriptionHistoryHandler(req: Request,res: Response){const user=req.user;if(!user)return res.status(401).json({message:'Not authenticated'});res.json(await subscriptionService.history(user.id));}

export async function renewSubscriptionHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  if (user.rol_nombre !== 'PROFESIONAL' && user.rol_nombre !== 'SUPERADMIN') return res.status(403).json({ error: 'Solo los profesionales pueden renovar sus suscripciones' });

  try {
    const subscription = await subscriptionService.getSubscriptionByUserId(user.id);
    if (!subscription) return res.status(404).json({ error: 'Subscription not found' });
    
    const renewed = await subscriptionService.renewSubscription(subscription.id);
    res.json(renewed);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
}
