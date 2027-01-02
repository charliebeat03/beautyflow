import React,{useEffect,useState} from 'react';
import {confirmEmailChange} from '../../api';
import Header from '../../components/Header';
import Card from '../../components/Card';

export default function VerifyEmail(){
 const [state,setState]=useState<'loading'|'success'|'error'>('loading'),[message,setMessage]=useState('Estamos verificando tu nuevo correo.');
 useEffect(()=>{let active=true;const token=new URLSearchParams(window.location.hash.split('?')[1]||'').get('token')||'';if(!token){setState('error');setMessage('El enlace no contiene un token válido.');return}confirmEmailChange(token).then(()=>{if(active){setState('success');setMessage('Tu correo quedó actualizado. Por seguridad, inicia sesión nuevamente.')}}).catch((e:any)=>{if(active){setState('error');setMessage(e?.message||'El enlace ha caducado o ya fue utilizado.')}});return()=>{active=false}},[]);
 return <div className="bf-auth-card"><Header title="Verificar correo" subtitle="Confirmación segura de tu dirección de correo."/><Card style={{padding:24}}><div role="status"><h2>{state==='loading'?'Verificando…':state==='success'?'Correo confirmado':'No se pudo verificar'}</h2><p>{message}</p>{state==='success'&&<a href="#/login">Iniciar sesión</a>}{state==='error'&&<a href="#/profile">Volver a mi cuenta</a>}</div></Card></div>
}
