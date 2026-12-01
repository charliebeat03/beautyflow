# BeautyFlow - Guía de Implementación de Iteraciones 8-15

## Introducción

Este documento proporciona instrucciones detalladas para completar la implementación frontend de las iteraciones 8-15, que ya están completas en el backend.

---

## 📋 Checklist de Implementación

### Fase 1: Frontend Base (Páginas Creadas ✓)

- [x] Componentes reutilizables creados (Avatar, Card, Form, Header)
- [x] Página de Favoritos (`pages/Favorites/FavoritesList.tsx`)
- [x] Página de Valoraciones (`pages/Ratings/RatingsView.tsx`)
- [x] Página de Notificaciones (`pages/Notifications/NotificationCenter.tsx`)
- [x] Página de Directorio (`pages/Directory/Search.tsx`)
- [x] Página de Suscripciones (`pages/Subscription/PlanSelector.tsx`)
- [x] Panel Admin Dashboard (`pages/Admin/Dashboard.tsx`)
- [x] Rutas actualizadas en `App.tsx`

### Fase 2: Integración de API (Próximo Paso)

- [ ] Actualizar `src/api.ts` con funciones para todas las nuevas iteraciones
- [ ] Conectar cada página con sus endpoints correspondientes
- [ ] Implementar manejo de errores y loading states
- [ ] Agregar autenticación donde sea necesario

### Fase 3: Pulido de Diseño

- [ ] Revisar todas las pantallas existentes (Home, Auth, Profile)
- [ ] Aplicar tema consistente a todas las páginas
- [ ] Implementar responsive design en todos los breakpoints
- [ ] Agregar transiciones y animaciones suaves
- [ ] Testing visual en dispositivos reales

### Fase 4: Testing y Validación

- [ ] Tests unitarios para componentes
- [ ] Tests de integración para flujos de usuario
- [ ] Testing manual en navegadores y dispositivos
- [ ] Verificación de performance
- [ ] Validación de seguridad

---

## 🔧 Tareas Específicas

### 1. Actualizar `src/api.ts`

Agregar las siguientes funciones:

```typescript
// Favoritos
export async function addFavorite(perfilId: string) {
  return post('/api/v1/favorites', { perfil_id: perfilId })
}

export async function removeFavorite(perfilId: string) {
  return del(`/api/v1/favorites/${perfilId}`)
}

export async function getMyFavorites() {
  return get('/api/v1/favorites')
}

export async function isFavorite(perfilId: string) {
  return get(`/api/v1/favorites/check/${perfilId}`)
}

// Valoraciones
export async function createRating(data: { 
  reserva_id: string; 
  profesional_id: string; 
  puntuacion: number; 
  comentario?: string 
}) {
  return post('/api/v1/ratings', data)
}

export async function getRatings(profesionalId: string) {
  return get(`/api/v1/ratings/professional/${profesionalId}`)
}

export async function getProfessionalStats(profesionalId: string) {
  return get(`/api/v1/ratings/professional/${profesionalId}/stats`)
}

// Notificaciones
export async function getNotifications(limit = 50, offset = 0) {
  return get(`/api/v1/notifications?limit=${limit}&offset=${offset}`)
}

export async function getUnreadNotifications() {
  return get('/api/v1/notifications/unread/list')
}

export async function getUnreadCount() {
  return get('/api/v1/notifications/unread/count')
}

export async function markNotificationAsRead(id: string) {
  return patch(`/api/v1/notifications/${id}/read`)
}

export async function markAllNotificationsAsRead() {
  return patch('/api/v1/notifications/read/all')
}

// Directorio
export async function getProvincias() {
  return get('/api/v1/directory/provincias')
}

export async function getMunicipios(provinciaId: string) {
  return get(`/api/v1/directory/municipios/${provinciaId}`)
}

export async function getCategorias() {
  return get('/api/v1/directory/categorias')
}

export async function searchProfessionals(filters: {
  provincia_id?: string
  municipio_id?: string
  categoria_id?: string
  limit?: number
  offset?: number
}) {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.append(key, value.toString())
  })
  return get(`/api/v1/directory/search?${params.toString()}`)
}

// Suscripciones
export async function getPlans() {
  return get('/api/v1/subscriptions/plans')
}

export async function getPlan(id: string) {
  return get(`/api/v1/subscriptions/plans/${id}`)
}

export async function subscribe(planId: string) {
  return post('/api/v1/subscriptions/subscribe', { plan_id: planId })
}

export async function getMySubscription() {
  return get('/api/v1/subscriptions/my')
}

export async function renewSubscription() {
  return post('/api/v1/subscriptions/renew')
}

// Pagos
export async function createPayment(data: {
  suscripcion_id: string
  monto: number
  proveedor: string
  proveedor_id: string
}) {
  return post('/api/v1/payments', data)
}

export async function getMyPayments() {
  return get('/api/v1/payments')
}

// Admin
export async function getAuditLogs(limit = 100, offset = 0) {
  return get(`/api/v1/audit?limit=${limit}&offset=${offset}`)
}

export async function getPendingPayments() {
  return get('/api/v1/payments/admin/pending')
}

export async function approvePayment(id: string) {
  return post(`/api/v1/payments/admin/${id}/approve`)
}

export async function rejectPayment(id: string, razon?: string) {
  return post(`/api/v1/payments/admin/${id}/reject`, { razon })
}
```

