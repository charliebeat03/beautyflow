import { Request, Response } from 'express';
import crypto from 'crypto';
import multer from 'multer';

const MAX_IMAGE_BYTES=3*1024*1024;
const ALLOWED_MIME=new Set(['image/jpeg','image/png','image/webp']);
const BUCKET='beautyflow-media';

export const uploadImage=multer({
 storage:multer.memoryStorage(),
 limits:{fileSize:MAX_IMAGE_BYTES,files:1},
 fileFilter:(_req,file,cb)=>cb(null,ALLOWED_MIME.has(file.mimetype))
});
function extensionFor(mime:string){return mime==='image/png'?'png':mime==='image/webp'?'webp':'jpg';}
function matchesImageSignature(buffer:Buffer,mime:string){
 if(mime==='image/jpeg')return buffer.length>=3&&buffer[0]===0xff&&buffer[1]===0xd8&&buffer[2]===0xff;
 if(mime==='image/png')return buffer.length>=8&&buffer.subarray(0,8).equals(Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]));
 if(mime==='image/webp')return buffer.length>=12&&buffer.toString('ascii',0,4)==='RIFF'&&buffer.toString('ascii',8,12)==='WEBP';
 return false;
}
function storageConfig(){
 const base=(process.env.SUPABASE_URL||'').replace(/\/$/,'');
 const functionUrl=process.env.SUPABASE_STORAGE_FUNCTION_URL||'';
 const privateJwk=process.env.SUPABASE_STORAGE_SIGNING_KEY||'';
 if(!base||!functionUrl||!privateJwk)return null;
 try{return {base,functionUrl,privateKey:crypto.createPrivateKey({key:JSON.parse(privateJwk),format:'jwk'})};}
 catch{return null;}
}
function signedHeaders(method:'POST'|'DELETE',path:string,ownerId:string,body:Buffer,privateKey:crypto.KeyObject,contentType?:string){
 const timestamp=String(Date.now());
 const digest=crypto.createHash('sha256').update(body).digest('hex');
 const canonical=[timestamp,method,path,ownerId,contentType||'',digest].join('\n');
 const signature=crypto.sign('sha256',Buffer.from(canonical),{key:privateKey,dsaEncoding:'ieee-p1363'}).toString('base64url');
 return {
  ...(contentType?{'Content-Type':contentType}:{}),
  'x-beautyflow-object-path':path,
  'x-beautyflow-owner':ownerId,
  'x-beautyflow-timestamp':timestamp,
  'x-beautyflow-signature':signature
 };
}
export async function imageHandler(req:Request,res:Response){
 if(!req.user)return res.status(401).json({message:'Not authenticated'});
 if(!req.file)return res.status(400).json({message:'Image required'});
 if(!matchesImageSignature(req.file.buffer,req.file.mimetype))return res.status(415).json({message:'El contenido del archivo no coincide con el formato de imagen declarado'});
 const config=storageConfig();
 if(!config)return res.status(503).json({message:'El almacenamiento persistente no está configurado correctamente en el servidor.'});
 const extension=extensionFor(req.file.mimetype);
 const objectPath=req.user.id+'/'+crypto.randomUUID()+'.'+extension;
 try{
  const response=await fetch(config.functionUrl,{method:'POST',headers:signedHeaders('POST',objectPath,req.user.id,req.file.buffer,config.privateKey,req.file.mimetype),body:req.file.buffer,signal:AbortSignal.timeout(15000)});
  const data:any=await response.json().catch(()=>({}));
  if(!response.ok||!data.url){
   console.error('Persistent storage upload failed:',response.status,data?.detail||data?.error||'unknown error');
   return res.status(response.status===413?413:502).json({message:data?.detail||data?.error||'No se pudo guardar la imagen en Storage.'});
  }
  return res.status(201).json({url:data.url,filename:objectPath.split('/').pop(),object_path:objectPath,size:req.file.size,mime:req.file.mimetype,storage:'supabase'});
 }catch(err){
  console.error('Persistent storage request failed:',err);
  return res.status(502).json({message:'No se pudo conectar con el almacenamiento persistente de imágenes.'});
 }
}
export async function deleteStoredImage(url:string,ownerId:string){
 let parsed:URL;try{parsed=new URL(url)}catch{return false}
 const baseUrl=process.env.SUPABASE_URL;
 if(!baseUrl)return false;
 const base=new URL(baseUrl);
 if(parsed.origin!==base.origin)return false;
 const prefix='/storage/v1/object/public/'+BUCKET+'/';
 if(!parsed.pathname.startsWith(prefix))return false;
 const objectPath=decodeURIComponent(parsed.pathname.slice(prefix.length));
 if(!objectPath.startsWith(ownerId+'/')||objectPath.split('/').length!==2)return false;
 const config=storageConfig();
 if(!config)throw new Error('No se puede eliminar la imagen: la firma de Storage no está configurada.');
 const body=Buffer.from(JSON.stringify({path:objectPath,owner_id:ownerId}));
 const response=await fetch(config.functionUrl,{method:'DELETE',headers:signedHeaders('DELETE',objectPath,ownerId,body,config.privateKey,'application/json'),body,signal:AbortSignal.timeout(5000)});
 if(!response.ok)throw new Error('No se pudo eliminar la imagen del almacenamiento persistente.');
 return true;
}

export async function checkPersistentStorage():Promise<{configured:boolean;healthy:boolean;status?:number;error?:string}>{
 const config=storageConfig();if(!config)return {configured:false,healthy:false,status:0,error:'Storage signing configuration is missing or invalid'};
 const ownerId='00000000-0000-0000-0000-000000000000';
 const objectPath=ownerId+'/health-'+crypto.randomUUID()+'.png';
 const probe=Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]);
 try{
  const response=await fetch(config.functionUrl,{method:'POST',headers:signedHeaders('POST',objectPath,ownerId,probe,config.privateKey,'image/png'),body:probe,signal:AbortSignal.timeout(5000)});
  const data:any=await response.json().catch(()=>({}));
  if(!response.ok||!data.url)return {configured:true,healthy:false,status:response.status,error:data?.detail||data?.error||'Storage probe failed'};
  try{const removed=await deleteStoredImage(data.url,ownerId);if(!removed)return {configured:true,healthy:false,error:'Storage probe object could not be removed'};}catch(error:any){console.warn('Storage health probe cleanup failed:',error);return {configured:true,healthy:false,error:error?.message||'Storage probe cleanup failed'};}
  return {configured:true,healthy:true};
 }catch(error:any){return {configured:true,healthy:false,error:error?.message||'Storage probe request failed'};}
}
