> **Estado y documentación vigentes (31-12-2026):** BeautyFlow está en transformación planificada. El estado real, riesgos y limitaciones están en [docs/AUDIT_BASELINE_2026-12-31.md](docs/AUDIT_BASELINE_2026-12-31.md). El plan aprobado está en [docs/MASTER_TRANSFORMATION_PLAN.md](docs/MASTER_TRANSFORMATION_PLAN.md). Arquitectura objetivo: [docs/TARGET_ARCHITECTURE.md](docs/TARGET_ARCHITECTURE.md). Datos/API/seguridad: [docs/DATA_API_SECURITY_AUDIT.md](docs/DATA_API_SECURITY_AUDIT.md). Sistema visual: [docs/DESIGN_SYSTEM_DIRECTION.md](docs/DESIGN_SYSTEM_DIRECTION.md). Inventario: [docs/SCREEN_MODULE_INVENTORY.md](docs/SCREEN_MODULE_INVENTORY.md). Los estados antiguos y porcentajes de este README y otros reportes no certifican el estado actual.

---

# BeautyFlow - Plataforma SaaS de Belleza

Plataforma especializada en reservas y gestión de servicios de belleza (inicialmente manicuristas en Cuba).

> **Estado actual:** versión de auditoría profunda. El estado vigente está en `DEEP_AUDIT_3.md`; algunos documentos de sesiones anteriores son históricos y no deben interpretarse como una certificación actual de completitud.

## ⚙️ Quick Start

### Estructura del Proyecto
```
beautyflow/
├── backend/           # Express + PostgreSQL + TypeScript
├── frontend/          # React + Vite + TypeScript
├── docs/              # Documentación del proyecto
├── scripts/           # Scripts de migraciones y mantenimiento
└── migrations/        # SQL migrations
```

### Instalación

1. **Requisitos:** Node.js 20 LTS y pnpm 9/10. Python no es requisito para BeautyFlow.

2. **Copia la configuración:**
   ```powershell
   Copy-Item .env.example .env
   Copy-Item frontend/.env.example frontend/.env
   ```
   En Linux/macOS puedes usar `cp`.

   Ajusta `DATABASE_URL` y `CLIENT_ORIGIN`.

3. **Instala dependencias (raíz):**
   ```bash
   pnpm install
   ```

4. **Aplica migraciones (requiere PostgreSQL):**
   ```bash
   pnpm run migrate
   ```

5. **Ejecuta en modo desarrollo:**
   ```bash
   pnpm run dev:backend
   ```
   En otra terminal:
   ```powershell
   pnpm run dev:frontend
   ```
   - Backend: http://localhost:3000
   - Frontend: http://localhost:5173

### Configuración de Desarrollo

