import React,{useState} from 'react';
import {requestPasswordReset} from '../../api';
import Header from '../../components/Header';
import Card from '../../components/Card';
import {FormField} from '../../components/Form';
import {useTheme} from '../../hooks/useTheme';

export default function ForgotPassword(){
 const [email,setEmail]=useState(''),[error,setError]=useState(''),[sent,setSent]=useState(false),[loading,setLoading]=useState(false);
 const {theme}=useTheme();
 async function submit(e:React.FormEvent){e.preventDefault();setError('');setLoading(true);try{await requestPasswordReset(email);setSent(true)}catch(err:any){setError(err?.message||'No se pudo solicitar el enlace.')}finally{setLoading(false)}}
 return <div className="bf-auth-card"><Header title="Recuperar contraseña" subtitle="Te enviaremos un enlace seguro para crear una nueva contraseña."/><Card style={{padding:24}}>{sent?<div role="status"><h2>Revisa tu correo</h2><p>Si existe una cuenta asociada, recibirás un enlace para restablecer la contraseña. Revisa también la carpeta de correo no deseado.</p><a href="#/login">Volver a iniciar sesión</a></div>:<form onSubmit={submit}>{error&&<p role="alert" style={{color:theme.colors.error}}>{error}</p>}<FormField label="Correo electrónico" type="email" value={email} onChange={setEmail} required disabled={loading} placeholder="tu@email.com"/><button className="bf-button bf-button-primary" type="submit" disabled={loading}>{loading?'Enviando…':'Enviar enlace'}</button></form>}</Card></div>
}
