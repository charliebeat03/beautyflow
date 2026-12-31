import dotenv from 'dotenv';
import {Pool, PoolClient, QueryResult} from 'pg';
import {getDbContext} from './context';
dotenv.config();
// APP_DATABASE_URL is preferred when configured. The compatibility migration
// connection may be a BYPASSRLS login, so every application statement assumes
// the dedicated NOBYPASSRLS role inside a short transaction.
const connectionString=process.env.APP_DATABASE_URL||process.env.DATABASE_URL;
if(!connectionString)console.warn('APP_DATABASE_URL/DATABASE_URL not set');
const pool=new Pool({connectionString,max:10,idleTimeoutMillis:30000,connectionTimeoutMillis:5000,application_name:'beautyflow-api'});

async function applyRuntimeContext(client:PoolClient){
  const context=getDbContext();
  await client.query('SET LOCAL ROLE beautyflow_runtime');
  await client.query(
    "SELECT set_config('app.user_id',$1,true), set_config('app.user_role',$2,true), set_config('app.is_system',$3,true)",
    [context.userId||'',context.role||'',context.system?'true':'false']
  );
}

export async function query(text:string,params?:any[]):Promise<QueryResult<any>>{
  const client=await pool.connect();
  try{
    await client.query('BEGIN');
    await applyRuntimeContext(client);
    const result=await client.query(text,params);
    await client.query('COMMIT');
    return result;
  }catch(error){
    try{await client.query('ROLLBACK')}catch{/* preserve original error */}
    throw error;
  }finally{client.release();}
}

export async function withTransaction<T>(fn:(client:PoolClient)=>Promise<T>):Promise<T>{
 const client=await pool.connect();
 try{
  await client.query('BEGIN');
  await applyRuntimeContext(client);
  const result=await fn(client);
  await client.query('COMMIT');
  return result;
 }catch(error){try{await client.query('ROLLBACK')}catch{/* preserve original error */}throw error;}
 finally{client.release();}
}
export default pool;
