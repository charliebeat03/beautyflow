# SKILLS.md

# BeautyFlow AI Project Knowledge

Este documento contiene el conocimiento obligatorio que cualquier agente de IA debe conocer antes de modificar el proyecto.

---

# Nombre

BeautyFlow

---

# Tipo

SaaS

---

# Mercado Inicial

Manicuristas independientes en Cuba.

---

# Mercado Futuro

* Lashistas
* Especialistas en cejas
* Pedicuristas
* Maquillistas

---

# Filosofía

BeautyFlow NO reemplaza WhatsApp.

BeautyFlow complementa WhatsApp.

---

# Comunicación Principal

WhatsApp.

---

# Modelo de Negocio

Suscripciones.

---

# Planes

Mensual

Trimestral

Semestral

Anual

---

# Beneficios Especiales

Existen usuarios que pueden usar la plataforma gratuitamente.

Tipos:

* TESTER
* PROMOCIONAL
* INVITADO
* EXENTO_PAGO

Solo visibles para SUPERADMIN.

---

# Roles

SUPERADMIN

PROFESIONAL

CLIENTE

TESTER

---

# Stack

Frontend:

* React
* TypeScript
* Vite

Backend:

* Express.js
* TypeScript

Base de Datos:

* PostgreSQL

Proveedor:

* Supabase

Storage:

* Supabase Storage

---

# Restricciones Importantes

Nunca eliminar:

* Auditoría
* Suscripciones
* Feature Flags
* Beneficios Especiales

---

# Reservas

Las reservas son el núcleo del sistema.

---

Reglas:

* No pueden existir reservas duplicadas.
* La base de datos es la fuente de verdad.
* El frontend nunca decide disponibilidad.

---

# Calendario

Permite:

* Horarios laborales
* Bloqueo de días
* Bloqueo de horas
* Reservas
* Cancelaciones

---

# Cancelaciones

Pueden ser realizadas por:

* Cliente
* Profesional

---

Al cancelar:

* El horario vuelve a estar disponible.
* No se mueven otras citas.

---

# Catálogo

Permite:

* Imágenes
* Diseños
* Precios referencia

---

# Geolocalización

Prioridad:

Provincia

Municipio

---

Objetivo:

Mostrar profesionales cercanos.

---

# Panel Administrativo

Gestiona:

* Usuarios
* Pagos
* Suscripciones
* Estadísticas
* Auditoría
* Funciones Beta

---

# Funciones Beta

Implementadas mediante:

```text
Feature Flags
```

---

# Seguridad

Obligatoria:

* JWT
* bcrypt
* Validación backend
* Auditoría
* HTTPS
* Soft Delete

---

# Reglas para IA

Antes de modificar cualquier módulo:

1. Revisar impacto en base de datos.
2. Revisar impacto en API.
3. Revisar impacto en seguridad.
4. Revisar impacto en roles.
5. Revisar impacto en suscripciones.

---

# Regla Suprema

Si una modificación rompe:

* Reservas
* Seguridad
* Suscripciones

La modificación debe rechazarse hasta ser rediseñada.

---

# Visión

Convertirse en la plataforma líder para profesionales independientes de belleza en Cuba y posteriormente en Latinoamérica.
