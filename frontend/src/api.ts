const BASE = (import.meta.env.VITE_API_BASE ?? (import.meta.env.DEV ? 'http://localhost:3000' : '')).replace(/\/$/, '');

async function apiCall(method: string, endpoint: string, body?: unknown, retry = true): Promise<any> {
  const options: RequestInit = { method, headers: { 'Content-Type': 'application/json' }, credentials: 'include' };
  if (body !== undefined) options.body = JSON.stringify(body);
  let res: Response;
  try { res = await fetch(`${BASE}${endpoint}`, options); }
  catch { throw new Error('No se pudo conectar con BeautyFlow'); }
  if (res.status === 401 && retry && !endpoint.includes('/auth/refresh') && !endpoint.includes('/auth/login')) {
    try { await apiCall('POST','/api/v1/auth/refresh',undefined,false); return apiCall(method,endpoint,body,false); } catch { /* fall through */ }
  }
  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json().catch(()=>({})) : await res.text().catch(()=>'');
  if (!res.ok) {
    const message = typeof data === 'object' && data ? data.message || data.error || `HTTP ${res.status}` : `HTTP ${res.status}`;
    throw new Error(String(message));
  }
  return data;
}

export const get = (endpoint: string) => apiCall('GET', endpoint);
export const post = (endpoint: string, body?: unknown) => apiCall('POST', endpoint, body);
export const patch = (endpoint: string, body?: unknown) => apiCall('PATCH', endpoint, body);
export const del = (endpoint: string) => apiCall('DELETE', endpoint);

function notifySessionChanged() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('beautyflow:session-changed'));
}
export async function register(nombre: string, email: string, password: string, accountType: 'CLIENTE'|'PROFESIONAL' = 'CLIENTE') {
  const result = await post('/api/v1/auth/register', { nombre, email, password, accountType });
  if (result?.success) notifySessionChanged();
  return result;
}
export async function login(email: string, password: string) {
  const result = await post('/api/v1/auth/login', { email, password });
  if (result?.success) notifySessionChanged();
  return result;
}
export async function logout() {
  const result = await post('/api/v1/auth/logout');
  notifySessionChanged();
  return result;
}
export async function refreshToken() { return post('/api/v1/auth/refresh'); }
export async function requestPasswordReset(email:string){return post('/api/v1/auth/password/forgot',{email})}
export async function resetPassword(token:string,password:string){return post('/api/v1/auth/password/reset',{token,password})}
export async function getMe() { return get('/api/v1/auth/me'); }
export async function updateMyAccount(data:{nombre?:string;apellido?:string;telefono?:string;currentPassword?:string;newPassword?:string}){const result=await patch('/api/v1/auth/me',data);notifySessionChanged();return result}
export async function updateMyAvatar(url:string){return apiCall('PUT','/api/v1/auth/me/avatar',{url});}
export async function deleteAccount(){const result=await del('/api/v1/auth/account');notifySessionChanged();return result;}

export async function createProfessionalProfile(payload: unknown) { return post('/api/v1/professional-profile', payload); }
export async function getMyProfile(){return get('/api/v1/professional-profile/me');}
export async function getProfileById(id: string) { return get(`/api/v1/professional-profile/${id}`); }
export async function getProfileBySlug(slug: string) { return get(`/api/v1/professional-profile/slug/${encodeURIComponent(slug)}`); }
export async function saveProfile(id: string, payload: unknown) { return apiCall('PUT', `/api/v1/professional-profile/${id}`, payload); }

export async function getServiceById(id: string) { return get(`/api/v1/services/${id}`); }
export async function getServicesByProfile(perfilId: string) { return get(`/api/v1/services/perfil/${perfilId}`); }
export async function createService(payload: unknown) { return post('/api/v1/services', payload); }
export async function updateService(id:string,payload:unknown){return apiCall('PUT',`/api/v1/services/${id}`,payload);}
export async function deleteService(id:string){return del(`/api/v1/services/${id}`);}
export async function getAvailability(perfilId: string, fecha?: string) { return get(`/api/v1/availability/perfil/${perfilId}${fecha ? `?fecha=${encodeURIComponent(fecha)}` : ''}`); }
export async function getMyAvailability(perfilId:string,fecha?:string){return get(`/api/v1/availability/my/${perfilId}${fecha?'?fecha='+encodeURIComponent(fecha):''}`)}
export async function getWeeklySchedule(perfilId:string){return get(`/api/v1/availability/weekly/${perfilId}`)}
export async function saveWeeklySchedule(perfilId:string,entries:any[]){return apiCall('PUT',`/api/v1/availability/weekly/${perfilId}`,{entries})}
export async function addDayOff(perfilId:string,fecha:string,nota?:string){return post(`/api/v1/availability/days-off/${perfilId}`,{fecha,nota})}
export async function removeDayOff(perfilId:string,fecha:string){return del(`/api/v1/availability/days-off/${perfilId}/${fecha}`)}

