# 🔴 LISTA COMPLETA DE 30 ERRORES - BeautyFlow

---

## 📋 ÍNDICE DE ERRORES

| # | Categoría | Severidad | Descripción |
|---|-----------|-----------|-------------|
| B1 | BUGS CRÍTICOS | CRÍTICA | UUID vs String en reservationController.ts:22 |
| B2 | BUGS CRÍTICOS | CRÍTICA | UUID vs String en App.tsx:76 |
| B3 | BUGS CRÍTICOS | CRÍTICA | UUID vs String en profileController.ts:63 |
| B4 | BUGS CRÍTICOS | CRÍTICA | Columna inexistente provincia_id en directoryService.ts:62,87-88 |
| B5 | FRONTEND-BACKEND MISMATCH | ALTA | FavoritesList.tsx:31 espera data.favoritos |
| B6 | FRONTEND-BACKEND MISMATCH | ALTA | NotificationCenter.tsx:34 espera notifData.notificaciones |
| B7 | FRONTEND-BACKEND MISMATCH | ALTA | RatingsView.tsx:50 espera ratingsData.ratings |
| B8 | FRONTEND-BACKEND MISMATCH | ALTA | RatingsView.tsx:51 espera statsData.stats |
| B9 | FRONTEND-BACKEND MISMATCH | ALTA | Directory/Search.tsx:51-52 espera prov.provincias y cats.categorias |
| B10 | FRONTEND-BACKEND MISMATCH | ALTA | Directory/Search.tsx:62 espera results.profesionales |
| B11 | FRONTEND-BACKEND MISMATCH | ALTA | Directory/Search.tsx:76 espera data.municipios |
| B12 | FRONTEND-BACKEND MISMATCH | ALTA | PlanSelector.tsx:42-43 espera plansData.planes y subData?.suscripcion |
| B13 | FRONTEND-BACKEND MISMATCH | ALTA | Admin/Dashboard.tsx:52-53 espera logsData.logs y paymentsData.pagos |
| B14 | FRONTEND-BACKEND MISMATCH | ALTA | Admin/Dashboard.tsx:205-238 estructura JSX anidada incorrecta |
| B15 | BASE DE DATOS | ALTA | Faltan tablas: beneficios_especiales, acceso_features, feature_flags |
| B16 | BASE DE DATOS | MEDIA | Tabla catalogo: precio_estimado vs precio_referencia, falta activo |
| B17 | BASE DE DATOS | MEDIA | Tabla reservas: cancelled_at vs fecha_cancelacion, faltan campos |
| B18 | BASE DE DATOS | MEDIA | Tabla suscripciones: usuario_id vs perfil_id, ACTIVE vs ACTIVA |
| B19 | BASE DE DATOS | MEDIA | Tabla planes: faltan duracion_dias, descuento_porcentaje, activo |
| B20 | BASE DE DATOS | MEDIA | Tabla pagos: usuario_id vs perfil_id, creado_en vs created_at, faltan campos |
| B21 | BASE DE DATOS | MEDIA | Tabla notificaciones: faltan titulo y mensaje, leido vs leida |
| B22 | BASE DE DATOS | MEDIA | Tabla push_subscriptions: usa SERIAL vs UUID inconsistencia |
| B23 | API SPEC vs IMPLEMENTACIÓN | ALTA | Rutas admin no implementadas: /admin/dashboard, /admin/users, etc. |
| B24 | API SPEC vs IMPLEMENTACIÓN | ALTA | Endpoints calendario no implementados |
| B25 | API SPEC vs IMPLEMENTACIÓN | ALTA | Endpoints perfil de usuario no implementados |
| B26 | API SPEC vs IMPLEMENTACIÓN | ALTA | Endpoints de reservas no implementados |
| B27 | API SPEC vs IMPLEMENTACIÓN | MEDIA | POST /tester/feedback no implementado |
| B28 | CALIDAD Y SEGURIDAD | CRÍTICA | .env con contraseña hardcodeada: c59086563 |
| B29 | CALIDAD Y SEGURIDAD | MEDIA | No hay .gitignore - riesgo de exponer node_modules y .env |
| B30 | CALIDAD Y SEGURIDAD | BAJA | Carpeta src/ raíz vacía (redundante con backend/src/) |

---

## 🔴 CATEGORÍA 1: BUGS CRÍTICOS (Lógica que falla en runtime)

### **B1. reservationController.ts:22** ⚠️ CRÍTICA
- **Archivo:** `backend/src/controllers/reservationController.ts`
- **Línea:** 22
- **Problema:** Compara `user.rol_id === 'PROFESIONAL'`
- **Detalle:** `rol_id` es un UUID (foreign key a `roles.id`), no el nombre del rol
- **Impacto:** **Siempre dará `false`** - Las reservaciones de profesionales no funcionarán correctamente
- **Fix:** Cambiar a `user.role?.nombre === 'PROFESIONAL'` o hacer JOIN con tabla roles

