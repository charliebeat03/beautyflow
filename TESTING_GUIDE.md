# 🧪 Testing Guide - BeautyFlow API Integration Phase 1

**Última actualización:** 20 Junio 2026  
**Estado:** En curso - Instalación de dependencias

---

## 📋 Pre-requisitos

- [x] Backend API: `pnpm run dev` en puerto 3000
- [x] Frontend App: `pnpm run dev` en puerto 5173
- [x] Database: PostgreSQL (beautyflow_dev)
- [x] .env archivo configurado con PORT=3000

---

## 🚀 Inicio Rápido

### 1. Instalar Dependencias
```bash
# Raíz del proyecto (Backend)
pnpm install

# Frontend
cd frontend
pnpm install
```

### 2. Aplicar Migraciones
```bash
pnpm run migrate
```

### 3. Iniciar Servidores
```bash
# Terminal 1 - Backend
pnpm run dev

# Terminal 2 - Frontend  
cd frontend
pnpm run dev
```

### 4. Acceder a la App
```
http://localhost:5173
```

---

## 📱 Páginas a Testear (Fase 1)

### Favoritos
**URL:** `http://localhost:5173/#/favorites`

**Funcionalidades:**
- [ ] Cargar lista de favoritos
- [ ] Mostrar grid de tarjetas
- [ ] Botón "Remover" funciona
- [ ] Confirmar eliminación con API
- [ ] Empty state muestra cuando no hay favoritos

**API Endpoints:**
```
GET    /api/v1/favorites
DELETE /api/v1/favorites/{perfilId}
```

**Checklist:**
- [ ] No hay errores en consola
- [ ] Response del API es 200
- [ ] Datos se muestran correctamente
- [ ] Botones funcionan

---

### Notificaciones
**URL:** `http://localhost:5173/#/notifications`

**Funcionalidades:**
- [ ] Cargar lista de notificaciones
- [ ] Contar no-leídas correctamente
- [ ] Filtro "Todas" funciona
- [ ] Filtro "No Leídas" funciona
- [ ] Botón "Marcar como leído" en notificaciones no-leídas
- [ ] Botón "Marcar todas como leídas" funciona
- [ ] Botón "Eliminar" funciona

**API Endpoints:**
```
GET    /api/v1/notifications?limit=50&offset=0
GET    /api/v1/notifications/unread/count
PATCH  /api/v1/notifications/{id}/read
PATCH  /api/v1/notifications/read/all
DELETE /api/v1/notifications/{id}
```

**Checklist:**
- [ ] Unread count correcto
- [ ] Filtros actualizan list
- [ ] Estado de UI actualiza correctamente
- [ ] Iconos de notificación se muestran

---

## 🔍 Testing Manual - Step by Step

### Step 1: Verificar Backend
```
1. Abre: http://localhost:3000/api/v1/auth/me
2. Deberías ver error de auth (es normal)
3. Confirma que el servidor está corriendo
```

### Step 2: Verificar Frontend Carga
```
1. Abre: http://localhost:5173
2. Ver página de Home
3. Verificar que la navegación funciona
4. No debe haber errores en consola
```

### Step 3: Test Favoritos
```
1. Ir a http://localhost:5173/#/favorites
2. Abrir DevTools (F12)
3. Ir a Network tab
4. Refreshear página
5. Buscar GET request a /api/v1/favorites
6. Verificar response es 200
7. Ver que datos se muestren en la UI
8. Intentar eliminar uno
9. Verificar DELETE request se hace
10. Verificar que la lista se actualiza
```

### Step 4: Test Notificaciones
```
1. Ir a http://localhost:5173/#/notifications
2. Verificar que carga lista
3. Intentar marcar como leído
4. Verificar PATCH request se hace
5. Intentar marcar todas como leídas
6. Verificar UI actualiza
```

---

## 🐛 Troubleshooting

### Backend no inicia - "Cannot find module bcrypt"
**Solución:**
```bash
rm -rf node_modules
pnpm install
```

### Frontend no encuentra vite
**Solución:**
```bash
cd frontend
pnpm install
pnpm run dev
```

### API retorna 401 Unauthorized
**Solución:**
- Verificar que el token está en localStorage
- Hacer login primero
- Revisar CORS en backend (.env CLIENT_ORIGIN)

### CORS errors en consola
**Solución:**
- Verificar que backend está en puerto 3000
- Verificar que frontend está en puerto 5173
- Verificar .env tiene CLIENT_ORIGIN=http://localhost:5173

### Datos no cargan
**Solución:**
1. Abrir F12 -> Network tab
2. Hacer refresh
3. Buscar los requests fallidos
4. Verificar status codes
5. Ver response en DevTools
6. Revisar logs en backend console

---

## ✅ Checklist de Éxito - Fase 1

**Backend:**
- [ ] `pnpm run dev` inicia sin errores
- [ ] Servidor está en puerto 3000
- [ ] Base de datos conectada
- [ ] Migraciones aplicadas

**Frontend:**
- [ ] `pnpm run dev` inicia sin errores  
- [ ] App carga en http://localhost:5173
- [ ] No hay errores en consola

**Favoritos:**
- [ ] Página carga sin errores
- [ ] GET /api/v1/favorites retorna 200
- [ ] Datos se muestran correctamente
- [ ] Remover favorito funciona
- [ ] DELETE endpoint se ejecuta

**Notificaciones:**
- [ ] Página carga sin errores
- [ ] GET /api/v1/notifications retorna 200
- [ ] Unread count correcto
- [ ] Filtros funcionan
- [ ] Marcar como leído funciona
- [ ] Marcar todas como leídas funciona
- [ ] Eliminar funciona

---

## 📊 Próximos Pasos (Fase 2)

Después de validar Fase 1:

1. **Ratings (RatingsView.tsx)**
   - [ ] Cargar valoraciones
   - [ ] Sistema de 5 estrellas
   - [ ] Crear nueva valoración

2. **Directory (Search.tsx)**
   - [ ] Cargar provincias
   - [ ] Filtrar por municipio
   - [ ] Buscar profesionales
   - [ ] Agregar/remover de favoritos

3. **Subscriptions (PlanSelector.tsx)**
   - [ ] Cargar planes
   - [ ] Mostrar plan actual
   - [ ] Cambiar plan
   - [ ] Renovar suscripción

4. **Admin Dashboard**
   - [ ] Cargar estadísticas
   - [ ] Listar pagos pendientes
   - [ ] Aprobar/rechazar pagos

---

## 📝 Notas Importantes

- **Puertos:** Backend: 3000, Frontend: 5173
- **Base de datos:** beautyflow_dev (local)
- **Credenciales:** Revisar .env para secrets
- **Migraciones:** Correr `pnpm run migrate` antes de iniciar
- **Testing:** Usar Network tab en DevTools para ver requests
- **Logs:** Revisar consola del backend para errores del servidor

---

**¿Problemas?** Revisar terminal logs y console.log output.  
**¿Éxito?** Proceder a Fase 2 de testing.
