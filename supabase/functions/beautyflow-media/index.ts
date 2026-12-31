import { createClient } from "npm:@supabase/supabase-js@2";
const publicJwk={"kty":"EC","x":"XCYg_kmi_bHAW6Shue40JEAWpROzmWo7ARV9_0tWlFY","y":"hm72twS--h1YfOWN056hsfTjXE3vO8MWfgUoBHqj5g8","crv":"P-256"};
const bucket="beautyflow-media";
const maxBytes=3*1024*1024;
const allowed=new Set(["image/jpeg","image/png","image/webp"]);
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"content-type, x-beautyflow-object-path, x-beautyflow-owner, x-beautyflow-timestamp, x-beautyflow-signature","Access-Control-Allow-Methods":"GET, POST, DELETE, OPTIONS"};
function json(body:unknown,status=200){return new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}})}
function validPath(path:string,owner:string){return /^[0-9a-f-]{36}$/i.test(owner)&&path.startsWith(owner+"/")&&path.length<=240&&!path.split("/").some(part=>!part||part==="."||part==="..")&&/^[0-9a-f-]{36}\/[^\\/]+$/i.test(path)}
function base64urlBytes(value:string){const normalized=value.replace(/-/g,"+").replace(/_/g,"/");const binary=atob(normalized+"=".repeat((4-normalized.length%4)%4));return Uint8Array.from(binary,c=>c.charCodeAt(0))}
function hex(bytes:Uint8Array){return Array.from(bytes).map(v=>v.toString(16).padStart(2,"0")).join("")}
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method==="GET"){
  const secretKeys=JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")||"{}");
  const supabaseUrl=Deno.env.get("SUPABASE_URL");
  if(!secretKeys.default||!supabaseUrl)return json({healthy:false,error:"Storage service is not configured"},503);
  const admin=createClient(supabaseUrl,secretKeys.default,{auth:{persistSession:false,autoRefreshToken:false}});
  const {error}=await admin.storage.getBucket(bucket);
  return json({healthy:!error,bucket,signature:"ECDSA-P256",...(error?{error:error.message}:{})},error?503:200);
 }
 if(!["POST","DELETE"].includes(req.method))return json({error:"Method not allowed"},405);
 const path=req.headers.get("x-beautyflow-object-path")||"";
 const owner=req.headers.get("x-beautyflow-owner")||"";
 const timestamp=req.headers.get("x-beautyflow-timestamp")||"";
 const signature=req.headers.get("x-beautyflow-signature")||"";
 if(!validPath(path,owner)||!/^\d{13}$/.test(timestamp)||!signature)return json({error:"Invalid request metadata"},400);
 if(Math.abs(Date.now()-Number(timestamp))>5*60*1000)return json({error:"Expired request signature"},401);
 const body=new Uint8Array(await req.arrayBuffer());
 const digest=await crypto.subtle.digest("SHA-256",body);
 const mime=req.headers.get("content-type")?.split(";")[0].trim()||"";
 const canonical=[timestamp,req.method,path,owner,mime,hex(new Uint8Array(digest))].join("\n");
 const key=await crypto.subtle.importKey("jwk",publicJwk,{name:"ECDSA",namedCurve:"P-256"},false,["verify"]);
 const valid=await crypto.subtle.verify({name:"ECDSA",hash:"SHA-256"},key,base64urlBytes(signature),new TextEncoder().encode(canonical));
 if(!valid)return json({error:"Invalid request signature"},401);
 const secretKeys=JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")||"{}");
 const serviceKey=secretKeys.default;const supabaseUrl=Deno.env.get("SUPABASE_URL");
 if(!serviceKey||!supabaseUrl)return json({error:"Storage service is not configured"},503);
 const supabase=createClient(supabaseUrl,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
 if(req.method==="POST"){
  const mime=req.headers.get("content-type")?.split(";")[0].trim()||"";
  if(!allowed.has(mime))return json({error:"Unsupported image type"},415);
  if(!body.byteLength||body.byteLength>maxBytes)return json({error:"Image exceeds the 3 MB limit"},413);
  const {error}=await supabase.storage.from(bucket).upload(path,body,{contentType:mime,upsert:false,cacheControl:"31536000"});
  if(error)return json({error:"Storage upload failed",detail:error.message},502);
  const {data}=supabase.storage.from(bucket).getPublicUrl(path);
  return json({url:data.publicUrl,path,size:body.byteLength,mime},201);
 }
 const payload=new TextDecoder().decode(body);
 let parsed:{path?:string;owner_id?:string}|null=null;
 try{parsed=JSON.parse(payload)}catch{return json({error:"Invalid delete payload"},400)}
 if(parsed?.path!==path||parsed?.owner_id!==owner)return json({error:"Delete ownership mismatch"},400);
 const {error}=await supabase.storage.from(bucket).remove([path]);
 if(error)return json({error:"Storage delete failed",detail:error.message},502);
 return json({success:true});
});