### **B2. App.tsx:76** ⚠️ CRÍTICA
- **Archivo:** `frontend/src/App.tsx`
- **Línea:** 76
- **Problema:** Mismo error: `me.rol_id === 'PROFESIONAL'`
- **Detalle:** Compara UUID con string
- **Impacto:** **Nunca entrará al bloque de Socket.io para profesionales**
- **Fix:** Cambiar a `me.role?.nombre === 'PROFESIONAL'` o similar

### **B3. profileController.ts:63** ⚠️ CRÍTICA
- **Archivo:** `backend/src/controllers/profileController.ts`
- **Línea:** 63
- **Problema:** Compara `user.rol_id !== 'SUPERADMIN'`
- **Detalle:** Mismo error UUID vs string
- **Impacto:** Validación de permisos FALLARÁ
- **Fix:** Cambiar a `user.role?.nombre !== 'SUPERADMIN'`

### **B4. directoryService.ts:62,87-88** ⚠️ CRÍTICA
- **Archivo:** `backend/src/services/directoryService.ts`
- **Línea:** 62, 87-88
- **Problema:** Referencia `p.provincia_id`
- **Detalle:** La tabla `perfiles_profesionales` **NO tiene columna `provincia_id`** (solo tiene `municipio_id`)
- **Impacto:** **Query SQL falla con error de columna inexistente**
- **Fix:** Cambiar a `p.municipio_id` o hacer JOIN con tabla municipios para obtener la provincia

---

## 🟠 CATEGORÍA 2: FRONTEND-BACKEND MISMATCH (Respuestas API)

### **B5. FavoritesList.tsx:31** ⚠️ ALTA
- **Archivo:** `frontend/src/components/Favorites/FavoritesList.tsx`
- **Línea:** 31
- **Problema:** Espera `data.favoritos`
- **Realidad:** Backend devuelve el array directamente
- **Fix:** Cambiar a `const favorites = data;` o `data` sin envolver

### **B6. NotificationCenter.tsx:34** ⚠️ ALTA
- **Archivo:** `frontend/src/components/NotificationCenter.tsx`
- **Línea:** 34
- **Problema:** Espera `notifData.notificaciones`
- **Realidad:** Backend devuelve array directamente
- **Fix:** `const notifications = data;`

### **B7. RatingsView.tsx:50** ⚠️ ALTA
- **Archivo:** `frontend/src/pages/Ratings/RatingsView.tsx`
- **Línea:** 50
- **Problema:** Espera `ratingsData.ratings`
- **Realidad:** Backend devuelve array directamente
- **Fix:** `const ratings = data;`

### **B8. RatingsView.tsx:51** ⚠️ ALTA
- **Archivo:** `frontend/src/pages/Ratings/RatingsView.tsx`
- **Línea:** 51
- **Problema:** Espera `statsData.stats`
- **Realidad:** Backend devuelve objeto directamente
- **Fix:** `const stats = data;`

### **B9. Directory/Search.tsx:51-52** ⚠️ ALTA
- **Archivo:** `frontend/src/pages/Directory/Search.tsx`
- **Línea:** 51-52
- **Problema:** Espera `prov.provincias` y `cats.categorias`
- **Realidad:** Backend devuelve arrays directamente
- **Fix:** `const provincias = data;` y `const categorias = data;`

### **B10. Directory/Search.tsx:62** ⚠️ ALTA
- **Archivo:** `frontend/src/pages/Directory/Search.tsx`
- **Línea:** 62
- **Problema:** Espera `results.profesionales`
- **Realidad:** Backend devuelve `{ professionals, total }`
- **Fix:** `const professionals = data.professionals;`

### **B11. Directory/Search.tsx:76** ⚠️ ALTA
- **Archivo:** `frontend/src/pages/Directory/Search.tsx`
- **Línea:** 76
- **Problema:** Espera `data.municipios`
- **Realidad:** Backend devuelve array directamente
- **Fix:** `const municipios = data;`

### **B12. PlanSelector.tsx:42-43** ⚠️ ALTA
- **Archivo:** `frontend/src/components/Subscription/PlanSelector.tsx`
- **Línea:** 42-43
- **Problema:** Espera `plansData.planes` y `subData?.suscripcion`
- **Realidad:** Backend devuelve objetos directamente
- **Fix:** Ajustar destructuring para datos planos

### **B13. Admin/Dashboard.tsx:52-53** ⚠️ ALTA
- **Archivo:** `frontend/src/pages/Admin/Dashboard.tsx`
- **Línea:** 52-53
- **Problema:** Espera `logsData.logs` y `paymentsData.pagos`
- **Realidad:** Backend devuelve arrays directamente
- **Fix:** `const logs = data;` y `const pagos = data;`

