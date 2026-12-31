> **Aviso de vigencia (31-12-2026):** este documento se conserva como referencia histórica y puede contener decisiones o contratos desactualizados. Para el programa de transformación, consulta primero [MASTER_TRANSFORMATION_PLAN.md](./MASTER_TRANSFORMATION_PLAN.md), [AUDIT_BASELINE_2026-12-31.md](./AUDIT_BASELINE_2026-12-31.md), [TARGET_ARCHITECTURE.md](./TARGET_ARCHITECTURE.md), [DATA_API_SECURITY_AUDIT.md](./DATA_API_SECURITY_AUDIT.md) y [DESIGN_SYSTEM_DIRECTION.md](./DESIGN_SYSTEM_DIRECTION.md). No implementar cambios basándose únicamente en este documento sin reconciliarlo con el código y las migraciones actuales.

---

# SECURITY.md

# BeautyFlow Security Specification

Versión: 1.0

Objetivo:

Proteger:

* Usuarios
* Profesionales
* Clientes
* Reservas
* Pagos
* Datos personales
* Administración del sistema

---

# Principio General

La seguridad NO debe depender del frontend.

React únicamente muestra información.

Toda validación crítica debe realizarse en:

* Backend (Express)
* Base de Datos (PostgreSQL)

---

# Autenticación

Sistema:

```text
JWT Access Token
+
Refresh Token
```

---

## Access Token

Duración recomendada:

```text
15 minutos
```

---

## Refresh Token

Duración recomendada:

```text
30 días
```

---

## Almacenamiento

Nunca almacenar tokens en:

```text
localStorage
```

Recomendado:

```text
HttpOnly Cookies
```

---

# Contraseñas

Nunca almacenar contraseñas en texto plano.

---

## Hashing

Utilizar:

```text
bcrypt
```

---

## Recomendación

Mínimo:

```text
10-12 rounds
```

---

# Política de Contraseñas

Mínimo:

* 8 caracteres

Recomendado:

* Mayúscula
* Minúscula
* Número

No obligatorio para MVP.

---

# Autorización por Roles

Roles:

```text
SUPERADMIN

PROFESIONAL

CLIENTE

TESTER
```

---

## Middleware Obligatorio

Cada endpoint protegido debe validar:

```text
Token válido
+
Permisos suficientes
```

---

# Protección de Rutas

Ejemplo:

```text
/admin/*
```

Solo:

```text
SUPERADMIN
```

---

Ejemplo:

```text
/professional/*
```

Solo:

```text
PROFESIONAL
```

---

# Protección de Reservas

Un cliente solo puede:

* Ver sus reservas.
* Cancelar sus reservas.

---

Nunca:

* Modificar reservas de otros usuarios.

---

# Protección de Perfiles

Un profesional solo puede:

* Editar su propio perfil.
* Editar sus servicios.
* Editar su catálogo.

---

Nunca:

* Editar perfiles ajenos.

---

# Protección Contra Reservas Duplicadas

Problema:

Dos clientes reservan el mismo horario.

---

Solución:

Validación en PostgreSQL.

La base de datos es la fuente de verdad.

---

## Restricción

No pueden existir dos reservas activas para:

```text
perfil_id
fecha
hora_inicio
```

---

## Resultado

Primer usuario:

Reserva exitosa.

Segundo usuario:

Error:

```text
409 Conflict
```

---

# Protección Contra Fuerza Bruta

Login protegido.

---

## Rate Limiting

Recomendado:

```text
5 intentos
```

por:

```text
15 minutos
```

---

Después:

```text
Bloqueo temporal
```

---

# Protección de APIs

Todas las rutas protegidas requieren:

```text
Authorization Bearer Token
```

---

# CORS

Solo dominios autorizados.

Ejemplo:

```text
beautyflow.app

admin.beautyflow.app
```

---

# Validación de Datos

Nunca confiar en:

```text
Frontend
```

---

Validar siempre:

* Email
* Teléfono
* Fechas
* IDs
* Horarios

---

Herramientas recomendadas:

```text
Zod

o

Joi
```

---

# Sanitización

Eliminar:

* Scripts
* HTML peligroso
* Inyecciones

---

Protección contra:

```text
XSS
```

---

# Protección SQL Injection

Usar:

```text
ORM
```

o

```text
Query Builder
```

---

Nunca:

```text
SQL concatenado
```

---

# Protección CSRF

Si se usan cookies:

Implementar:

```text
CSRF Token
```

---

# Gestión de Archivos

Imágenes únicamente.

---

Formatos permitidos:

```text
jpg
jpeg
png
webp
```

---

Tamaño máximo recomendado:

```text
5MB
```

---

Nunca ejecutar archivos subidos.

---

# Protección de Imágenes

Almacenar en:

```text
Supabase Storage
```

---

Nunca dentro del servidor Express.

---

# Seguridad de Pagos

Registrar:

* Fecha
* Monto
* Referencia
* Usuario

---

Toda aprobación de pago debe quedar auditada.

---

# Auditoría

Registrar:

* Login
* Logout
* Reservas
* Cancelaciones
* Cambios de perfil
* Cambios de suscripción
* Aprobaciones de pagos

---

Tabla:

```text
auditoria
```

---

# Notificaciones de Seguridad

Eventos importantes:

* Cambio de contraseña
* Cambio de email
* Suspensión de cuenta

---

# Gestión de Cuentas Inactivas

Usuarios eliminados:

```text
Soft Delete
```

---

Nunca borrar información crítica inmediatamente.

---

# Seguridad del Panel Administrativo

El panel administrativo:

* No debe aparecer en navegación pública.
* No debe aparecer en menús normales.
* No debe ser indexado.

---

Acceso:

URL privada conocida únicamente por administradores.

Ejemplo:

```text
/admin
```

---

Además:

Validación obligatoria de rol.

---

# Seguridad para Funciones Beta

Las funciones beta solo pueden ser visibles para:

* Testers
* Superadmin

---

Implementación:

```text
Feature Flags
```

---

# Variables de Entorno

Nunca almacenar:

* Secrets
* JWT Secret
* Keys

Dentro del código.

---

Usar:

```text
.env
```

---

Ejemplos:

```text
DATABASE_URL

JWT_SECRET

SUPABASE_URL

SUPABASE_KEY
```

---

# HTTPS

Obligatorio en producción.

Nunca transmitir:

* Contraseñas
* Tokens

Por HTTP.

---

# Backups

Base de datos:

Diario.

---

Retención mínima:

```text
30 días
```

---

# Monitoreo

Registrar:

* Errores
* Excepciones
* Intentos fallidos de login

---

Herramientas futuras:

```text
Sentry
```

---

# Seguridad MVP

Obligatorio desde el primer día:

✔ JWT

✔ bcrypt

✔ Validaciones Backend

✔ Roles

✔ Rate Limiting

✔ Auditoría

✔ HTTPS

✔ Soft Delete

✔ Restricción de reservas duplicadas

✔ Protección de imágenes

---

# Regla de Oro

Nunca confiar en:

* React
* El navegador
* El usuario

Siempre confiar únicamente en:

* Backend
* PostgreSQL
