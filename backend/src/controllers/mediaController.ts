import {Request,Response} from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import multer from 'multer';

const dir=path.resolve(__dirname,'../../uploads');
fs.mkdirSync(dir,{recursive:true});

export const uploadImage=multer({
 storage:multer.diskStorage({
  destination:dir,
  filename:(_req,file,cb)=>{
   const ext=file.mimetype==='image/png'?'.png':file.mimetype==='image/webp'?'.webp':'.jpg';
   cb(null,`${crypto.randomUUID()}${ext}`);
  }
 }),
 limits:{fileSize:3*1024*1024},
 fileFilter:(_req,file,cb)=>cb(null,['image/jpeg','image/png','image/webp'].includes(file.mimetype))
});

function matchesImageSignature(buffer:Buffer,mime:string){
 if(mime==='image/jpeg')return buffer.length>=3&&buffer[0]===0xff&&buffer[1]===0xd8&&buffer[2]===0xff;
 if(mime==='image/png')return buffer.length>=8&&buffer.subarray(0,8).equals(Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]));
 if(mime==='image/webp')return buffer.length>=12&&buffer.toString('ascii',0,4)==='RIFF'&&buffer.toString('ascii',8,12)==='WEBP';
 return false;
}

export async function imageHandler(req:Request,res:Response){
 if(!req.user)return res.status(401).json({message:'Not authenticated'});
 if(!req.file)return res.status(400).json({message:'Image required'});
 try{
  const buffer=await fs.promises.readFile(req.file.path);
  if(!matchesImageSignature(buffer,req.file.mimetype)){
   await fs.promises.unlink(req.file.path).catch(()=>undefined);
   return res.status(415).json({message:'El contenido del archivo no coincide con el formato de imagen declarado'});
  }
  return res.status(201).json({url:`/uploads/${req.file.filename}`,filename:req.file.filename,size:req.file.size,mime:req.file.mimetype});
 }catch(err){
  await fs.promises.unlink(req.file.path).catch(()=>undefined);
  console.error('Image upload validation failed:',err);
  return res.status(500).json({message:'No se pudo validar la imagen'});
 }
}
