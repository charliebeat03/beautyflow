import {Request,Response} from 'express';
import crypto from 'crypto';
import multer from 'multer';

const MAX_IMAGE_BYTES=3*1024*1024;
const ALLOWED_MIME=new Set(['image/jpeg','image/png','image/webp']);
const BUCKET=process.env.SUPABASE_STORAGE_BUCKET||'beautyflow-public-media';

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
 const key=process.env.SUPABASE_SERVICE_ROLE_KEY||'';
 if(!base||!key)return null;
 return {base,key};
}
function encodeObjectPath(path:string){return path.split('/').map(encodeURIComponent).join('/');}

export async function imageHandler(req:Request,res:Response){
 if(!req.user)return res.status(401).json({message:'Not authenticated'});
 if(!req.file)return res.status(400).json({message:'Image required'});
 const buffer=req.file.buffer;
 if(!matchesImageSignature(buffer,req.file.mimetype))return res.status(415).json({message:'El contenido del archivo no coincide con el formato de imagen declarado'});
 const config=storageConfig();
 if(!config)return res.status(503).json({message:'El almacenamiento persistente no está configurado. Falta SUPABASE_SERVICE_ROLE_KEY en el backend.'});
 const filename=crypto.randomUUID()+'.'+extensionFor(req.file.mimetype);
 const objectPath=req.user.id+'/'+filename;
 const endpoint=config.base+'/storage/v1/object/'+encodeURIComponent(BUCKET)+'/'+encodeObjectPath(objectPath);
 try{
  const uploaded=await fetch(endpoint,{
   method:'POST',
   headers:{
    apikey:config.key,
    Authorization:'Bearer '+config.key,
    'Content-Type':req.file.mimetype,
    'Cache-Control':'public, max-age=31536000, immutable',
    'x-upsert':'false'
   },
   body:buffer
  });
  if(!uploaded.ok){
   const detail=await uploaded.text().catch(()=>'');
   console.error('Supabase Storage upload failed:',uploaded.status,detail.slice(0,500));
   return res.status(uploaded.status===413?413:502).json({message:'No se pudo guardar la imagen en el almacenamiento persistente.'});
  }
  const url=config.base+'/storage/v1/object/public/'+encodeURIComponent(BUCKET)+'/'+encodeObjectPath(objectPath);
  return res.status(201).json({url,filename,object_path:objectPath,size:req.file.size,mime:req.file.mimetype,storage:'supabase'});
 }catch(err){
  console.error('Supabase Storage upload request failed:',err);
  return res.status(502).json({message:'No se pudo conectar con el almacenamiento de imágenes.'});
 }
}

export async function deleteOwnedImage(userId:string,url:string){
 const config=storageConfig();if(!config)return false;
 let parsed:URL;try{parsed=new URL(url)}catch{return false}
 if(parsed.origin!==config.base)return false;
 const prefix='/storage/v1/object/public/'+BUCKET+'/';
 if(!parsed.pathname.startsWith(prefix))return false;
 const objectPath=decodeURIComponent(parsed.pathname.slice(prefix.length));
 if(!objectPath.startsWith(userId+'/'))return false;
 const response=await fetch(config.base+'/storage/v1/object/'+encodeURIComponent(BUCKET),{
  method:'DELETE',
  headers:{apikey:config.key,Authorization:'Bearer '+config.key,'Content-Type':'application/json'},
  body:JSON.stringify({prefixes:[objectPath]})
 });
 return response.ok;
}
