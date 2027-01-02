import {io,Socket} from 'socket.io-client';
import {getSocketToken} from '../api';

let socket:Socket|null=null;
const SOCKET_URL=import.meta.env.VITE_SOCKET_URL||import.meta.env.VITE_API_BASE||'http://localhost:3000';

export function initSocket(){
 if(socket)return socket;
 socket=io(SOCKET_URL,{
  autoConnect:true,
  withCredentials:false,
  transports:['websocket','polling'],
  auth:(callback)=>{
   getSocketToken().then(token=>callback({token})).catch(()=>callback({}));
  }
 });
 return socket;
}
export function disconnectSocket(){
 if(!socket)return;
 socket.removeAllListeners();
 socket.disconnect();
 socket=null;
}
