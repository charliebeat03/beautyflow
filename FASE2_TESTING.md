# FASE 2 - TESTING MANUAL GUIDE

## Estado Actual: ✅ LISTO PARA TESTING

Tu proyecto está completamente configurado para la Fase 2 (Beta Cerrada). Los servidores pueden iniciarse y todas las funcionalidades están implementadas.

---

## CLAVES VAPID GENERADAS ✅

```env
VAPID_PUBLIC_KEY=MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEll532OXy23F_x5g7d1X2djPo6K-ifv3UFfeuY8fdC_-yY5o58iTtp6TrBqr3K1uZrdhoOXhPtAJqvxMCEttnJw
VAPID_PRIVATE_KEY=<generate-a-new-private-key>
VAPID_SUBJECT=mailto:admin@beautyflow.local
```

**✅ Ya están en `.env`**

---

## CÓMO INICIAR LOS SERVIDORES

### Terminal 1: Backend (Port 3000)
```bash
cd c:\Users\hkrey\Documents\BeautyFlow
pnpm run dev
```

Backend debería mostrar:
```
Server running on port 3000
```

### Terminal 2: Frontend (Port 5173)
```bash
cd c:\Users\hkrey\Documents\BeautyFlow\frontend
pnpm run dev
```

Frontend debería mostrar:
```
VITE v5.0.0 ready in XXX ms
```

Accede a: **http://localhost:5173**

---

## FLUJO DE TESTING POR ROL

### 1️⃣ SUPERADMIN / ADMIN (Tú mismo)

#### Crear Cuenta Admin
1. Ve a **http://localhost:5173**
2. Haz clic en **"Register"**
3. Rellena:
   - Nombre: `Admin`
   - Apellido: `BeautyFlow`
   - Email: `admin@beautyflow.local`
   - Teléfono: `+34600123456`
   - Contraseña: `Admin123!`
4. Haz clic en **"Register"**

#### Obtener Acceso Admin (Manual DB Query)
Abre PostgreSQL (pgAdmin o línea de comandos):
```sql
-- Cambiar rol a SUPERADMIN
UPDATE usuarios SET rol_id = (SELECT id FROM roles WHERE nombre = 'SUPERADMIN')
WHERE email = 'admin@beautyflow.local';

-- Verificar
SELECT u.email, r.nombre FROM usuarios u
JOIN roles r ON u.rol_id = r.id
WHERE u.email = 'admin@beautyflow.local';
```

Resultado esperado:
```
email                    | nombre
admin@beautyflow.local   | SUPERADMIN
```

#### Acceso Admin - Funcionalidades
1. **Login** con `admin@beautyflow.local` / `Admin123!`
2. En el menú, accede a:
   - **Admin Dashboard** → ver usuarios, reservas, estadísticas
   - **Audit Logs** → ver evento del sistema
   - **Beta Features** → habilitar/desactivar flags experimentales

---

### 2️⃣ MANICURISTA / PROFESIONAL (Tu amiga)

#### Crear Cuenta Profesional
1. Ve a **http://localhost:5173** (en otra pestaña/incógnito)
2. Haz clic en **"Register"**
3. Rellena:
   - Nombre: `María`
   - Apellido: `García`
   - Email: `maria@example.com`
   - Teléfono: `+34600987654`
   - Contraseña: `Maria123!`
4. Haz clic en **"Register"**

#### Cambiar Rol a PROFESIONAL (Manual DB Query)
```sql
-- Cambiar rol a PROFESIONAL
UPDATE usuarios SET rol_id = (SELECT id FROM roles WHERE nombre = 'PROFESIONAL')
WHERE email = 'maria@example.com';

-- Verificar
SELECT u.email, r.nombre FROM usuarios u
JOIN roles r ON u.rol_id = r.id
WHERE u.email = 'maria@example.com';
```

Resultado esperado:
```
email              | nombre
maria@example.com  | PROFESIONAL
```

#### Crear Perfil Profesional
1. **Login** con `maria@example.com` / `Maria123!`
2. Ve a **Profile → Edit** (o crear perfil profesional)
3. Rellena:
   - Nombre Negocio: `Uñas de María`
   - Descripción: `Manicura profesional con 10 años de experiencia`
   - Provincia: Selecciona tu provincia
   - Municipio: Selecciona tu municipio
   - Categoría: **Manicurista**
   - WhatsApp: `+34600987654`
   - Foto Portada: Sube una imagen