**Variables de entorno importantes:**
- `DATABASE_URL`: Conexión PostgreSQL
- `CLIENT_ORIGIN`: URL del frontend (ej: http://localhost:5173)
- `NODE_ENV`: 'development' o 'production'
- `JWT_SECRET`: Clave para firmar tokens
- `WEBPUSH_VAPID_PUBLIC_KEY` / `WEBPUSH_VAPID_PRIVATE_KEY`: Para notificaciones push

**Notas de Implementación:**
- Autenticación con JWT almacenado en HttpOnly cookies
- CORS configurado para comunicación frontend-backend
- Reservas con validación de disponibilidad
- Sistema de notificaciones push integrado
- Catálogo de servicios y valoraciones de profesionales

---

## 🎨 Diseño e Interfaz

La interfaz sigue la referencia visual proporcionada para BeautyFlow: dashboard profesional de escritorio + perfil lateral y experiencia móvil con directorio, categorías y navegación inferior, en Light/Dark Mode.

### Características de Diseño
- **Mobile First**: Diseño optimizado para dispositivos móviles (360px mínimo)
- **Temas**: Light Theme (rosa suave) y Dark Theme (azul noche)
- **Componentes**: Card, Header, Form, Avatar, Nav
- **Transiciones Suaves**: 200ms para cambios visuales
- **Referencia principal**: `UI_REFERENCE_IMPLEMENTATION.md` y la imagen visual entregada para el proyecto

### Documentación de Diseño
- [📖 Especificación UI/UX](docs/ui_ux.md)
- [🎨 Sistema de Temas](docs/theme_system.md)
- [✅ Estado de Implementación del Diseño](DESIGN_IMPLEMENTATION_STATUS.md)

---

## 👥 Roles y Skills

BeautyFlow soporta múltiples roles con diferentes capacidades:

### Tipos de Usuarios
- **Visitante**: Búsqueda pública, ver perfiles y catálogos
- **Cliente**: Reservar servicios, añadir a favoritos, valorar
- **Profesional**: Gestionar servicios, disponibilidad, reservas
- **Superadmin**: Auditoría, feature flags, beneficios especiales
- **Tester**: Acceso a features en beta (TESTER, PROMOCIONAL, INVITADO, EXENTO_PAGO)

### Stack Técnico
- **Frontend**: React + TypeScript + Vite
- **Package manager**: pnpm
- **Backend**: Express.js + TypeScript + PostgreSQL
- **Base de Datos**: PostgreSQL (Supabase)
- **Storage**: Supabase Storage
- **Autenticación**: JWT + HttpOnly Cookies

Para detalles completos, ver [📚 Skills del Proyecto](docs/skills.md).

---

## 🧪 Testing y Garantía de Calidad

### Para Testers
Si eres **tester o estás probando la plataforma**, consulta:
- [📋 Guía de Testing para Testers](docs/TESTING_GUIDE_TESTERS.md)

Esta guía incluye:
- ✅ Checklist de testing visual (temas, componentes, responsive)
- 🎯 Testing funcional (autenticación, favoritos, reservas, etc.)
- 🎨 Testing de diseño (Soft UI, minimalismo, etc.)
- 🔍 Testing de accesibilidad
- 🌐 Testing cross-browser
- 🐛 Cómo reportar bugs

### Para Desarrolladores
- [📖 Testing Guide](TESTING_GUIDE.md)

---

## 📊 Restricciones Importantes

Nunca eliminar del sistema:
- ✅ **Auditoría**: Registro de cambios y actividades
- ✅ **Suscripciones**: Sistema de planes
- ✅ **Feature Flags**: Control de features en desarrollo
- ✅ **Beneficios Especiales**: Roles especiales (TESTER, PROMOCIONAL, INVITADO, EXENTO_PAGO)

---

## 🏗️ Arquitectura

### Base de Datos
PostgreSQL con migraciones versionadas. Las reservas son el **núcleo del sistema**:
- No pueden existir duplicadas
- BD es la fuente de verdad
- Frontend valida pero nunca decide disponibilidad

### Comunicación
- **Socket.io**: Notificaciones de reservas en tiempo real
- **REST API**: Endpoints estándar con validación Zod
- **Web Push**: Notificaciones browser

Para arquitectura detallada, ver [📖 Architecture](docs/architecture.md).

---

## 📚 Documentación Completa

| Documento | Propósito |
|-----------|-----------|
| [project_context.md](docs/project_context.md) | Contexto y visión del producto |
| [project_structure.md](docs/project_structure.md) | Estructura de carpetas |
| [api_spec.md](docs/api_spec.md) | Especificación de API REST |
| [database.md](docs/database.md) | Esquema y migraciones |
| [ui_ux.md](docs/ui_ux.md) | Especificación de UI/UX |
| [theme_system.md](docs/theme_system.md) | Sistema de temas light/dark |
| [skills.md](docs/skills.md) | Skills del proyecto |
| [security.md](docs/security.md) | Medidas de seguridad |
| [deployment.md](docs/deployment.md) | Guía de despliegue |
| [TESTING_GUIDE_TESTERS.md](docs/TESTING_GUIDE_TESTERS.md) | **Guía para testers** |
| [DESIGN_IMPLEMENTATION_STATUS.md](DESIGN_IMPLEMENTATION_STATUS.md) | Estado de implementación del diseño |

---

## 🚀 Despliegue a GitHub

Antes de subir a GitHub, asegúrate de:

1. **Configuración**
   - [ ] `.env.example` está configurado correctamente
   - [ ] `.env` está en `.gitignore`
   - [ ] `node_modules/` está en `.gitignore`

2. **Documentación**
   - [ ] README actualizado (este archivo)
   - [ ] Guía de testing para testers disponible
   - [ ] Especificación de API documentada

3. **Código**
   - [ ] Sin errores de compilación
   - [ ] TypeScript strict mode
   - [ ] Validaciones Zod en backend

4. **Testing**
   - [ ] Testers han validado interfaz visual
   - [ ] Temas light/dark funcionan
   - [ ] Responsive en móvil (360px)
   - [ ] Sin bugs críticos

Ver [DESIGN_IMPLEMENTATION_STATUS.md](DESIGN_IMPLEMENTATION_STATUS.md) para verificar estado del diseño.

---

## 🧭 Navegación Rápida por Rol

### 👤 Soy Tester
Quiero probar la plataforma y reportar bugs.
```
┌─ Empezar por: docs/TESTING_GUIDE_TESTERS.md
│  ├─ Checklist visual (temas, componentes)
│  ├─ Testing funcional (autenticación, reservas)
│  └─ Cómo reportar bugs
│
└─ También ver: docs/ui_ux.md (especificación visual)
```

### 👨‍💻 Soy Desarrollador Frontend
Quiero trabajar en la interfaz.
```
┌─ Empezar por: DESIGN_IMPLEMENTATION_STATUS.md
│  ├─ Qué está hecho
│  ├─ Qué falta (CRÍTICO: Dark mode dinámico)
│  └─ Plan de 5 fases
│
├─ Luego: docs/ui_ux.md (especificación)
├─ Y: docs/theme_system.md (sistema de temas)
└─ Referencias: frontend/README.md
```

### 👨‍💻 Soy Desarrollador Backend
Quiero trabajar en la API.
```
┌─ Empezar por: backend/README.md
│  ├─ Estructura de carpetas
│  ├─ Comandos disponibles
│  └─ Arquitectura
│
├─ Luego: docs/api_spec.md (endpoints)
├─ Y: docs/database.md (esquema)
└─ Referencias: docs/security.md
```

### 🚀 Voy a Subir a GitHub
Quiero asegurar que todo está listo.
```
┌─ Checklist: PRE_GITHUB_CHECKLIST.md
│  ├─ Documentación ✅
│  ├─ Diseño e interfaz ⚠️ (falta dark mode dinámico)
│  ├─ Testing 
│  ├─ Configuración
│  └─ Seguridad
│
├─ Resumen: DESIGN_VERIFICATION_SUMMARY.md
│  ├─ Hallazgos
│  ├─ Prioridades
│  └─ Próximos pasos
│
└─ Guía para testers: docs/TESTING_GUIDE_TESTERS.md
   (para incluir en GitHub)
```

### 🎨 Quiero Entender el Diseño
Quiero aprender la filosofía y especificación visual.
```
┌─ Empezar por: docs/ui_ux.md
│  └─ Filosofía (Soft UI, minimalismo, mobile-first)
│
├─ Temas: docs/theme_system.md
│  ├─ Colores light/dark
│  ├─ Jerarquía de selección (manual → sistema → hora)
│  └─ Implementación
│
└─ Skills: docs/skills.md
   └─ Stack técnico, roles, restricciones
```

### 📊 Quiero Estado Completo del Proyecto
Quiero una visión general.
```
┌─ Resumen ejecutivo: DESIGN_VERIFICATION_SUMMARY.md
│
├─ Estado detallado: DESIGN_IMPLEMENTATION_STATUS.md
│
├─ Documentación: DOCUMENTATION_STATUS.md
│
└─ Pre-deployment: PRE_GITHUB_CHECKLIST.md
```

---

## 🔗 Índice de Documentos

### 📖 Documentación Principal (en `docs/`)
- **[project_context.md](docs/project_context.md)** - Visión y contexto del producto
- **[project_structure.md](docs/project_structure.md)** - Estructura de carpetas
- **[skills.md](docs/skills.md)** - Stack, roles, restricciones clave
- **[ui_ux.md](docs/ui_ux.md)** - Especificación de interfaz visual
- **[theme_system.md](docs/theme_system.md)** - Sistema de temas light/dark
- **[api_spec.md](docs/api_spec.md)** - Especificación de endpoints REST
- **[database.md](docs/database.md)** - Esquema de base de datos
- **[security.md](docs/security.md)** - Medidas de seguridad
- **[architecture.md](docs/architecture.md)** - Decisiones arquitectónicas
- **[deployment.md](docs/deployment.md)** - Guía de despliegue

### 🧪 Testing y Verificación
- **[docs/TESTING_GUIDE_TESTERS.md](docs/TESTING_GUIDE_TESTERS.md)** ⭐ **Para testers**
  - Checklist visual completo
  - Testing funcional
  - Cómo reportar bugs
  
- **[DESIGN_IMPLEMENTATION_STATUS.md](DESIGN_IMPLEMENTATION_STATUS.md)** ⭐ **Para developers**
  - Estado actual del diseño
  - Qué falta implementar
  - Plan de 5 fases
  
- **[DESIGN_VERIFICATION_SUMMARY.md](DESIGN_VERIFICATION_SUMMARY.md)** ⭐ **Resumen Ejecutivo**
  - Hallazgos de verificación
  - Prioridades críticas
  - Skills verificados

### ✅ Checklists y Estados
- **[PRE_GITHUB_CHECKLIST.md](PRE_GITHUB_CHECKLIST.md)** - Todo lo que verificar antes de GitHub
- **[DOCUMENTATION_STATUS.md](DOCUMENTATION_STATUS.md)** - Estado de la documentación

### 🔧 README de Componentes
- **[backend/README.md](backend/README.md)** - Guía del backend
- **[frontend/README.md](frontend/README.md)** - Guía del frontend

---

## 💡 Consejos Rápidos

| Necesidad | Documento |
|-----------|-----------|
| Quiero probar la app | [docs/TESTING_GUIDE_TESTERS.md](docs/TESTING_GUIDE_TESTERS.md) |
| Quiero ver qué se hizo | [DESIGN_VERIFICATION_SUMMARY.md](DESIGN_VERIFICATION_SUMMARY.md) |
| Quiero ver qué falta | [DESIGN_IMPLEMENTATION_STATUS.md](DESIGN_IMPLEMENTATION_STATUS.md) |
| Voy a subir a GitHub | [PRE_GITHUB_CHECKLIST.md](PRE_GITHUB_CHECKLIST.md) |
| Quiero trabajar en frontend | [DESIGN_IMPLEMENTATION_STATUS.md](DESIGN_IMPLEMENTATION_STATUS.md) + [frontend/README.md](frontend/README.md) |
| Quiero trabajar en backend | [backend/README.md](backend/README.md) + [docs/api_spec.md](docs/api_spec.md) |
| Quiero entender el diseño | [docs/ui_ux.md](docs/ui_ux.md) + [docs/theme_system.md](docs/theme_system.md) |

---

## 🎯 Estado Actual del Proyecto

| Aspecto | Estado | Enlace |
|--------|--------|--------|
| **Documentación** | ✅ Actualizada | [DOCUMENTATION_STATUS.md](DOCUMENTATION_STATUS.md) |
| **Backend** | ✅ Funcional | [backend/README.md](backend/README.md) |
| **Frontend Base** | ✅ Implementado | [frontend/README.md](frontend/README.md) |
| **Diseño Visual** | ⚠️ Incompleto | [DESIGN_IMPLEMENTATION_STATUS.md](DESIGN_IMPLEMENTATION_STATUS.md) |
| **Dark Mode** | 🔴 No dinámico | [PRE_GITHUB_CHECKLIST.md](PRE_GITHUB_CHECKLIST.md) |
| **Testing Guide** | ✅ Creada | [docs/TESTING_GUIDE_TESTERS.md](docs/TESTING_GUIDE_TESTERS.md) |

---

## Desarrollo local con pnpm

Instala Node.js 20+ (se recomienda una versión LTS) y pnpm.

```bash
pnpm install
pnpm run build:backend
pnpm run test
```

Con PostgreSQL configurado en `.env`:

```bash
pnpm run migrate
pnpm run dev:backend
```

En otra terminal:

```bash
pnpm run dev:frontend
```

No se deben versionar `.env`, `node_modules/`, `dist/` ni `coverage/`.
