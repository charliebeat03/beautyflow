import {Request,Response} from 'express';import * as admin from '../services/adminService';import {logAction} from '../services/auditService';import * as subscriptionService from '../services/subscriptionService';import {planSchema} from '../schemas/plan.schema';
async function audit(actorId:string,action:string,details:any){try{await logAction(actorId,action,details)}catch(err){console.warn('Could not write superadmin audit event:',action,err)}}
function guard(req:Request,res:Response){if(!req.user)return res.status(401).json({message:'Not authenticated'});if(req.user.rol_nombre!=='SUPERADMIN')return res.status(403).json({message:'Forbidden'});return true;}
export async function dashboard(req:Request,res:Response){if(!guard(req,res))return;res.json(await admin.dashboard())}
export async function users(req:Request,res:Response){if(!guard(req,res))return;res.json(await admin.users({rol:req.query.rol as string,activo:req.query.estado as string,provincia:req.query.provincia as string,search:req.query.q as string},Math.min(Number(req.query.limit)||50,100),Math.max(Number(req.query.offset)||0,0)))}
export async function professionals(req:Request,res:Response){if(!guard(req,res))return;res.json(await admin.professionals(Math.min(Number(req.query.limit)||50,100),Math.max(Number(req.query.offset)||0,0)))}
export async function subscriptions(req:Request,res:Response){if(!guard(req,res))return;res.json(await admin.subscriptions(Math.min(Number(req.query.limit)||50,100),Math.max(Number(req.query.offset)||0,0)))}
export async function suspend(req:Request,res:Response){if(!guard(req,res))return;const r=await admin.suspendUser(req.params.id);if(!r)return res.status(404).json({message:'User not found'});await audit(req.user!.id,'USER_SUSPENDED',{usuario_id:req.params.id});res.json(r)}
export async function activate(req:Request,res:Response){if(!guard(req,res))return;const r=await admin.activateUser(req.params.id);if(!r)return res.status(404).json({message:'User not found'});await audit(req.user!.id,'USER_ACTIVATED',{usuario_id:req.params.id});res.json(r)}
export async function benefit(req:Request,res:Response){if(!guard(req,res))return;const {perfil_id,tipo,motivo,fecha_inicio,fecha_fin}=req.body;if(!perfil_id||!['TESTER','PROMOCIONAL','INVITADO','EXENTO_PAGO'].includes(tipo))return res.status(400).json({message:'Benefit data invalid'});try{const row=await admin.createBenefit({perfil_id,tipo,motivo,fecha_inicio,fecha_fin},req.user!.id);await audit(req.user!.id,'SPECIAL_BENEFIT_CREATED',{beneficio_id:row.id,perfil_id,tipo});return res.status(201).json(row)}catch(err:any){return res.status(400).json({message:err?.message||'No se pudo asignar el beneficio'})}}

export async function plans(req:Request,res:Response){if(!guard(req,res))return;res.json(await subscriptionService.listAllPlans())}
export async function createPlan(req:Request,res:Response){
 if(!guard(req,res))return;
 const parsed=planSchema.safeParse(req.body);
 if(!parsed.success)return res.status(400).json({message:'Datos del plan inválidos',errors:parsed.error.errors});
 try{const plan=await subscriptionService.createPlan(parsed.data);await audit(req.user!.id,'PLAN_CREATED',{plan_id:plan.id,nombre:plan.nombre});return res.status(201).json(plan)}
 catch(err:any){return res.status(400).json({message:err?.message||'No se pudo crear el plan'})}
}
export async function updatePlan(req:Request,res:Response){
 if(!guard(req,res))return;
 const parsed=planSchema.safeParse(req.body);
 if(!parsed.success)return res.status(400).json({message:'Datos del plan inválidos',errors:parsed.error.errors});
 try{const plan=await subscriptionService.updatePlan(req.params.id,parsed.data);if(!plan)return res.status(404).json({message:'Plan no encontrado'});await audit(req.user!.id,'PLAN_UPDATED',{plan_id:plan.id,nombre:plan.nombre});return res.json(plan)}
 catch(err:any){return res.status(400).json({message:err?.message||'No se pudo actualizar el plan'})}
}

export async function testers(req:Request,res:Response){if(!guard(req,res))return;res.json({testers:await admin.testers()});}
export async function testerFeedback(req:Request,res:Response){if(!guard(req,res))return;res.json({feedback:await admin.testerFeedback(Math.min(Number(req.query.limit)||50,100),Math.max(Number(req.query.offset)||0,0))});}
export async function grantTester(req:Request,res:Response){
 if(!guard(req,res))return;
 const email=String(req.body?.email||'').trim().toLowerCase();
 const fechaFin=req.body?.fecha_fin?String(req.body.fecha_fin):undefined;
 const motivo=String(req.body?.motivo||'').slice(0,500);
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return res.status(400).json({message:'Correo electrónico inválido'});
 if(fechaFin&&(!Number.isFinite(Date.parse(fechaFin))||Date.parse(fechaFin)<=Date.now()))return res.status(400).json({message:'La fecha de expiración debe ser futura'});
 try{const row=await admin.grantTester(email,req.user!.id,fechaFin,motivo);await audit(req.user!.id,'TESTER_GRANTED',{usuario_id:row.usuario_id,rol_base:row.rol_base,fecha_fin:row.fecha_fin});return res.status(201).json(row);}
 catch(err:any){return res.status(400).json({message:err?.message||'No se pudo asignar el acceso tester'});}
}
export async function revokeTester(req:Request,res:Response){
 if(!guard(req,res))return;const row=await admin.revokeTester(req.params.id);if(!row)return res.status(404).json({message:'Tester no encontrado o ya desactivado'});
 await audit(req.user!.id,'TESTER_REVOKED',{usuario_id:req.params.id});return res.json({success:true});
}
export async function featureFlags(req:Request,res:Response){if(!guard(req,res))return;const {listFlags}=await import('../services/testersService');res.json({flags:await listFlags()});}

export async function revokeBenefit(req:Request,res:Response){if(!guard(req,res))return;const row=await admin.deactivateBenefit(req.params.id);if(!row)return res.status(404).json({message:'Beneficio no encontrado o ya desactivado'});await audit(req.user!.id,'SPECIAL_BENEFIT_REVOKED',{beneficio_id:req.params.id});return res.json({success:true,data:row});}

export async function listBenefits(req:Request,res:Response){if(!guard(req,res))return;return res.json({success:true,data:await admin.listBenefits()});}