---

## 📱 Páginas por Completar

### Página: Favoritos
**Archivo:** `pages/Favorites/FavoritesList.tsx` (75% hecha)

**Tareas:**
1. Reemplazar comentario `// TODO` con llamada a `api.getMyFavorites()`
2. Implementar `handleRemoveFavorite` para llamar a `api.removeFavorite()`
3. Agregar navegación al perfil del profesional
4. Agregar feedback visual (skeleton loader, toasts)

---

### Página: Valoraciones
**Archivo:** `pages/Ratings/RatingsView.tsx` (75% hecha)

**Tareas:**
1. Obtener ID del profesional de params o context
2. Reemplazar TODOs con llamadas a API
3. Implementar `handleSubmitRating` con `api.createRating()`
4. Agregar validación de reserva completada
5. Mostrar "No puedes valorar esta reserva" si no es válida

---

### Página: Notificaciones
**Archivo:** `pages/Notifications/NotificationCenter.tsx` (80% hecha)

**Tareas:**
1. Conectar con `api.getNotifications()`
2. Implementar auto-refresh cada 10 segundos
3. Agregar WebSocket para notificaciones en tiempo real (opcional pero recomendado)
4. Badge con contador en Nav
5. Sound notification (opcional)

---

### Página: Directorio
**Archivo:** `pages/Directory/Search.tsx` (70% hecha)

**Tareas:**
1. Cargar provincias, municipios y categorías en useEffect
2. Cargar municipios cuando cambia provincia
3. Buscar profesionales según filtros
4. Implementar paginación
5. Agregar favoritos desde grid

---

### Página: Suscripciones
**Archivo:** `pages/Subscription/PlanSelector.tsx` (80% hecha)

**Tareas:**
1. Cargar planes y suscripción actual
2. Redirigir a checkout cuando se selecciona plan
3. Mostrar cuenta regresiva para vencimiento
4. Implementar renovación automática
5. Integrar con proveedor de pagos (Stripe, etc.)

---

### Página: Admin Dashboard
**Archivo:** `pages/Admin/Dashboard.tsx` (70% hecha)

**Tareas:**
1. Cargar estadísticas del sistema
2. Mostrar gráficos (opcional: Chart.js o Recharts)
3. Implementar componente de gestión de usuarios
4. Listar y aprobar pagos pendientes
5. Agregar botones para suspender/reactivar usuarios

---

## 🎨 Mejoras de Diseño

### Por Hacer en Todas las Pantallas:

1. **Consistencia de Tema:**
   - [x] Usar colores de `theme/tokens.ts`
   - [ ] Reemplazar hardcoded colors en páginas existentes
   - [ ] Aplicar mismo padding/marging en toda la app

