# Análisis de Backend y Base de Datos - BeautyFlow

**Fecha:** 20 de Junio 2026  
**Estado:** Críticos encontrados ⚠️

---

## 🔴 ERRORES CRÍTICOS ENCONTRADOS

### 1. **MIGRACIÓN 007 - Tabla `categorias_profesionales` duplicada**
- **Ubicación:** `migrations/007-iteraciones-8-15.sql` líneas 43-46
- **Problema:** La tabla `categorias_profesionales` ya se crea en `migrations/003-create-profiles.sql` con estructura diferente
- **Líneas en migración 003:**
  ```sql
  CREATE TABLE IF NOT EXISTS categorias_profesionales (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre TEXT NOT NULL,
    descripcion TEXT,
    activa BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
  );
  ```
- **Líneas en migración 007 (conflictivo):**
  ```sql
  CREATE TABLE IF NOT EXISTS categorias_profesionales (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE
  );
  ```
- **Impacto:** `CREATE TABLE IF NOT EXISTS` evita error, pero la estructura usada será la de 003. Migración 007 intenta INSERT sin cumplir constraints reales.
- **Solución:** Eliminar la redefinición de 007. Agregar `slug` a la tabla de 003 en una migración ALTER.

---

### 2. **MIGRACIÓN 008 - Referencia a tabla `perfil` (no existe)**
- **Ubicación:** `migrations/008-push-subscriptions.sql` línea 3
- **Problema:**
  ```sql
  usuario_id UUID NOT NULL REFERENCES perfil(id) ON DELETE CASCADE,
  ```
  La tabla se llama `perfiles_profesionales`, no `perfil`.
- **Impacto:** Migración FALLA al ejecutarse. Backend no inicia si hay datos.
- **Solución:** Cambiar `perfil` por `usuarios` (tabla que realmente referencia los usuarios).

---

### 3. **MIGRACIÓN 007 - Tabla `categorias_profesionales` creada sin `slug` usado en INSERT**
- **Ubicación:** `migrations/007-iteraciones-8-15.sql` líneas 68-69
- **Problema:** Las inserts esperan una columna `slug` que NO existe en la estructura de 003:
  ```sql
  INSERT INTO categorias_profesionales (nombre, slug) VALUES ('Peluquería','peluqueria') ON CONFLICT (slug) DO NOTHING;
  ```
- **Impacto:** Los INSERT fallan porque no existe el constraint `slug` UNIQUE.
- **Solución:** Versión 1: Solo hacer INSERT(nombre) en 007. Versión 2: Crear migración 007b que agregue slug a la tabla.

---

### 4. **Inconsistencia en estructura de tabla `municipios` - Falta relación**
- **Ubicación:** `migrations/007-iteraciones-8-15.sql` líneas 51-55
- **Problema:** La tabla `municipios` se crea en 007 pero `perfiles_profesionales` (en 003) ya referencia `municipio_id` sin que exista.
- **Línea en 003:** `municipio_id UUID,` sin FOREIGN KEY
- **Impacto:** `municipio_id` en `perfiles_profesionales` es huérfana hasta migración 007.
- **Solución:** Mover `provincias` y `municipios` a una migración anterior (003b) o agregar constraint en 007.

---

### 5. **Puerto backend por defecto no documentado**
- **Ubicación:** `backend/src/index.ts` línea 9
- **Problema:** `PORT` por defecto es `4000` pero `README.md` dice `3000`
- **Línea en index.ts:** `const port = process.env.PORT ? Number(process.env.PORT) : 4000;`
- **Impacto:** Confusión si el usuario no configura `PORT=3000` en `.env`
- **Solución:** Documentar claramente o cambiar a 3000 en el código.

---

### 6. **Variables de entorno faltantes en `.env.example`**
- **Problema:** No existe archivo `.env.example`
- **Variables críticas requeridas:**
  - `DATABASE_URL` (CRÍTICA - sin esto, DB falla)
  - `PORT` (por defecto 4000)
  - `JWT_SECRET` (en `lib/jwt.ts` usa `process.env.JWT_SECRET`)
  - `CLIENT_ORIGIN` (por defecto `*` o `http://localhost:5173`)
  - Opcionales: `WEBPUSH_VAPID_*`, rate limit vars
- **Impacto:** Errores silenciosos si alguna variable falta
- **Solución:** Crear `.env.example` con todas las variables.

---

## ⚠️ INCONGRUENCIAS Y PROBLEMAS MENORES

