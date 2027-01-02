import {Request,Response} from 'express';
import * as clients from '../services/professionalClientsService';

function profileFor(user:any){return user?.rol_nombre==='PROFESIONAL'?user.perfil_id:null;}
export async function listClients(req:Request,res:Response){
 const user=req.user,profileId=profileFor(user);
 if(!user)return res.status(401).json({success:false,message:'Not authenticated'});
 if(!profileId)return res.status(403).json({success:false,message:'Solo profesionales pueden consultar su cartera de clientes.'});
 return res.json({success:true,data:await clients.listProfessionalClients(user.id,profileId)});
}
export async function addNote(req:Request,res:Response){
 const user=req.user,profileId=profileFor(user),clientId=String(req.body?.cliente_id||''),note=String(req.body?.nota||'').trim();
 if(!user)return res.status(401).json({success:false,message:'Not authenticated'});
 if(!profileId)return res.status(403).json({success:false,message:'Acceso exclusivo para profesionales.'});
 if(!clientId||!note||note.length>2000)return res.status(400).json({success:false,message:'Escribe una nota de hasta 2000 caracteres.'});
 try{return res.status(201).json({success:true,data:await clients.addClientNote(user.id,profileId,clientId,note)});}
 catch(e:any){return res.status(400).json({success:false,message:e?.message||'No se pudo guardar la nota.'});}
}
export async function deleteNote(req:Request,res:Response){
 const user=req.user,profileId=profileFor(user);
 if(!user)return res.status(401).json({success:false,message:'Not authenticated'});
 if(!profileId)return res.status(403).json({success:false,message:'Acceso exclusivo para profesionales.'});
 const deleted=await clients.deleteClientNote(user.id,profileId,req.params.noteId);
 if(!deleted)return res.status(404).json({success:false,message:'La nota no existe o no te pertenece.'});
 return res.json({success:true});
}
