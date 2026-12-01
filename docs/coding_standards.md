# CODING_STANDARDS.md

# BeautyFlow Coding Standards

Versión 1.0

---

# Principios

Todo código debe ser:

* Legible
* Mantenible
* Escalable
* Reutilizable
* Testeable

---

# Lenguaje

Frontend:

```text
TypeScript
```

Backend:

```text
TypeScript
```

No usar JavaScript puro.

---

# Nombres

## Variables

Correcto:

```ts
const userProfile
const appointmentDate
const subscriptionPlan
```

Incorrecto:

```ts
const a
const x
const data1
```

---

## Funciones

camelCase

Correcto:

```ts
createAppointment()
updateProfile()
cancelSubscription()
```

---

## Componentes React

PascalCase

Correcto:

```ts
UserProfile.tsx

ProfessionalCard.tsx

CalendarView.tsx
```

---

## Interfaces

Prefijo I

```ts
IUser

IAppointment

IProfessionalProfile
```

---

# Componentes React

Máximo recomendado:

```text
200 líneas
```

Si crece demasiado:

Dividir.

---

# Hooks

Prefijo:

```ts
useAuth()

useAppointments()

useNotifications()
```

---

# API Calls

Nunca directamente en componentes.

Correcto:

```text
services/
```

---

Ejemplo:

```text
auth.service.ts

appointment.service.ts

payment.service.ts
```

---

# Validaciones

Frontend:

Zod

Backend:

Zod

---

# Manejo de Errores

Siempre:

```ts
try {
}
catch {
}
```

---

Nunca ignorar errores.

---

# Base de Datos

Nombres:

snake_case

Ejemplo:

```text
created_at

updated_at

user_id
```

---

# Archivos

Máximo recomendado:

```text
300 líneas
```

---

Si supera:

Separar responsabilidades.

---

# Comentarios

Comentar:

* Reglas de negocio complejas.
* Algoritmos especiales.

No comentar código obvio.

---

# Git

Commits:

Formato:

```text
tipo: descripción
```

Ejemplos:

```text
feat: add appointment creation

fix: resolve booking conflict

refactor: split notification service
```

---

# Branches

```text
main

develop

feature/*
```

---

Ejemplos:

```text
feature/auth

feature/calendar

feature/subscriptions
```

---

# Seguridad

Nunca subir:

```text
.env

keys

tokens

passwords
```

---

# Testing

Mínimo:

* Servicios
* Reservas
* Suscripciones
* Autenticación

---

# Regla de Oro

Si otro desarrollador no entiende tu código en 30 segundos:

El código debe mejorar.
