import React,{useState} from 'react';
import {resetPassword} from '../../api';
import Header from '../../components/Header';
import Card from '../../components/Card';
import {FormField} from '../../components/Form';
import {useTheme} from '../../hooks/useTheme';

export default function ResetPassword(){
 const [password,setPassword]=useState(''),[confirm,setConfirm]=useState(''),[error,setError]=useState(''),[done,setDone]=useState(false),[loading,setLoading]=useState(false);
 const {theme}=useTheme();
 const token=new URLSearchParams((window.location.hash.split('?')[1]||'')).get('token')||'';
 async function submit(e:React.FormEvent){e.preventDefault();setError('');if(password.length<8){setError('La contraseña debe tener al menos 8 caracteres.');return}if(password!==confirm){setError('Las contraseñas no coinciden.');return}setLoading(true);try{await resetPassword(token,password);setDone(true)}catch(err:any){setError(err?.message||'El enlace no es válido o ya caducó.')}finally{setLoading(false)}}
 return <div className="bf-auth-card"><Header title="Crear nueva contraseña" subtitle="Elige una contraseña segura para tu cuenta."/><Card style={{padding:24}}>{done?<div role="status"><h2>Contraseña actualizada</h2><p>Ya puedes entrar con tu nueva contraseña.</p><a href="#/login">Iniciar sesión</a></div>:!token?<p role="alert">El enlace no contiene un token válido. Solicita uno nuevo.</p>:<form onSubmit={submit}>{error&&<p role="alert" style={{color:theme.colors.error}}>{error}</p>}<FormField label="Nueva contraseña" type="password" value={password} onChange={setPassword} required disabled={loading}/><FormField label="Confirmar contraseña" type="password" value={confirm} onChange={setConfirm} required disabled={loading}/><button className="bf-button bf-button-primary" type="submit" disabled={loading}>{loading?'Actualizando…':'Guardar contraseña'}</button></form>}</Card></div>
}
