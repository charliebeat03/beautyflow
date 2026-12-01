# 🚀 PRÓXIMOS PASOS - BeautyFlow Setup

## 📋 Checklist Final Antes de Ejecutar

### 1. **Base de Datos Local** (Requerido)
```powershell
# Instalar PostgreSQL: https://www.postgresql.org/download/windows/
# O usar Docker:
docker run --name beautyflow-db -e POSTGRES_PASSWORD=yourpass -e POSTGRES_DB=beautyflow -p 5432:5432 -d postgres:15
```

### 2. **Variables de Entorno**
```powershell
cd c:\Users\hkrey\Documents\BeautyFlow
copy .env.example .env
# Editar .env con valores reales (DATABASE_URL crítica)
```

### 3. **Instalar Dependencias** (Solo primera vez)
```powershell
pnpm install
cd backend && pnpm install && cd ..
cd frontend && pnpm install && cd ..
```

### 4. **Ejecutar Backend**
```powershell
# Opción A: Usar script batch (simplificado)
run-backend.bat

# Opción B: Manual
cd backend
pnpm run dev
```

**Esperado:**
```
Applying migration: 001-init.sql
Applying migration: 002-refresh-token-hash.sql
...
Migrations applied
Server running on port 4000
```

### 5. **Ejecutar Frontend** (nueva terminal)
```powershell
run-frontend.bat

# Esperado:
# ➜  Local:   http://localhost:5173/
```

---

## ⚠️ Errores Comunes & Solución

| Error | Causa | Solución |
|-------|-------|----------|
| `DATABASE_URL not set` | Variable env faltante | Crear `.env` desde `.env.example` |
| `ECONNREFUSED localhost:5432` | PostgreSQL no corriendo | Iniciar DB: `net start postgresql-x64-15` |
| `permission denied` en migración | Permisos DB insuficientes | Usar `SUPERUSER` role o agregar permisos |
| `UNIQUE violation on categorias` | Tabla ya existe | Base de datos contaminada, limpiar: `dropdb beautyflow && createdb beautyflow` |
| `perfil reference not found` | Migración 008 sin reparar | Ya reparada ✅, descargar última versión |

---

## 🔧 Reparaciones Aplicadas

✅ **Migración 008** - Cambio `perfil` → `usuarios`  
✅ **Migración 007** - Eliminada redefinición de tabla duplicada  
✅ **Migración 007b** - Creada para agregar `slug` a categorías  
✅ **Migración 005** - Agregados índices de rendimiento  
✅ **Pool PostgreSQL** - Configurado con timeouts sensatos  
✅ **`.env.example`** - Actualizado con todas las variables  
✅ **Batch scripts** - `run-backend.bat` y `run-frontend.bat` creados  

---

## 📊 Orden Correcto de Migraciones (Confirmado)

```
001-init.sql
002-refresh-token-hash.sql
003-create-profiles.sql
004-services-availability.sql
005-catalogo.sql                ← Índices agregados
006-reservas-cancelaciones.sql
007-iteraciones-8-15.sql        ← Tabla duplicada removida
007b-add-slug-categories.sql    ← Nueva: agrega slug
008-push-subscriptions.sql      ← REPARADA: perfil→usuarios
```

---

## 🧪 Test Rápido de Conectividad

```powershell
# 1. Test DB
psql -U postgres -d beautyflow -c "SELECT COUNT(*) FROM roles;"
# Esperado: 4 (SUPERADMIN, PROFESIONAL, CLIENTE, TESTER)

# 2. Test Backend Health
curl http://localhost:4000/health
# Esperado: {"ok":true}

# 3. Test Frontend
# Abrir http://localhost:5173 en navegador
```

---

## 📁 Archivos Creados/Modificados

| Archivo | Cambio |
|---------|--------|
| `DATABASE_ANALYSIS.md` | 📄 Análisis completo de errores |
| `run-backend.bat` | ✨ Script ejecutar backend |
| `run-frontend.bat` | ✨ Script ejecutar frontend |
| `.env.example` | 🔧 Actualizado con todas las vars |
| `migrations/008-push-subscriptions.sql` | 🐛 FIX: perfil→usuarios |
| `migrations/007-iteraciones-8-15.sql` | 🧹 Tabla duplicada removida |
| `migrations/007b-add-slug-categories.sql` | ✨ Nueva migración |
| `migrations/005-catalogo.sql` | 📊 Índices agregados |
| `backend/src/db/index.ts` | ⚙️ Pool config mejorada |

---

## 🎯 Pasos Para Deployment

1. **Staging/Producción:**
   ```env
   NODE_ENV=production
   DATABASE_URL=postgresql://prod-user:strong-pwd@prod-host:5432/beautyflow
   JWT_SECRET=<generate-strong-secret>
   CLIENT_ORIGIN=https://your-domain.com
   PORT=3000
   ```

2. **Compilar:**
   ```bash
   pnpm run build
   ```

3. **Iniciar:**
   ```bash
   pnpm run start
   ```

---

## 📞 Soporte

Para problemas:
1. Revisar `DATABASE_ANALYSIS.md` - Sección de errores comunes
2. Verificar logs en terminal durante `pnpm run dev`
3. Validar que PostgreSQL esté corriendo: `pg_isready -h localhost`

**¡Listo para desarrollar! 🚀**