export async function createAvailability(payload: unknown) { return post('/api/v1/availability', payload); }
export async function updateAvailability(id:string,payload:unknown){return apiCall('PUT',`/api/v1/availability/${id}`,payload);}
export async function deleteAvailability(id:string){return del(`/api/v1/availability/${id}`);}

export async function getCatalogByProfile(perfilId: string) { return get(`/api/v1/catalog/perfil/${perfilId}`); }
export async function getMyCatalog() { return get('/api/v1/catalog/mine'); }
export async function createCatalogItem(payload: unknown) { return post('/api/v1/catalog', payload); }
export async function updateCatalogItem(id:string,payload:unknown){return apiCall('PUT',`/api/v1/catalog/${id}`,payload);}
export async function deleteCatalogItem(id:string){return del(`/api/v1/catalog/${id}`);}
export async function deleteCatalogImage(id:string){return del(`/api/v1/catalog/images/${id}`);}
export async function addImageToCatalog(catalogoId: string, url: string) { return post(`/api/v1/catalog/${catalogoId}/images`, { url }); }

export async function createReservation(payload: unknown) { return post('/api/v1/reservations', payload); }
export async function getReservations() { return get('/api/v1/reservations'); }
export async function getReservationById(id: string) { return get(`/api/v1/reservations/${id}`); }
export async function cancelReservation(id: string) { return post(`/api/v1/reservations/${id}/cancel`); }
export async function manageProfessionalReservation(id:string,data:{action:'ACCEPT'|'REJECT'|'RESCHEDULE';reason?:string;availability_id?:string}){return post(`/api/v1/reservations/${id}/manage`,data)}

export async function addFavorite(perfilId: string) { return post('/api/v1/favorites', { perfil_id: perfilId }); }
export async function removeFavorite(perfilId: string) { return del(`/api/v1/favorites/${perfilId}`); }
export async function getMyFavorites() { return get('/api/v1/favorites'); }
export async function isFavorite(perfilId: string) { return get(`/api/v1/favorites/check/${perfilId}`); }
export async function getFavoritesCount(perfilId: string) { return get(`/api/v1/favorites/count/${perfilId}`); }

export async function createRating(data: { reserva_id: string; profesional_id: string; puntuacion: number; comentario?: string }) { return post('/api/v1/ratings', data); }
export async function getRatings(profesionalId: string) { return get(`/api/v1/ratings/professional/${profesionalId}`); }
export async function getProfessionalStats(profesionalId: string) { return get(`/api/v1/ratings/professional/${profesionalId}/stats`); }
export async function getProfessionalStatsByProfile(perfilId: string) { return get(`/api/v1/ratings/profile/${perfilId}/stats`); }
export async function getRatingById(id: string) { return get(`/api/v1/ratings/${id}`); }
export async function updateRating(id: string, data: { puntuacion?: number; comentario?: string }) { return patch(`/api/v1/ratings/${id}`, data); }

export async function getNotifications(limit = 50, offset = 0) { return get(`/api/v1/notifications?limit=${limit}&offset=${offset}`); }
export async function getUnreadNotifications() { return get('/api/v1/notifications/unread/list'); }
export async function getUnreadCount() { return get('/api/v1/notifications/unread/count'); }
export async function markNotificationAsRead(id: string) { return patch(`/api/v1/notifications/${id}/read`); }
export async function markAllNotificationsAsRead() { return patch('/api/v1/notifications/read/all'); }
export async function deleteNotification(id: string) { return del(`/api/v1/notifications/${id}`); }

export async function getProvincias() { return get('/api/v1/directory/provincias'); }
export async function getMunicipios(provinciaId: string) { return get(`/api/v1/directory/municipios/${provinciaId}`); }
export async function getCategorias() { return get('/api/v1/directory/categorias'); }
export async function searchProfessionals(filters: { provincia_id?: string; municipio_id?: string; categoria_id?: string; limit?: number; offset?: number }) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => { if (value) params.append(key, String(value)); });
  return get(`/api/v1/directory/search?${params.toString()}`);
}

export async function getPlans() { return get('/api/v1/subscriptions/plans'); }
export async function getPlanById(id: string) { return get(`/api/v1/subscriptions/plans/${id}`); }
export async function subscribe(planId: string) { return post('/api/v1/subscriptions/subscribe', { plan_id: planId }); }
export async function getMySubscription() { return get('/api/v1/subscriptions/my'); }
export async function renewSubscription() { return post('/api/v1/subscriptions/renew'); }
export async function cancelSubscription(id:string){return apiCall('PUT',`/api/v1/subscriptions/cancel/${id}`);}
export async function getSubscriptionHistory(){return get('/api/v1/subscriptions/history');}