4. Guardar perfil

#### Crear Servicios
1. Ve a **Services → Create Service**
2. Crea varios servicios:
   - Manicura Básica: $20, 30 min
   - Manicura Gel: $35, 45 min
   - Pedicura: $25, 30 min
3. Guarda cada uno

#### Definir Disponibilidad
1. Ve a **Calendar → Set Availability**
2. Define horarios:
   - Lunes-Viernes: 10:00 - 18:00
   - Sábado: 11:00 - 14:00
   - Domingo: Cerrado
3. Bloquea días si necesitas vacaciones

#### Recibir Notificaciones en Tiempo Real
- Cuando un cliente cree una reserva, la manicurista verá **notificación desktop instantánea** (Socket.io)
- Si habilita push notifications en **Notifications**, recibirá notificaciones aunque la app esté cerrada

#### Funcionalidades de Profesional
- Ver perfil público
- Crear/editar servicios
- Definir disponibilidad
- Ver mis reservas
- Confirmar/cancelar reservas
- Ver ratings y comentarios
- Editar perfil

---

### 3️⃣ CLIENTE COMÚN (Otro usuario)

#### Crear Cuenta Cliente
1. Ve a **http://localhost:5173** (en otra pestaña/incógnito)
2. Haz clic en **"Register"**
3. Rellena:
   - Nombre: `Martín`
   - Apellido: `López`
   - Email: `martin@example.com`
   - Teléfono: `+34600111222`
   - Contraseña: `Martin123!`
4. Haz clic en **"Register"** → **Por defecto rol CLIENTE** ✅

#### Navegar como Cliente
1. **Login** con `martin@example.com` / `Martin123!`
2. Accede a:
   - **Home** → ver destacados
   - **Directory** → buscar por provincia/municipio
   - **Ratings** → ver valoraciones de profesionales
   - **Favorites** → añadir favoritos ❤️

#### Hacer una Reserva
1. Ve a **Directory → Search**
2. Busca profesional (ej: `Uñas de María`)
3. Haz clic en perfil
4. Selecciona servicio (ej: Manicura Básica)
5. Selecciona fecha y hora disponible
6. Crea reserva
   - **Socket.io**: La manicurista recibe notificación instantánea ✅
   - **Push Notifications**: Si está suscrita, recibe push 📱

#### Funcionalidades Cliente
- Ver directorio de profesionales
- Buscar por provincia/municipio/categoría
- Ver perfiles profesionales
- Ver ratings y comentarios
- Crear/cancelar reservas
- Agregar favoritos
- Ver notificaciones
- Suscribirse a push notifications

---

## TESTING DETALLADO

### Test 1: Socket.io (Real-time Notifications)
1. Abre dos navegadores:
   - Tab A: Manicurista (María) logueada
   - Tab B: Cliente (Martín) logueado
2. En Tab B, crea una reserva
3. En Tab A:
   - Deberías ver **notificación desktop** al instante ✅
   - Verifica consola del navegador (F12 → Console) → busca `reservation_created`

### Test 2: Push Notifications
1. Abre Tab A (Manicurista)
2. Ve a **Notifications** página
3. Haz clic en **"Enable"** bajo "Push Notifications"
4. Concede permiso de notificación
5. En Tab B (Cliente), crea otra reserva
6. Deberías recibir **push notification** (incluso si cierras la app) ✅

### Test 3: Favoritos
1. Tab B (Cliente): Ve a Directory
2. Busca manicurista
3. Haz clic en ❤️ (favorito)
4. Ve a **Favorites** → deberías ver la manicurista en tu lista ✅

### Test 4: Ratings
1. Crea una reserva (Tab B)
2. Una vez confirmada, ve a **Ratings**
3. Valora con 1-5 estrellas + comentario
4. Envía rating ✅
5. Tab A (Manicurista): Ve a su perfil → deberías ver el rating

### Test 5: Búsqueda Avanzada
1. Tab B: Ve a **Directory → Search**
2. Filtra por:
   - Provincia
   - Municipio
   - Categoría
3. Verifica que funcionen los filtros ✅

### Test 6: Auditoría
1. Tab A (Admin): Ve a **Admin → Audit Logs**
2. Deberías ver eventos como:
   - Logins
   - Creación de reservas
   - Cambios de perfiles
   - etc.