### 7. **Índice duplicado en migración 007**
- **Ubicación:** `migrations/007-iteraciones-8-15.sql` línea 99
- **Problema:** 
  ```sql
  CREATE INDEX IF NOT EXISTS idx_reservas_disponibilidad_safe ON reservas(disponibilidad_id);
  ```
  Ya existe en 006:
  ```sql
  CREATE UNIQUE INDEX IF NOT EXISTS uq_reservas_disponibilidad ON reservas(disponibilidad_id);
  ```
- **Impacto:** Redundancia (UNIQUE ya cubre búsquedas), pero inofensivo.

---

### 8. **Push subscriptions - Tipo de dato inconsistente**
- **Ubicación:** `migrations/008-push-subscriptions.sql` línea 1
- **Problema:** Usa `SERIAL` (INT) para `id` mientras todo el resto usa `UUID`
- **Impacto:** Inconsistencia en schema, pero funciona. Migración posterior podría tener problemas si intenta agregar relaciones con UUID.

---

### 9. **Falta índice en `catalogo_imagenes.catalogo_id`**
- **Ubicación:** `migrations/005-catalogo.sql`
- **Problema:** No hay índice en `catalogo_imagenes(catalogo_id)` para queries frecuentes
- **Impacto:** Rendimiento degradado al listar imágenes por catálogo

---

### 10. **Pool de conexión PostgreSQL sin timeout configurado**
- **Ubicación:** `backend/src/db/index.ts` línea 11
- **Problema:** 
  ```typescript
  const pool = new Pool({ connectionString });
  ```
  Sin `idleTimeoutMillis`, `connectionTimeoutMillis`, o `max` configurados.
- **Impacto:** Riesgo de pool exhaust en producción, conexiones colgadas
- **Solución:** Agregar configuración de pool con timeouts sensatos.

---

## 📋 ORDEN CORRECTO DE MIGRACIONES (Propuesto)

```
001-init.sql                 ✅ (Roles, usuarios, refresh_tokens)
002-refresh-token-hash.sql   ✅ (Hash de tokens)
003-create-profiles.sql      ⚠️ (Agregar slug a categorias_profesionales)
004-services-availability.sql ✅ 
005-catalogo.sql             ⚠️ (Agregar índice en catalogo_imagenes)
006-reservas-cancelaciones.sql ✅
007-iteraciones-8-15.sql     ❌ NECESITA REPARACIÓN (Ver detalles arriba)
008-push-subscriptions.sql   ❌ CRÍTICO: Cambiar perfil → usuarios
```

---

## 🔧 RECOMENDACIONES INMEDIATAS

### Paso 1: Reparar Migraciones Críticas
1. Editar `migrations/008-push-subscriptions.sql`: Cambiar `perfil` → `usuarios`
2. Editar `migrations/007-iteraciones-8-15.sql`:
   - Remover redefinición de `categorias_profesionales`
   - Remover INSERT con `slug` O agregar migración 007b con ALTER

### Paso 2: Crear `.env.example`
```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/beautyflow

# Server
PORT=4000
NODE_ENV=development

# JWT
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES=7d
REFRESH_TOKEN_EXPIRES=30d

# CORS
CLIENT_ORIGIN=http://localhost:5173

# Web Push (opcional)
WEBPUSH_VAPID_PUBLIC_KEY=
WEBPUSH_VAPID_PRIVATE_KEY=

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Paso 3: Mejorar Pool de Conexión
Editar `backend/src/db/index.ts`:
```typescript
const pool = new Pool({ 
  connectionString,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});
```

### Paso 4: Validar Startup
```bash
# Con BD local:
set DATABASE_URL=postgresql://user:pass@localhost:5432/beautyflow
pnpm run dev
# Debería ver: "Migrations applied" → "Server running on port 4000"
```

---

## ✅ ESTADO POSITIVO

- ✔️ Estructura de carpetas clara y modular
- ✔️ Validación con Zod en schemas
- ✔️ JWT con refresh token (buena práctica)
- ✔️ Migraciones SQL con transacciones por archivo
- ✔️ Middleware de CORS, rate limit implementados
- ✔️ Socket.io para notificaciones en tiempo real
- ✔️ Tests con Vitest (estructura lista)

---

## 📊 Resumen de Críticos
| # | Severidad | Problema | Línea | Acción |
|---|-----------|----------|-------|--------|
| 2 | 🔴 CRÍTICO | `perfil` → no existe | 008:3 | REPARAR AHORA |
| 1 | 🔴 CRÍTICO | Tabla duplicada | 007:43-46 | REVISAR |
| 3 | 🟠 ALTO | INSERT sin columna | 007:68-69 | REPARAR |
| 4 | 🟠 ALTO | municipios huérfano | 003:22 | AGREGAR CONSTRAINT |
| 10 | 🟠 ALTO | Pool sin config | db/index:11 | MEJORAR |

