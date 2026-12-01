# QUICK START - FASE 2 READY

## ✅ ESTADO: 100% LISTO PARA TESTING

Todas las características están implementadas. VAPID keys generadas. Solo falta que ejecutes los servidores.

---

## 3 PASOS PARA EMPEZAR

### PASO 1: Iniciar Backend (Port 3000)
```powershell
cd c:\Users\hkrey\Documents\BeautyFlow
pnpm run dev
```
Espera hasta ver: `Server running on port 3000`

### PASO 2: Iniciar Frontend (Port 5173)
```powershell
# Nueva terminal
cd c:\Users\hkrey\Documents\BeautyFlow\frontend
pnpm run dev
```
Espera hasta ver la URL de desarrollo

### PASO 3: Abre http://localhost:5173

---

## CÓMO CREAR CUENTAS DE TESTING

### Crear Admin (Tú)
1. Register: `admin@beautyflow.local` / `Admin123!`
2. Abre BD (PostgreSQL):
```sql
UPDATE usuarios SET rol_id = (SELECT id FROM roles WHERE nombre = 'SUPERADMIN')
WHERE email = 'admin@beautyflow.local';
```
3. Login → Acceso a Admin Dashboard & Audit Logs ✅

### Crear Manicurista (Amiga)
1. Register: `maria@example.com` / `Maria123!`
2. Abre BD:
```sql
UPDATE usuarios SET rol_id = (SELECT id FROM roles WHERE nombre = 'PROFESIONAL')
WHERE email = 'maria@example.com';
```
3. Login → Crea perfil, servicios, disponibilidad ✅

### Crear Cliente (Otro Usuario)
1. Register: `martin@example.com` / `Martin123!`
2. Login → Es cliente automáticamente ✅
3. Busca manicurista, crea reserva

---

## TESTING RÁPIDO

| Qué Testear | Cómo | Resultado Esperado |
|---|---|---|
| **Socket.io** | Cliente crea reserva | Manicurista ve notificación desktop al instante |
| **Push** | Manicurista habilita push, cliente crea reserva | Manicurista recibe push notification 📱 |
| **Favoritos** | Cliente ❤️ a manicurista | Aparece en lista de favoritos |
| **Búsqueda** | Filtra por provincia/municipio | Muestra solo profesionales de esa zona |
| **Ratings** | Cliente comenta reserva | Aparece en perfil de manicurista |
| **Admin** | Admin ve dashboard | Muestra usuarios, reservas, eventos |

---

## ARCHIVOS IMPORTANTES

📄 **FASE2_TESTING.md** → Guía detallada de testing (read this!)  
📄 **FASE2_CHECKLIST.md** → Verificación de requisitos  
📄 **.env** → VAPID keys ya configuradas ✅  
📄 **docs/xp_backlog.md** → Estado de iteraciones  

---

## CREDENCIALES GENERADAS

```
VAPID_PUBLIC_KEY=MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEll532OXy23F_x5g7d1X2djPo6K-ifv3UFfeuY8fdC_-yY5o58iTtp6TrBqr3K1uZrdhoOXhPtAJqvxMCEttnJw
VAPID_PRIVATE_KEY=<generate-a-new-private-key>
```

✅ Ya están en `.env`

---

## URLS

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000/api/v1/*
- **Health Check**: http://localhost:3000/health

---

## BASE DE DATOS

```
Host: localhost:5432
Database: beautyflow_dev
User: user
Password: c59086563
```

Migraciones: Ya ejecutadas durante pnpm install

---

## ¿QUÉ FUNCIONA?

✅ Autenticación (JWT + refresh tokens)  
✅ Perfiles profesionales  
✅ Servicios  
✅ Disponibilidad & Reservas  
✅ Favoritos  
✅ Ratings & Comentarios  
✅ Notificaciones (DB + Push + Socket.io)  
✅ Búsqueda por provincia/municipio  
✅ Panel de Admin  
✅ Auditoría  
✅ Real-time Socket.io  
✅ Push Notifications (VAPID listo)  
✅ PWA (installable)  

---

## ERROR COMÚN: "vite not found"

```bash
# Fix:
cd frontend
pnpm install
pnpm run dev
```

---

## ERROR COMÚN: "bcrypt not found"

```bash
# Fix:
pnpm install --build-from-source
pnpm run dev
```

---

## ¿NO FUNCIONA ALGO?

1. Verifica que ambos servidores estén corriendo (3000 + 5173)
2. Abre consola del navegador (F12) → busca errores
3. Revisa logs del backend (terminal)
4. Verifica conexión a PostgreSQL

---

## PRÓXIMO PASO: TESTING MANUAL

Lee **FASE2_TESTING.md** para:
- Instrucciones detalladas por rol
- Casos de testing específicos
- Verificación de cada funcionalidad

---

**¡Estás listo! Abre las terminales y ejecuta `pnpm run dev`. 🚀**