export async function createPayment(data: { suscripcion_id: string; monto: number; proveedor: string; proveedor_id: string; metodo_pago?: string; referencia?: string }) { return post('/api/v1/payments', data); }
export async function getMyPayments() { return get('/api/v1/payments'); }
export async function getPaymentById(id: string) { return get(`/api/v1/payments/${id}`); }
export async function getAuditLogs(limit = 100, offset = 0) { return get(`/api/v1/audit?limit=${limit}&offset=${offset}`); }
export async function getPendingPayments() { return get('/api/v1/payments/admin/pending'); }
export async function getAdminPayments(){return get('/api/v1/payments/admin/all');}
export async function approvePayment(id: string) { return post(`/api/v1/payments/admin/${id}/approve`); }
export async function rejectPayment(id: string, razon?: string) { return post(`/api/v1/payments/admin/${id}/reject`, { razon }); }

export async function getVAPIDPublicKey() { return get('/api/v1/push/vapid-key'); }
export async function subscribeToPush(subscription: unknown) { return post('/api/v1/push/subscribe', { subscription }); }
export async function unsubscribeFromPush(endpoint: string) { return post('/api/v1/push/unsubscribe', { endpoint }); }
export async function getPushSubscriptions() { return get('/api/v1/push/subscriptions'); }
export async function sendTestPush() { return post('/api/v1/push/test'); }

export async function createProfessionalRequest(payload: unknown) { return post('/api/v1/professional-requests', payload); }
export async function getMyProfessionalRequest() { return get('/api/v1/professional-requests/my'); }
export async function submitMyProfessionalRequest() { return post('/api/v1/professional-requests/submit'); }

export async function getAdminDashboard(){return get('/api/v1/admin/dashboard');}
export async function getAdminUsers(params=''){return get(`/api/v1/admin/users${params?`?${params}`:''}`);}
export async function getAdminProfessionals(){return get('/api/v1/admin/professionals');}
export async function getAdminSubscriptions(){return get('/api/v1/admin/subscriptions');}
export async function getAdminPlans(){return get('/api/v1/admin/plans');}
export async function createAdminPlan(data:unknown){return post('/api/v1/admin/plans',data);}
export async function updateAdminPlan(id:string,data:unknown){return patch(`/api/v1/admin/plans/${id}`,data);}
export async function suspendUser(id:string){return apiCall('PUT',`/api/v1/admin/users/${id}/suspend`);}
export async function activateUser(id:string){return apiCall('PUT',`/api/v1/admin/users/${id}/activate`);}
export async function createSpecialBenefit(data:unknown){return post('/api/v1/admin/benefits',data);}
export async function getAdminBenefits(){return get('/api/v1/admin/benefits')}
export async function revokeSpecialBenefit(id:string){return del('/api/v1/admin/benefits/'+id)}
export async function createFeatureFlag(data:unknown){return post('/api/v1/admin/feature-flags',data);}
export async function deleteFeatureFlag(id:string){return del(`/api/v1/admin/feature-flags/${id}`);}
export async function sendTesterFeedback(data:unknown){return post('/api/v1/features/tester/feedback',data);}

async function optimizeImageForUpload(file:File):Promise<File>{
 if(!['image/jpeg','image/png','image/webp'].includes(file.type))return file;
 if(typeof createImageBitmap!=='function'||typeof document==='undefined')return file;
 if(file.size>20*1024*1024)throw new Error('La imagen supera 20 MB. Reduce su tamaño antes de subirla.');
 let bitmap:ImageBitmap|undefined;
 try{
  bitmap=await createImageBitmap(file);
  const longest=Math.max(bitmap.width,bitmap.height);
  const scale=Math.min(1,1600/longest);
  if(scale===1&&file.size<=350*1024)return file;
  const canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(bitmap.width*scale));
  canvas.height=Math.max(1,Math.round(bitmap.height*scale));
  const context=canvas.getContext('2d');
  if(!context)return file;
  context.drawImage(bitmap,0,0,canvas.width,canvas.height);
  const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/webp',0.82));
  if(!blob||blob.size>=file.size)return file;
  const name=file.name.replace(/\.[^.]+$/,'')+'.webp';
  return new File([blob],name,{type:'image/webp',lastModified:file.lastModified});
 }catch{return file;}
 finally{bitmap?.close();}
}
export async function uploadImage(file:File){
 const optimized=await optimizeImageForUpload(file);
 const form=new FormData();form.append('image',optimized);
 const res=await fetch(`${BASE}/api/v1/media/image`,{method:'POST',credentials:'include',body:form});
 const data=await res.json().catch(()=>({}));
 if(!res.ok)throw new Error(data.message||'No se pudo subir la imagen');
 return data;
}

export async function getProfessionalClients(){return get('/api/v1/professional-clients')}
export async function addProfessionalClientNote(cliente_id:string,nota:string){return post('/api/v1/professional-clients/notes',{cliente_id,nota})}
export async function deleteProfessionalClientNote(noteId:string){return del('/api/v1/professional-clients/notes/'+noteId)}

export async function requestEmailChange(email:string){return post('/api/v1/auth/email/change-request',{email})}
export async function confirmEmailChange(token:string){return post('/api/v1/auth/email/confirm',{token})}

export async function getSocketToken(){const r=await get('/api/v1/auth/socket-token');return r?.data?.token||r?.token}
