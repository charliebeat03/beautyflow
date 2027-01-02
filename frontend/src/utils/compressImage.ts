export async function compressImage(file:File,maxDimension=1600,quality=0.82):Promise<File>{
 if(!file.type.startsWith('image/')||file.size<450*1024)return file;
 try{
  const bitmap=await createImageBitmap(file);
  const scale=Math.min(1,maxDimension/Math.max(bitmap.width,bitmap.height));
  const width=Math.max(1,Math.round(bitmap.width*scale)),height=Math.max(1,Math.round(bitmap.height*scale));
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const context=canvas.getContext('2d');if(!context){bitmap.close();return file}
  context.drawImage(bitmap,0,0,width,height);bitmap.close();
  const blob:Blob=await new Promise((resolve,reject)=>canvas.toBlob(value=>value?resolve(value):reject(new Error('No se pudo comprimir la imagen')),'image/webp',quality));
  const base=file.name.replace(/\.[^.]+$/,'')+'.webp';
  return new File([blob],base,{type:'image/webp',lastModified:Date.now()});
 }catch{return file}
}
