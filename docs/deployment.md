# DEPLOYMENT.md

# BeautyFlow Deployment

Versión 1.0

---

# Entornos

## Development

Máquina local.

---

## Staging

Pruebas internas.

---

## Production

Usuarios reales.

---

# Frontend

Proveedor inicial:

```text
Vercel
```

Ventajas:

* Gratis
* Fácil
* Integración GitHub

---

# Backend

Inicio:

```text
Render
```

o

```text
Railway
```

---

# Base de Datos

Proveedor:

```text
Supabase
```

---

# Storage

Proveedor:

```text
Supabase Storage
```

---

# Variables de Entorno Frontend

```env
VITE_API_URL=
```

---

# Variables Backend

```env
DATABASE_URL=

JWT_SECRET=

JWT_REFRESH_SECRET=

SUPABASE_URL=

SUPABASE_KEY=
```

---

# Flujo de Deploy

```text
GitHub

↓

Vercel

↓

Render

↓

Supabase
```

---

# GitHub

Repositorio:

Inicialmente:

```text
PRIVATE
```

---

Motivo:

Contiene lógica de negocio.

Planeas monetizar.

---

# Backups

Base de datos:

Diarios.

---

Retención:

```text
30 días
```

---

# Dominio

Fase Beta:

```text
beautyflow.vercel.app
```

---

Producción:

```text
beautyflow.app
```

---

# CI/CD

Automático mediante GitHub.

Push a:

```text
main
```

Despliega producción.

---

Push a:

```text
develop
```

Despliega staging.

---

# Monitoreo

Futuro:

```text
Sentry
```

---

# Escalado Futuro

Cuando existan cientos de profesionales:

Agregar:

```text
Redis
```

---

Cuando existan miles:

Agregar:

```text
CDN
```

---

Cuando existan decenas de miles:

Agregar:

```text
Microservicios
```

---

# Objetivo MVP

Costo mensual:

```text
0 USD
```

o muy cercano a cero.
