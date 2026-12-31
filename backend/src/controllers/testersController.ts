import * as testersService from '../services/testersService';
import {Request,Response} from 'express';
import {logAction} from '../services/auditService';

export async function listFlagsHandler(req:Request,res:Response){
 const u=req.user;if(!u)return res.status(401).json({message:'Not authenticated'});
 if(u.rol_nombre!=='SUPERADMIN'&&!u.es_tester)return res.status(403).json({error:'Forbidden'});
 const flags=u.rol_nombre==='SUPERADMIN'?await testersService.listFlags():await testersService.listBetaFlags();
 res.json({flags});
}
export async function listBetaFlagsHandler(req:Request,res:Response){
 const u=req.user;if(!u)return res.status(401).json({message:'Not authenticated'});
 if(u.rol_nombre!=='SUPERADMIN'&&!u.es_tester)return res.status(403).json({error:'Forbidden'});
 res.json({flags:await testersService.listBetaFlags()});
}
export async function setFlagHandler(req:Request,res:Response){
 const u=req.user;if(!u)return res.status(401).json({message:'Not authenticated'});
 if(u.rol_nombre!=='SUPERADMIN')return res.status(403).json({error:'Forbidden'});
 if(!/^[A-Za-z0-9._-]{1,100}$/.test(req.params.key))return res.status(400).json({error:'Invalid flag key'});
 const row=await testersService.setFlag(req.params.key,req.query.enable==='true',u.id);try{await logAction(u.id,'FEATURE_FLAG_UPDATED',{feature_key:req.params.key,enabled:row.habilitada});}catch(err){console.warn('Could not audit feature flag update:',err);}res.json({flag:row});
}
export async function createFlagHandler(req:Request,res:Response){
 const u=req.user;if(!u)return res.status(401).json({message:'Not authenticated'});
 if(u.rol_nombre!=='SUPERADMIN')return res.status(403).json({error:'Forbidden'});
 const key=String(req.body?.clave||'');const name=String(req.body?.nombre||key);
 if(!/^[A-Za-z0-9._-]{1,100}$/.test(key)||!name.trim())return res.status(400).json({message:'Invalid flag'});
 const row=await testersService.setFlag(key,req.body?.habilitada===true||req.body?.habilitada==='true',u.id,name,String(req.body?.descripcion||''),req.body?.beta!==false);try{await logAction(u.id,'FEATURE_FLAG_CREATED',{feature_key:key,beta:row.beta,enabled:row.habilitada});}catch(err){console.warn('Could not audit feature flag creation:',err);}res.status(201).json(row);
}
export async function deleteFlagHandler(req:Request,res:Response){
 const u=req.user;if(!u)return res.status(401).json({message:'Not authenticated'});
 if(u.rol_nombre!=='SUPERADMIN')return res.status(403).json({error:'Forbidden'});
 const r=await testersService.deleteFlag(req.params.id);if(!r)return res.status(404).json({message:'Flag not found'});try{await logAction(u.id,'FEATURE_FLAG_DELETED',{feature_key:r.clave});}catch(err){console.warn('Could not audit feature flag deletion:',err);}res.json({success:true});
}
export async function createTesterFeedbackHandler(req:Request,res:Response){
 const u=req.user;if(!u)return res.status(401).json({message:'Not authenticated'});
 if(!u.es_tester&&u.rol_nombre!=='SUPERADMIN')return res.status(403).json({message:'Solo los testers activos pueden enviar feedback'});
 const comentario=String(req.body?.comentario||'');
 if(comentario.trim().length<1||comentario.length>3000)return res.status(400).json({message:'Comentario inválido'});
 const tipo=['GENERAL','BUG','IDEA','UX'].includes(req.body?.tipo)?req.body.tipo:'GENERAL';
 const featureKey=req.body?.feature_key==null?'':String(req.body.feature_key);
 if(featureKey.length>100||!(/^[A-Za-z0-9._-]*$/.test(featureKey)))return res.status(400).json({message:'Clave de función inválida'});
 res.status(201).json(await testersService.createFeedback(u.id,featureKey||undefined,tipo,comentario));
}