### Test 7: Panel Admin
1. Tab A (Admin): Ve a **Admin → Dashboard**
2. Verifica:
   - Número total de usuarios
   - Número de reservas
   - Ingresos (si aplica)
   - Gráficas

---

## ESTRUCTURA DE DATOS ESPERADA

### Tabla: usuarios
```
id          | nombre  | apellido | email              | rol_id (SUPERADMIN|PROFESIONAL|CLIENTE)
------------|---------|----------|--------------------|---------
uuid-1      | Admin   | BF       | admin@beautyflow   | SUPERADMIN
uuid-2      | María   | García   | maria@example.com  | PROFESIONAL
uuid-3      | Martín  | López    | martin@example.com | CLIENTE
```

### Tabla: perfil (solo para PROFESIONAL)
```
id    | usuario_id | nombre_negocio  | slug  | provincia | municipio | categoria | whatsapp
------|------------|-----------------|-------|-----------|-----------|-----------|----------
uuid  | uuid-2     | Uñas de María   | ...   | ...       | ...       | Manicurista | ...
```

### Tabla: servicios
```
id   | perfil_id | nombre | precio | duracion_min
-----|-----------|--------|--------|---------------
uuid | uuid      | Manicura Básica | 20 | 30
```

### Tabla: disponibilidad
```
id   | perfil_id | dia_semana | hora_inicio | hora_fin | estado (DISPONIBLE|BLOQUEADO)
-----|-----------|------------|-------------|----------|-------------------------------
```

### Tabla: reservas
```
id   | cliente_id | profesional_id | servicio_id | estado (CONFIRMADA|CANCELADA) | created_at
-----|------------|----------------|-------------|-------------------------------|------------
```

---

## CHECKLIST DE FASE 2 ✅

### Backend Implementado:
- ✅ Autenticación (JWT)
- ✅ Perfiles profesionales
- ✅ Servicios
- ✅ Disponibilidad
- ✅ Reservas
- ✅ Notificaciones en BD
- ✅ Favoritos
- ✅ Ratings
- ✅ Búsqueda (provincia/municipio)
- ✅ Socket.io (real-time)
- ✅ Push Notifications
- ✅ Auditoría

### Frontend Implementado:
- ✅ Auth Pages (Login/Register)
- ✅ Profile Pages
- ✅ Services Pages
- ✅ Calendar (Availability)
- ✅ Reservations
- ✅ Notifications Center
- ✅ Favorites
- ✅ Ratings
- ✅ Directory (Search)
- ✅ Admin Dashboard
- ✅ Audit Logs
- ✅ Push Notifications UI
- ✅ Socket.io Integration

### Database:
- ✅ Migrations ejecutadas
- ✅ Tablas creadas
- ✅ Roles: SUPERADMIN, PROFESIONAL, CLIENTE, TESTER
- ✅ Push subscriptions table

### DevOps:
- ✅ VAPID Keys generadas
- ✅ .env configurado
- ✅ Docker ready (opcional)

---

## COMANDOS RÁPIDOS

```bash
# Start Backend
pnpm run dev

# Start Frontend
cd frontend && pnpm run dev

# Run Migrations
pnpm run migrate

# View Logs
pnpm run cleanup  # clean refresh tokens

# Test API
curl http://localhost:3000/api/v1/auth/me -H "Cookie: accessToken=YOUR_TOKEN"
```

---

## NOTAS IMPORTANTES

1. **Base de datos**: Postgres debe estar corriendo en `localhost:5432`
2. **Puertos**: Backend en 3000, Frontend en 5173
3. **CORS**: Configurado para `http://localhost:5173`
4. **Roles**: Se asignan manualmente en BD o vía endpoint (no implementado UI)
5. **Push**: Requiere permiso del navegador
6. **Socket.io**: Funciona en real-time cuando los usuarios están logueados
7. **HTTPS**: En producción se requiere HTTPS para push notifications

---

## SIGUIENTES PASOS (FASE 3+)

- [ ] Implementar pago (Stripe/PayPal)
- [ ] Planes de suscripción
- [ ] Mensajería directa
- [ ] Reseñas más detalladas
- [ ] Reportes de negocio
- [ ] App móvil (React Native)
- [ ] Notificaciones por email/SMS
- [ ] Análisis de datos
- [ ] Recomendaciones IA

---

**Sistema listo para testing manual. ¡Adelante!** 🚀