### **B14. Admin/Dashboard.tsx:205-238** ⚠️ ALTA
- **Archivo:** `frontend/src/pages/Admin/Dashboard.tsx`
- **Línea:** 205-238
- **Problema:** Estructura JSX anidada incorrecta
- **Detalle:** 
  - Sección de audit logs está dentro del mismo `<Card>` de pagos pendientes
  - Hay un `<div>` suelto que debería estar envuelto en su propio `<Card>`
- **Fix:** Reorganizar la jerarquía JSX con `<Card>` independientes

---

## 🟡 CATEGORÍA 3: BASE DE DATOS (Migraciones vs Documentación)

### **B15. Tablas Faltantes** ⚠️ ALTA
- **Problema:** Faltan las tablas documentadas:
  - `beneficios_especiales`
  - `acceso_features`
  - `feature_flags`
- **Detalle:** No existen en ninguna migración
- **Ubicación:** Debería estar en `migrations/` pero no existe .sql
- **Fix:** Crear nuevas migraciones para estas tablas

### **B16. Tabla `catalogo`** ⚠️ MEDIA
- **Problema:** Campo `precio_estimado` en BD vs `precio_referencia` en docs
- **Falta:** Campo `activo` no existe en la tabla
- **Fix:** Migración para renombrar/agregar campos

### **B17. Tabla `reservas`** ⚠️ MEDIA
- **Problemas:**
  - Usa `cancelled_at` pero docs dice `fecha_cancelacion`
  - Faltan campos: `cancelada_por`, `foto_referencia`, `notas_cliente`
  - Usa `profesional_id` en vez de `perfil_id`
- **Fix:** Migración para normalizar estructura

### **B18. Tabla `suscripciones`** ⚠️ MEDIA
- **Problemas:**
  - Usa `usuario_id` vs `perfil_id` en docs
  - Usa `ACTIVE` vs `ACTIVA` en docs
- **Fix:** Migración para estandarizar

### **B19. Tabla `planes`** ⚠️ MEDIA
- **Campos Faltantes:**
  - `duracion_dias`
  - `descuento_porcentaje`
  - `activo`
- **Fix:** Migración para agregar columnas

### **B20. Tabla `pagos`** ⚠️ MEDIA
- **Problemas:**
  - Usa `usuario_id` vs `perfil_id`
  - `creado_en` vs `created_at`/`fecha_pago`
  - Faltan: `metodo_pago`, `referencia`, `aprobado_por`
- **Fix:** Migración para normalizar

### **B21. Tabla `notificaciones`** ⚠️ MEDIA
- **Problemas:**
  - Faltan `titulo` y `mensaje` (usa `payload JSONB`)
  - Campo `leido` vs `leida`
- **Fix:** Migración para agregar columnas

### **B22. Tabla `push_subscriptions`** ⚠️ MEDIA
- **Problema:** Usa `id SERIAL PRIMARY KEY` mientras todas las demás usan `id UUID PRIMARY KEY`
- **Detalle:** Inconsistencia de tipos de ID
- **Fix:** Migración para cambiar a UUID

---

## 🔵 CATEGORÍA 4: API SPEC vs RUTAS REALES (No Implementadas)

### **B23. Rutas Admin No Implementadas** ⚠️ ALTA
- **Rutas Documentadas pero No Implementadas:**
  - `GET /admin/dashboard` - Estadísticas dashboard
  - `GET /admin/users` - Listar usuarios
  - `GET /admin/users/:id` - Detalles usuario
  - `POST /admin/users/:id/suspend` - Suspender usuario
  - `GET /admin/benefits` - Listar beneficios
  - `POST /admin/benefits` - Crear beneficio
  - `PUT /admin/benefits/:id` - Editar beneficio
  - Y más endpoints de admin...
- **Ubicación:** Deberían estar en `backend/src/routes/` y `backend/src/controllers/`
- **Fix:** Implementar todos los endpoints admin

### **B24. Endpoints de Calendario No Implementados** ⚠️ ALTA
- **Rutas Documentadas:**
  - `GET /calendar/month/:profileId` - Eventos del mes
  - `GET /calendar/week/:profileId` - Eventos de la semana
  - `GET /calendar/day/:profileId/:date` - Eventos del día
  - `POST /calendar/refresh/:profileId` - Sincronizar
- **Fix:** Implementar endpoints en `calendarController.ts` y `calendarService.ts`

### **B25. Endpoints de Perfil de Usuario No Implementados** ⚠️ ALTA
- **Rutas Documentadas:**
  - `PUT /users/profile` - Actualizar perfil
  - `PUT /users/photo` - Cambiar foto
  - `DELETE /users/account` - Eliminar cuenta
