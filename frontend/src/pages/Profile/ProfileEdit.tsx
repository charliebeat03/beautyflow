import React,{useEffect,useState} from 'react';
import {getMe,getMyProfile,saveProfile,createProfessionalRequest,createProfessionalProfile,getMyProfessionalRequest,submitMyProfessionalRequest,getProvincias,getMunicipios,getCategorias,uploadImage,updateMyAvatar,updateMyAccount,requestEmailChange} from '../../api';
import {FormField} from '../../components/Form';
import {useToast} from '../../components/Toast';
import Icon from '../../components/Icon';
import PageHeader from '../../components/ui/PageHeader';
import StatePanel from '../../components/ui/StatePanel';
import ThemeToggle from '../../components/ThemeToggle';
import hero from '../../assets/defaults/default-cover.png.jpg';
import defaultUser from '../../assets/defaults/default-user.jpg';
import {compressImage} from '../../utils/compressImage';

const API_BASE=(import.meta.env.VITE_API_BASE??(import.meta.env.DEV?'http://localhost:3000':'')).replace(/\/$/,'');
function imageUrl(value:string){return value?(value.startsWith('http')?value:`${API_BASE}${value.startsWith('/')?'':'/'}${value}`):''}
export default function ProfileEdit(){
 const [id,setId]=useState<string|null>(null);
 const [role,setRole]=useState<string|null>(null);
 const [nombre,setNombre]=useState(''),[descripcion,setDescripcion]=useState(''),[whatsapp,setWhatsapp]=useState(''),[direccion,setDireccion]=useState(''),[instagram,setInstagram]=useState(''),[experiencia,setExperiencia]=useState(0),[modalidad,setModalidad]=useState<'LOCAL'|'DOMICILIO'|'AMBOS'>('LOCAL');
 const [categoria,setCategoria]=useState(''),[provincia,setProvincia]=useState(''),[municipio,setMunicipio]=useState('');
 const [provincias,setProvincias]=useState<any[]>([]),[municipios,setMunicipios]=useState<any[]>([]),[categorias,setCategorias]=useState<any[]>([]);
 const [loading,setLoading]=useState(true),[loadError,setLoadError]=useState('');
 const [cover,setCover]=useState(''),[avatar,setAvatar]=useState('');
 const [coverBusy,setCoverBusy]=useState(false),[avatarBusy,setAvatarBusy]=useState(false),[saving,setSaving]=useState(false);
 const [requestStatus,setRequestStatus]=useState<string|null>(null),[reviewReason,setReviewReason]=useState(''),[profileVisible,setProfileVisible]=useState(false);
 const [accountName,setAccountName]=useState(''),[accountSurname,setAccountSurname]=useState(''),[accountPhone,setAccountPhone]=useState(''),[accountEmail,setAccountEmail]=useState(''),[emailToChange,setEmailToChange]=useState(''),[emailSaving,setEmailSaving]=useState(false);
 const [currentPassword,setCurrentPassword]=useState(''),[newPassword,setNewPassword]=useState(''),[accountSaving,setAccountSaving]=useState(false);
 const {show}=useToast();

 useEffect(()=>{let active=true;(async()=>{setLoading(true);setLoadError('');try{
  const [me,ps,cs]=await Promise.all([getMe(),getProvincias(),getCategorias()]);
  if(!active)return;
  setRole(me?.data?.user?.rol_nombre||null);
  setProvincias(Array.isArray(ps)?ps:ps?.provincias||[]);
  setCategorias(Array.isArray(cs)?cs:cs?.categorias||[]);
  setAvatar(me?.data?.user?.foto_perfil||'');setAccountName(me?.data?.user?.nombre||'');setAccountSurname(me?.data?.user?.apellido||'');setAccountPhone(me?.data?.user?.telefono||'');setAccountEmail(me?.data?.user?.email||'');
  const pid=me?.data?.user?.perfil_id;
  if(pid){const r=await getMyProfile();if(!active)return;const p=r?.data||r;setId(pid);setNombre(p.nombre_negocio||'');setDescripcion(p.descripcion||'');setWhatsapp(p.whatsapp||'');setDireccion(p.direccion_referencia||'');setInstagram(p.instagram||'');setExperiencia(Number(p.anios_experiencia)||0);setModalidad(p.modalidad_servicio||'LOCAL');setCover(p.foto_portada||'');setCategoria(p.categoria_id||'');setProvincia(p.provincia_id||'');setMunicipio(p.municipio_id||'');setProfileVisible(Boolean(p.visible));const q=await getMyProfessionalRequest().catch(()=>null);if(!active)return;setRequestStatus((q?.data?.estado||q?.estado)==='APROBADA'?'PUBLICADO':q?.data?.estado||q?.estado||p.estado_publicacion||null);setReviewReason(q?.data?.motivo_revision||q?.motivo_revision||'')}
  else{const q=await getMyProfessionalRequest().catch(()=>null);if(!active)return;setRequestStatus(q?.data?.estado||q?.estado||null)}
 }catch(e:any){if(active)setLoadError(e?.message||'No se pudo cargar tu información')}finally{if(active)setLoading(false)}})();return()=>{active=false}},[]);
 useEffect(()=>{if(!provincia){setMunicipios([]);return}let active=true;getMunicipios(provincia).then((r:any)=>{if(active)setMunicipios(Array.isArray(r)?r:r?.municipios||[])}).catch((e:any)=>{if(active)show(e?.message||'No se pudieron cargar los municipios','error')});return()=>{active=false}},[provincia]);

 async function upload(file:File,kind:'cover'|'avatar'){
  const valid=['image/jpeg','image/png','image/webp'];
  if(!valid.includes(file.type)){show('Usa una imagen JPG, PNG o WebP.','error');return}
  if(file.size>5*1024*1024){show('La imagen no puede superar 5 MB.','error');return}
  const setBusy=kind==='cover'?setCoverBusy:setAvatarBusy;setBusy(true);
  try{const optimized=await compressImage(file);const result=await uploadImage(optimized);const url=imageUrl(result?.url||'');if(!url)throw new Error('El servidor no devolvió la dirección de la imagen');if(kind==='cover')setCover(url);else setAvatar(url);show(kind==='cover'?'Portada actualizada':'Foto de perfil actualizada','success')}
  catch(e:any){show(e?.message||'No se pudo subir la imagen','error')}
  finally{setBusy(false)}
 }
 async function sendEmailChange(){
  setEmailSaving(true);
  try{await requestEmailChange(emailToChange);setEmailToChange('');show('Te enviamos un enlace para confirmar el nuevo correo.','success')}
  catch(e:any){show(e?.message||'No se pudo solicitar el cambio de correo.','error')}
  finally{setEmailSaving(false)}
 }
 async function saveAccount(e:React.FormEvent){
  e.preventDefault();setAccountSaving(true);
  try{await updateMyAccount({nombre:accountName,apellido:accountSurname,telefono:accountPhone,...(newPassword?{currentPassword,newPassword}:{})});setCurrentPassword('');setNewPassword('');show('Datos de tu cuenta actualizados.','success')}
  catch(e:any){show(e?.message||'No se pudieron actualizar los datos de tu cuenta.','error')}
  finally{setAccountSaving(false)}
 }
 async function togglePublicProfile(){
  if(!id)return;setSaving(true);
  try{await saveProfile(id,{visible:!profileVisible});setProfileVisible(v=>!v);show(!profileVisible?'Tu perfil vuelve a estar visible en Explorar.':'Tu perfil se ocultó del directorio.','success')}
  catch(e:any){show(e?.message||'No se pudo cambiar la visibilidad del perfil.','error')}
  finally{setSaving(false)}
 }
 async function submitForReview(){
  if(!id){show('Guarda primero tu perfil profesional.','error');return}
  if(!nombre.trim()||!categoria||!municipio||!whatsapp.trim()){show('Completa nombre del negocio, especialidad, municipio y WhatsApp.','error');return}
  setSaving(true);
  try{
   await saveProfile(id,{nombre_negocio:nombre.trim(),descripcion:descripcion.trim(),whatsapp:whatsapp.trim(),direccion_referencia:direccion.trim(),instagram:instagram.trim()||undefined,anios_experiencia:experiencia,modalidad_servicio:modalidad,categoria_id:categoria,municipio_id:municipio,foto_portada:cover||undefined});
   const result=await submitMyProfessionalRequest();
   setRequestStatus(result?.data?.estado||'PENDIENTE');setReviewReason('');
   show('Tu perfil se envió al equipo para revisión.','success');
  }catch(e:any){show(e?.message||'No se pudo enviar el perfil a revisión.','error')}
  finally{setSaving(false)}
 }
 async function submit(e:React.FormEvent){
  e.preventDefault();if(!nombre.trim()){show('El nombre del negocio es obligatorio','error');return}
  if(whatsapp.trim()&&!/^[+\d\s()-]{6,30}$/.test(whatsapp.trim())){show('Revisa el número de WhatsApp.','error');return}
  setSaving(true);
  try{
   if(!id&&role==='PROFESIONAL'){await createProfessionalProfile({nombre_negocio:nombre.trim(),descripcion:descripcion.trim(),whatsapp:whatsapp.trim(),direccion_referencia:direccion.trim(),instagram:instagram.trim()||undefined,anios_experiencia:experiencia,modalidad_servicio:modalidad,categoria_id:categoria||undefined,municipio_id:municipio||undefined,foto_portada:cover||undefined});show('Perfil profesional creado','success');window.dispatchEvent(new Event('beautyflow:session-changed'));window.location.hash='#/'}
   else if(!id){await createProfessionalRequest({nombre_negocio:nombre.trim(),descripcion:descripcion.trim(),whatsapp:whatsapp.trim(),categoria_id:categoria||undefined,municipio_id:municipio||undefined});setRequestStatus('PENDIENTE');show('Solicitud enviada para aprobación','success')}
   else{await saveProfile(id,{nombre_negocio:nombre.trim(),descripcion:descripcion.trim(),whatsapp:whatsapp.trim(),direccion_referencia:direccion.trim(),instagram:instagram.trim()||undefined,anios_experiencia:experiencia,modalidad_servicio:modalidad,categoria_id:categoria||undefined,municipio_id:municipio||undefined,foto_portada:cover||undefined});if(avatar)await updateMyAvatar(avatar);show('Perfil guardado correctamente','success')}
  }catch(e:any){show(e?.message||'No se pudieron guardar los cambios','error')}
  finally{setSaving(false)}
 }
 if(loading)return <div className="bf-page"><PageHeader eyebrow="MI ESTUDIO" title="Mi perfil profesional"/><StatePanel kind="loading" title="Cargando tu perfil"/></div>;
 if(loadError)return <div className="bf-page"><PageHeader eyebrow="MI ESTUDIO" title="Mi perfil profesional"/><StatePanel kind="error" title="No se pudo cargar el perfil" description={loadError} actionLabel="Volver a intentar" onAction={()=>window.location.reload()}/></div>;
 return <div className="bf-page bf-profile-edit-page">
  <PageHeader eyebrow="MI ESTUDIO" title={id?'Editar perfil profesional':role==='PROFESIONAL'?'Completar perfil profesional':'Solicitar perfil profesional'} description={role==='PROFESIONAL'?'Completa la información básica de tu negocio para empezar a gestionar tus servicios.':'Cuida la primera impresión: esta información ayuda a tus clientas a conocerte y encontrarte.'} action={id?{label:"Ver perfil público",href:'#/profile',variant:'secondary'}:undefined}/>
  {!id&&role!=='PROFESIONAL'&&requestStatus&&<div className="bf-profile-request-status"><div><strong>Solicitud {requestStatus.toLowerCase()}</strong><p>Tu solicitud ya está registrada.</p></div></div>}
  {role==='PROFESIONAL'&&id&&<section className="bf-profile-request-status" aria-live="polite"><div><strong>{requestStatus==='PENDIENTE'?'Perfil enviado a revisión':requestStatus==='PUBLICADO'?(profileVisible?'Perfil aprobado y publicado':'Perfil aprobado, pero oculto'):requestStatus==='RECHAZADA'?'El perfil necesita cambios':'Perfil en borrador'}</strong><p>{requestStatus==='PENDIENTE'?'El perfil no aparece en el directorio mientras el equipo lo revisa.':requestStatus==='PUBLICADO'?'Tu perfil puede recibir visitas y reservas.':requestStatus==='RECHAZADA'?'Revisa los datos y vuelve a enviarlo.':'Completa los datos y envíalo cuando esté listo. El perfil seguirá privado hasta su aprobación.'}</p>{requestStatus==='RECHAZADA'&&reviewReason&&<p><strong>Motivo indicado por el equipo:</strong> {reviewReason}</p>}</div>{['BORRADOR','RECHAZADA'].includes(requestStatus||'')&&<button type="button" className="bf-button bf-button-primary" onClick={submitForReview} disabled={saving}>Enviar a revisión</button>}{requestStatus==='PUBLICADO'&&<button type="button" className="bf-button bf-button-secondary" onClick={togglePublicProfile} disabled={saving}>{profileVisible?'Ocultar perfil':'Volver a publicar'}</button>}</section>}

  <section className="bf-profile-edit-card bf-account-edit-section"><div className="bf-profile-edit-section-head"><div><span className="bf-calendar-eyebrow">CUENTA PERSONAL</span><h2>Tus datos de acceso</h2><p>Estos datos identifican a la persona propietaria del negocio.</p></div></div><form onSubmit={saveAccount} className="bf-account-edit-form"><FormField label="Nombre" value={accountName} onChange={setAccountName} required disabled={accountSaving}/><FormField label="Apellidos" value={accountSurname} onChange={setAccountSurname} disabled={accountSaving}/><FormField label="Teléfono" value={accountPhone} onChange={setAccountPhone} disabled={accountSaving}/><label className="bf-profile-field">Correo actual<input value={accountEmail} readOnly disabled/></label><FormField label="Nuevo correo" type="email" value={emailToChange} onChange={setEmailToChange} disabled={emailSaving}/><button type="button" className="bf-button bf-button-secondary" disabled={emailSaving||!emailToChange.trim()} onClick={sendEmailChange}>{emailSaving?'Enviando…':'Enviar verificación de correo'}</button><FormField label="Contraseña actual (para cambiarla)" type="password" value={currentPassword} onChange={setCurrentPassword} disabled={accountSaving}/><FormField label="Nueva contraseña" type="password" value={newPassword} onChange={setNewPassword} disabled={accountSaving}/><button className="bf-button bf-button-secondary" disabled={accountSaving}>{accountSaving?'Guardando…':'Guardar datos personales'}</button></form></section>
  <form onSubmit={submit} className="bf-profile-edit-form">
   <section className="bf-profile-edit-card">
    <div className="bf-profile-edit-section-head"><div><span className="bf-calendar-eyebrow">IDENTIDAD VISUAL</span><h2>Las imágenes de tu estudio</h2><p>Usa fotografías claras y actuales. JPG, PNG o WebP, máximo 5 MB cada una.</p></div></div>
    <div className="bf-profile-image-preview"><div className="bf-profile-cover-preview"><img src={imageUrl(cover)||hero} alt="Vista previa de portada"/><label className="bf-image-change-button">{coverBusy?'Subiendo…':'Cambiar portada'}<input type="file" accept="image/jpeg,image/png,image/webp" disabled={coverBusy} onChange={e=>{const file=e.target.files?.[0];if(file)upload(file,'cover');e.currentTarget.value=''}}/></label></div><div className="bf-profile-avatar-preview"><img src={imageUrl(avatar)||defaultUser} alt="Vista previa de foto de perfil"/><label className="bf-avatar-change-button" aria-label="Cambiar foto de perfil"><Icon name="image" size={14}/><input type="file" accept="image/jpeg,image/png,image/webp" disabled={avatarBusy} onChange={e=>{const file=e.target.files?.[0];if(file)upload(file,'avatar');e.currentTarget.value=''}}/></label></div></div>
   </section>
   <section className="bf-profile-edit-card">
    <div className="bf-profile-edit-section-head"><div><span className="bf-calendar-eyebrow">INFORMACIÓN PÚBLICA</span><h2>Cuéntales quién eres</h2><p>Los datos marcados son necesarios para publicar tu perfil.</p></div></div>
    <div className="bf-profile-form-grid">
     <label className="bf-profile-field bf-profile-field-wide">Nombre del negocio<input value={nombre} onChange={e=>setNombre(e.target.value)} required maxLength={120} placeholder="Ej. Yeli Nails Studio"/></label>
     <label className="bf-profile-field">Especialidad<select value={categoria} onChange={e=>setCategoria(e.target.value)}><option value="">Selecciona una categoría</option>{categorias.map(c=><option key={c.id} value={c.id}>{c.nombre}</option>)}</select></label>
     <label className="bf-profile-field">WhatsApp<input value={whatsapp} onChange={e=>setWhatsapp(e.target.value)} placeholder="Ej. +53 5000 0000" maxLength={30} inputMode="tel"/></label>
     <label className="bf-profile-field">Instagram (opcional)<input value={instagram} onChange={e=>setInstagram(e.target.value)} placeholder="@tuestudio" maxLength={120}/></label>
     <label className="bf-profile-field">Años de experiencia<input type="number" min={0} max={80} value={experiencia} onChange={e=>setExperiencia(Math.max(0,Math.min(80,Number(e.target.value)||0)))}/></label>
     <label className="bf-profile-field">Modalidad de servicio<select value={modalidad} onChange={e=>setModalidad(e.target.value as any)}><option value="LOCAL">En mi local</option><option value="DOMICILIO">A domicilio</option><option value="AMBOS">En mi local y a domicilio</option></select></label>
     <label className="bf-profile-field bf-profile-field-wide">Dirección o referencia (opcional si trabajas a domicilio)<input value={direccion} onChange={e=>setDireccion(e.target.value)} maxLength={250} placeholder="Calle, número, reparto o referencia"/></label>
     <label className="bf-profile-field">Provincia<select value={provincia} onChange={e=>{setProvincia(e.target.value);setMunicipio('')}}><option value="">Selecciona una provincia</option>{provincias.map(p=><option key={p.id} value={p.id}>{p.nombre}</option>)}</select></label>
     <label className="bf-profile-field">Municipio<select value={municipio} disabled={!provincia} onChange={e=>setMunicipio(e.target.value)}><option value="">Selecciona un municipio</option>{municipios.map(m=><option key={m.id} value={m.id}>{m.nombre}</option>)}</select></label>
     <label className="bf-profile-field bf-profile-field-wide">Descripción<textarea value={descripcion} onChange={e=>setDescripcion(e.target.value)} maxLength={1000} rows={5} placeholder="Cuéntales qué servicios ofreces, cómo trabajas y qué hace especial tu estudio."/><span>{descripcion.length}/1000 caracteres</span></label>
    </div>
   </section>
   <div className="bf-profile-edit-actions"><a className="bf-button bf-button-secondary" href="#/">Cancelar</a><button className="bf-button bf-button-primary" disabled={saving||coverBusy||avatarBusy}>{saving?'Guardando…':id?'Guardar cambios':role==='PROFESIONAL'?'Crear perfil':'Enviar solicitud'}</button></div>
  </form>
  <section className="bf-account-preferences" aria-labelledby="bf-professional-appearance-title"><div><span className="bf-eyebrow">PREFERENCIAS</span><h2 id="bf-professional-appearance-title">Apariencia</h2><p>Elige cómo quieres ver tu espacio de trabajo.</p></div><ThemeToggle size="md" showLabel/></section>
 </div>;
}
