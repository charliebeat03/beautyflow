import crypto from 'crypto';
import { Request, Response } from 'express';
import multer from 'multer';

const maxBytes=3*1024*1024;
const allowed=new Set(['image/jpeg','image/png','image/webp']);
export const uploadImage=multer({storage:multer.memoryStorage(),limits:{fileSize:maxBytes},fileFilter:(_req,file,cb)=>cb(null,allowed.has(file.mimetype))});

function matchesImageSignature(buffer:Buffer,mime:string){
 if(mime==='image/jpeg')return buffer.length>=3&&buffer[0]===0xff&&buffer[1]===0xd8&&buffer[2]===0xff;
 if(mime==='image/png')return buffer.length>=8&&buffer.subarray(0,8).equals(Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]));
 if(mime==='image/webp')return buffer.length>=12&&buffer.toString('ascii',0,4)==='RIFF'&&buffer.toString('ascii',8,12)==='WEBP';
 return false;
}
export async function uploadImageToStorage(ownerId:string,file:Express.Multer.File){
 const endpoint=process.env.SUPABASE_STORAGE_FUNCTION_URL;
 const secret=process.env.SUPABASE_STORAGE_SHARED_SECRET;
 if(!endpoint||!secret)throw new Error('El almacenamiento persistente no está configurado en el servidor.');
 const ext=file.mimetype==='image/png'?'png':file.mimetype==='image/webp'?'webp':'jpg';
 const objectPath=`${ownerId}/${crypto.randomUUID()}.${ext}`;
 const response=await fetch(endpoint,{
  method:'POST',headers:{'Content-Type':file.mimetype,'x-beautyflow-storage-secret':secret,'x-beautyflow-object-path':objectPath,'x-beautyflow-owner':ownerId},
  body:new Uint8Array(file.buffer)
 });
 const data:any=await response.json().catch(()=>({}));
 if(!response.ok||!data.url)throw new Error(data?.detail||data?.error||'No se pudo guardar la imagen en Storage.');
 return {url:data.url,path:objectPath,size:file.size,mime:file.mimetype};
}
export async function deleteStoredImage(url:string,ownerId:string){
 const endpoint=process.env.SUPABASE_STORAGE_FUNCTION_URL,secret=process.env.SUPABASE_STORAGE_SHARED_SECRET,supabaseUrl=process.env.SUPABASE_URL;
 if(!endpoint||!secret||!supabaseUrl)return false;
 let parsed:URL;try{parsed=new URL(url)}catch{return false}
 const base=new URL(supabaseUrl);
 const prefix=`/storage/v1/object/public/beautyflow-media/`;
 if(parsed.origin!==base.origin||!parsed.pathname.startsWith(prefix))return false;
 const objectPath=decodeURIComponent(parsed.pathname.slice(prefix.length));
 if(!objectPath.startsWith(ownerId+'/'))return false;
 const response=await fetch(endpoint,{method:'DELETE',headers:{'Content-Type':'application/json','x-beautyflow-storage-secret':secret},body:JSON.stringify({path:objectPath,owner_id:ownerId})});
 if(!response.ok)throw new Error('No se pudo eliminar la imagen del almacenamiento.');
 return true;
}
export async function imageHandler(req:Request,res:Response){
 if(!req.user)return res.status(401).json({message:'Not authenticated'});
 if(!req.file)return res.status(400).json({message:'Image required'});
 if(!matchesImageSignature(req.file.buffer,req.file.mimetype))return res.status(415).json({message:'El contenido del archivo no coincide con el formato de imagen declarado'});
 try{
  const saved=await uploadImageToStorage(req.user.id,req.file);
  return res.status(201).json(saved);
 }catch(err:any){
  console.error('Persistent image upload failed:',err?.message||err);
  return res.status(503).json({message:err?.message||'No se pudo guardar la imagen'});
 }
}
