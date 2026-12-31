// Deployed as a Supabase Edge Function. The private shared key is provisioned separately in Render.
// Do not replace this function with a public unauthenticated upload endpoint.
import { createClient } from "npm:@supabase/supabase-js@2";
const expectedSecret = "PROVISIONED_AT_DEPLOYMENT";
const bucket = "beautyflow-media";
const maxBytes = 3 * 1024 * 1024;
const allowed = new Set(["image/jpeg", "image/png", "image/webp"]);
const cors = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"content-type, x-beautyflow-storage-secret, x-beautyflow-object-path, x-beautyflow-owner","Access-Control-Allow-Methods":"POST, DELETE, OPTIONS"};
function json(body:unknown,status=200){return new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}})}
function validPath(path:string,owner:string){return /^[0-9a-f-]{36}$/i.test(owner)&&path.startsWith(owner+"/")&&path.length<=240&&!path.split("/").some(part=>!part||part==="."||part==="..")&&/^[0-9a-f-]{36}\/[^\\/]+$/i.test(path)}
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.headers.get("x-beautyflow-storage-secret")!==expectedSecret)return json({error:"Unauthorized"},401);
 const secretKeys=JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")||"{}");
 const serviceKey=secretKeys.default;const supabaseUrl=Deno.env.get("SUPABASE_URL");
 if(!serviceKey||!supabaseUrl)return json({error:"Storage service is not configured"},503);
 const supabase=createClient(supabaseUrl,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
 if(req.method==="POST"){
  const path=req.headers.get("x-beautyflow-object-path")||"";const owner=req.headers.get("x-beautyflow-owner")||"";
  const mime=req.headers.get("content-type")?.split(";")[0].trim()||"";
  if(!validPath(path,owner)||!allowed.has(mime))return json({error:"Invalid object metadata"},400);
  const bytes=new Uint8Array(await req.arrayBuffer());if(!bytes.byteLength||bytes.byteLength>maxBytes)return json({error:"Image exceeds the 3 MB limit"},413);
  const {error}=await supabase.storage.from(bucket).upload(path,bytes,{contentType:mime,upsert:false,cacheControl:"31536000"});
  if(error)return json({error:"Storage upload failed",detail:error.message},502);
  const {data}=supabase.storage.from(bucket).getPublicUrl(path);return json({url:data.publicUrl,path,size:bytes.byteLength,mime},201);
 }
 if(req.method==="DELETE"){
  const body=await req.json().catch(()=>null) as {path?:string;owner_id?:string}|null;
  const path=String(body?.path||"");const owner=String(body?.owner_id||"");
  if(!validPath(path,owner))return json({error:"Invalid object path"},400);
  const {error}=await supabase.storage.from(bucket).remove([path]);
  if(error)return json({error:"Storage delete failed",detail:error.message},502);
  return json({success:true});
 }
 return json({error:"Method not allowed"},405);
});
