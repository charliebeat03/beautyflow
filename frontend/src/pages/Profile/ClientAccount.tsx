import React, { useEffect, useState } from 'react';
import { getMe, logout, updateMyAccount,requestEmailChange } from '../../api';
import {FormField} from '../../components/Form';
import Icon from '../../components/Icon';
import PageHeader from '../../components/ui/PageHeader';
import StatePanel from '../../components/ui/StatePanel';
import ThemeToggle from '../../components/ThemeToggle';
import {useToast} from '../../components/Toast';

type AccountUser = {
  nombre?: string;
  apellido?: string;
  email?: string;
  telefono?: string;
  foto_perfil?: string;
  email_verificado?: boolean;
  created_at?: string;
};

function initials(user: AccountUser) {
  return [user.nombre, user.apellido].filter(Boolean).map(value => value?.trim()[0] || '').join('').toUpperCase() || 'BF';
}

export default function ClientAccount({ role }: { role: string | null }) {
  const {show}=useToast();
  const [user, setUser] = useState<AccountUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing,setEditing]=useState(false);
  const [nombre,setNombre]=useState(''),[apellido,setApellido]=useState(''),[telefono,setTelefono]=useState('');
  const [currentPassword,setCurrentPassword]=useState(''),[newPassword,setNewPassword]=useState(''),[emailToChange,setEmailToChange]=useState(''),[emailSaving,setEmailSaving]=useState(false),[saving,setSaving]=useState(false);

  useEffect(() => {
    let active = true;
    getMe()
      .then((result: any) => {
        if (!active) return;
        const account = result?.data?.user;
        if (!account) throw new Error('No se pudo recuperar la información de tu cuenta.');
        setUser(account);setNombre(account.nombre||'');setApellido(account.apellido||'');setTelefono(account.telefono||'');
      })
      .catch((reason: any) => {
        if (active) setError(reason?.message || 'No se pudo cargar tu cuenta.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  async function saveAccount(e:React.FormEvent){e.preventDefault();setSaving(true);try{const result=await updateMyAccount({nombre,apellido,telefono,...(newPassword?{currentPassword,newPassword}:{})});const updated=result?.data;if(updated)setUser(prev=>prev?{...prev,...updated}:updated);setCurrentPassword('');setNewPassword('');setEditing(false);}catch(err:any){setError(err?.message||'No se pudieron guardar los cambios.')}finally{setSaving(false)}}

  async function sendEmailChange(){setEmailSaving(true);try{await requestEmailChange(emailToChange);setEmailToChange('');show('Te enviamos un enlace para confirmar el nuevo correo.','success')}catch(e:any){setError(e?.message||'No se pudo solicitar el cambio de correo.')}finally{setEmailSaving(false)}}

  async function signOut() {
    await logout().catch(() => undefined);
    window.location.hash = '#/';
  }

  const fullName = [user?.nombre, user?.apellido].filter(Boolean).join(' ') || 'Mi cuenta';
  const memberSince = user?.created_at
    ? new Intl.DateTimeFormat('es-CU', { month: 'long', year: 'numeric' }).format(new Date(user.created_at))
    : null;

  return (
    <div className="bf-page bf-client-account">
      <PageHeader
        eyebrow="TU ESPACIO"
        title="Mi cuenta"
        description="Administra tu experiencia y encuentra rápidamente tus actividades."
        action={{ label: 'Explorar profesionales', href: '#/directory', variant: 'secondary' }}
      />
      {loading ? <StatePanel kind="loading" title="Cargando tu cuenta" /> :
        error || !user ? <StatePanel kind="error" title="No pudimos cargar tu cuenta" description={error || 'Inténtalo de nuevo.'} actionLabel="Reintentar" onAction={() => window.location.reload()} /> :
        <>
          <section className="bf-account-overview">
            <div className="bf-account-avatar">
              {user.foto_perfil ? <img src={user.foto_perfil} alt="" /> : <span>{initials(user)}</span>}
            </div>
            <div className="bf-account-identity">
              <span className="bf-eyebrow">CUENTA PERSONAL</span>
              <h2>{fullName}</h2>
              <p>{user.email || 'Correo no disponible'}</p>
              <div className="bf-account-status">
                <span className={user.email_verificado ? 'is-verified' : 'is-pending'}>{user.email_verificado ? 'Correo verificado' : 'Correo pendiente de verificación'}</span>
                {memberSince && <span>Miembro desde {memberSince}</span>}
              </div>
            </div>
          </section>

          <section className="bf-account-details">
            <div><span>Nombre</span><strong>{fullName}</strong></div>
            <div><span>Correo electrónico</span><strong>{user.email || 'No disponible'}</strong></div>
            <div><span>Teléfono</span><strong>{user.telefono || 'No añadido'}</strong></div>
          </section>

          <section className="bf-account-edit-section">
            <div className="bf-account-section-heading"><div><span className="bf-eyebrow">DATOS PERSONALES</span><h2>Información de tu cuenta</h2></div><button type="button" className="bf-button bf-button-secondary" onClick={()=>setEditing(v=>!v)}>{editing?'Cancelar':'Editar datos'}</button></div>
            {editing?<form onSubmit={saveAccount} className="bf-account-edit-form">
              <FormField label="Nombre" value={nombre} onChange={setNombre} required disabled={saving}/>
              <FormField label="Apellidos" value={apellido} onChange={setApellido} disabled={saving}/>
              <FormField label="Teléfono" value={telefono} onChange={setTelefono} disabled={saving}/>
              <label className="bf-account-email-current">Correo actual<input value={user?.email||''} readOnly disabled/></label>
              <FormField label="Nuevo correo" type="email" value={emailToChange} onChange={setEmailToChange} disabled={emailSaving}/>
              <button type="button" className="bf-button bf-button-secondary" onClick={sendEmailChange} disabled={emailSaving||!emailToChange.trim()}>{emailSaving?'Enviando…':'Enviar verificación de correo'}</button>
              <FormField label="Contraseña actual (solo si deseas cambiarla)" type="password" value={currentPassword} onChange={setCurrentPassword} disabled={saving}/>
              <FormField label="Nueva contraseña" type="password" value={newPassword} onChange={setNewPassword} disabled={saving}/>
              <button className="bf-button bf-button-primary" type="submit" disabled={saving}>{saving?'Guardando…':'Guardar cambios'}</button>
            </form>:<p>Puedes actualizar tu nombre, teléfono y contraseña. El nuevo correo solo se aplicará después de abrir el enlace de verificación.</p>}
          </section>
          <div className="bf-account-section-heading"><div><span className="bf-eyebrow">ACCESO RÁPIDO</span><h2>Tu actividad</h2></div></div>
          <section className="bf-account-shortcuts">
            <a href="#/favorites"><span><Icon name="heart" size={18}/></span><div><strong>Mis favoritos</strong><small>Profesionales que has guardado</small></div><Icon name="chevronRight" size={16}/></a>
            {role !== 'TESTER' && <a href="#/reservations"><span><Icon name="calendar" size={18}/></span><div><strong>Mis reservas</strong><small>Próximas citas e historial</small></div><Icon name="chevronRight" size={16}/></a>}
            {role === 'TESTER' && <a href="#/beta"><span><Icon name="sparkles" size={18}/></span><div><strong>Funciones beta</strong><small>Prueba las novedades habilitadas</small></div><Icon name="chevronRight" size={16}/></a>}
            <a href="#/notifications"><span><Icon name="bell" size={18}/></span><div><strong>Notificaciones</strong><small>Actualizaciones de tus citas</small></div><Icon name="chevronRight" size={16}/></a>
          </section>

          <section className="bf-account-preferences" aria-labelledby="bf-account-preferences-title"><div><span className="bf-eyebrow">PREFERENCIAS</span><h2 id="bf-account-preferences-title">Apariencia</h2><p>Elige cómo quieres ver BeautyFlow.</p></div><ThemeToggle size="md" showLabel/></section>

          <div className="bf-account-footer">
            <p>¿Quieres salir de BeautyFlow en este dispositivo?</p>
            <button className="bf-button bf-button-secondary" onClick={signOut}><Icon name="log-out" size={15}/> Cerrar sesión</button>
          </div>
        </>
      }
    </div>
  );
}