2. **Responsive Design:**
   - [ ] Revisar en 360px (móvil pequeño)
   - [ ] Revisar en 480px (móvil)
   - [ ] Revisar en 768px (tablet)
   - [ ] Revisar en 1024px (desktop)

3. **Componentes:**
   - [x] Avatar completo
   - [x] Card completo
   - [x] Form completo
   - [x] Header completo
   - [ ] Button component (extractar a componente)
   - [ ] Input component (usar en Form)
   - [ ] Modal/Dialog component
   - [ ] Toast notifications component

4. **Animaciones:**
   - [ ] Page transitions
   - [ ] Skeleton loaders
   - [ ] Loading spinners
   - [ ] Smooth scroll

---

## 🔌 Integración Backend-Frontend

### Endpoints Disponibles:

Todos estos endpoints están implementados en el backend y listos para consumir:

```
POST   /api/v1/favorites
DELETE /api/v1/favorites/:perfil_id
GET    /api/v1/favorites
GET    /api/v1/favorites/check/:perfil_id

POST   /api/v1/ratings
GET    /api/v1/ratings/professional/:id
GET    /api/v1/ratings/professional/:id/stats

GET    /api/v1/notifications
GET    /api/v1/notifications/unread/list
GET    /api/v1/notifications/unread/count
PATCH  /api/v1/notifications/:id/read
PATCH  /api/v1/notifications/read/all
DELETE /api/v1/notifications/:id

GET    /api/v1/directory/provincias
GET    /api/v1/directory/municipios/:provincia_id
GET    /api/v1/directory/categorias
GET    /api/v1/directory/search

GET    /api/v1/subscriptions/plans
GET    /api/v1/subscriptions/plans/:id
POST   /api/v1/subscriptions/subscribe
GET    /api/v1/subscriptions/my
POST   /api/v1/subscriptions/renew

POST   /api/v1/payments
GET    /api/v1/payments
GET    /api/v1/payments/admin/pending
POST   /api/v1/payments/admin/:id/approve
POST   /api/v1/payments/admin/:id/reject

GET    /api/v1/audit
GET    /api/v1/audit/:id
GET    /api/v1/audit/user/:usuario_id
GET    /api/v1/audit/action/:accion
```

---

## 🧪 Testing

### Checklist de Testing:

Para cada página nueva:
- [ ] Componente renderiza sin errores
- [ ] Loading state funciona
- [ ] Error state funciona
- [ ] Datos se cargan correctamente
- [ ] Acciones (add, remove, update) funcionan
- [ ] Paginación funciona (si aplica)
- [ ] Responsive en todos los breakpoints
- [ ] Accesibilidad: tab navigation, labels, roles

---

## 📝 Notas Importantes

1. **Autenticación:** Asegurate que `api.ts` incluya el token JWT en headers
2. **CORS:** Configurar correctamente en backend si frontend está en diferente dominio
3. **Error Handling:** Mostrar mensajes claros al usuario para cada tipo de error
4. **Loading States:** Siempre mostrar feedback al usuario durante operaciones async
5. **Validación:** Validar entrada en client antes de enviar al server
6. **Estado Global:** Considerar usar Context o Zustand para user/auth state

---

## 🚀 Pasos Siguientes (Prioridad)

1. **Hoy:** Actualizar `api.ts` con todas las funciones (2 horas)
2. **Hoy:** Conectar Favoritos y Notificaciones (2 horas)
3. **Mañana:** Conectar Ratings y Directory (2 horas)
4. **Mañana:** Conectar Suscripciones y Admin (2 horas)
5. **Pasado:** Pulido de diseño y testing (4 horas)

**Tiempo total estimado:** 12 horas de desarrollo

---

## 📞 Recursos y Referencias

- **TypeScript:** https://www.typescriptlang.org/docs/
- **React Hooks:** https://react.dev/reference/react/hooks
- **CSS Flexbox:** https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Flexible_Box_Layout
- **Fetch API:** https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API
- **Material Design:** https://material.io/design
- **Responsive Design:** https://web.dev/responsive-web-design-basics/

---

**Última actualización:** 20/06/2026  
**Estado:** Listo para implementación frontend