- **Fix:** Completar implementación en `profileController.ts`

### **B26. Endpoints de Reservas No Implementados** ⚠️ ALTA
- **Rutas Documentadas:**
  - `PUT /appointments/:id/confirm` - Confirmar cita
  - `PUT /appointments/:id/complete` - Marcar completada
  - `PUT /appointments/:id/cancel-client` - Cancelar por cliente
  - `PUT /appointments/:id/cancel-professional` - Cancelar por profesional
  - `GET /appointments/free-slots/:profileId` - Slots disponibles
- **Fix:** Implementar en `reservationController.ts`

### **B27. Endpoint de Feedback de Testers No Implementado** ⚠️ MEDIA
- **Ruta Documentada:**
  - `POST /tester/feedback` - Enviar feedback
- **Fix:** Implementar en `testersController.ts`

---

## 🟣 CATEGORÍA 5: CALIDAD Y SEGURIDAD

### **B28. .env con Contraseña Hardcodeada** ⚠️ CRÍTICA
- **Ubicación:** Archivo `.env` en raíz
- **Problema:** Contiene `DATABASE_PASSWORD=c59086563` visible en plano
- **Riesgo:** Exposición de credenciales de base de datos
- **Fix:** 
  - Cambiar contraseña inmediatamente
  - Usar `.env.example` para ejemplos
  - Agregar `.env` a `.gitignore`
  - Usar variables de entorno en CI/CD

### **B29. No existe .gitignore** ⚠️ MEDIA
- **Problema:** Archivos sensibles podrían subirse al repo
- **Riesgos:**
  - `node_modules/` (gigantesco)
  - `.env` con credenciales
  - `.DS_Store`, `dist/`, `build/`
  - Archivos logs
- **Fix:** Crear `.gitignore` estándar:
```
node_modules/
.env
.env.local
dist/
build/
*.log
.DS_Store
.idea/
.vscode/
*.swp
```

### **B30. Carpeta src/ Raíz Vacía** ⚠️ BAJA
- **Ubicación:** `c:\Users\hkrey\Documents\BeautyFlow\src\`
- **Problema:** Directorio vacío que existe pero es redundante
- **Estructura Real:** El código está en `backend/src/` y `frontend/src/`
- **Fix:** Eliminar carpeta raíz `src/` para evitar confusión

---

## 📊 RESUMEN POR SEVERIDAD

| Severidad | Cantidad | Errores |
|-----------|----------|---------|
| 🔴 CRÍTICA | 5 | B1, B2, B3, B4, B28 |
| 🟠 ALTA | 17 | B5-B14, B15, B23-B26 |
| 🟡 MEDIA | 7 | B16-B22, B27, B29 |
| 🟢 BAJA | 1 | B30 |

---

## 📊 RESUMEN POR CATEGORÍA

| Categoría | Cantidad | % |
|-----------|----------|---|
| Bugs Críticos (Runtime) | 4 | 13% |
| Frontend-Backend Mismatch | 10 | 33% |
| Base de Datos | 8 | 27% |
| API Spec vs Implementación | 5 | 17% |
| Calidad y Seguridad | 3 | 10% |

---

## 🎯 ORDEN RECOMENDADO PARA FIXES

### Fase 1: CRÍTICA (Detener el sistema)
1. **B1, B2, B3** - Comparaciones UUID vs String (30 min)
2. **B4** - Columna inexistente provincia_id (15 min)
3. **B28** - Credenciales hardcodeadas (10 min)
4. **B29** - Agregar .gitignore (5 min)

### Fase 2: ALTA (Funcionalidad Rota)
5. **B5-B14** - Mismatches Frontend-Backend (2-3 horas)
6. **B15-B22** - Inconsistencias de BD con migraciones (2 horas)
7. **B23-B26** - Endpoints admin/calendario/perfil/reservas (4-6 horas)

### Fase 3: MEDIA (Mejoras)
8. **B27** - Feedback de testers (1 hora)
9. **B16-B22** - Normalizaciones de BD menores (3 horas)

### Fase 4: BAJA (Limpieza)
10. **B30** - Eliminar carpeta raíz src/ (5 min)

---

## 📝 PARA COPIAR A UNA IA

Cuando copies este análisis a una IA para que ayude a arreglarlo, incluye:

1. ✅ Esta lista completa de 30 errores
2. ✅ La estructura del proyecto (ver sección siguiente)
3. ✅ Archivos específicos problemáticos (ver rutas exactas)
4. ✅ El contexto de que es un SaaS de reservas de belleza
5. ✅ Stack: Express + React + TypeScript + PostgreSQL

---

