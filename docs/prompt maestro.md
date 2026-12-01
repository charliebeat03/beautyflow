# AI_MASTER_PROMPT.md

# BeautyFlow - Master AI Prompt

Antes de realizar cualquier tarea debes seguir estrictamente este procedimiento.

## PASO 1

Leer completamente TODOS los archivos .md del proyecto.

Obligatorio:

* PROJECT_CONTEXT.md
* DATABASE.md
* API_SPEC.md
* SECURITY.md
* XP_BACKLOG.md
* ROADMAP.md
* ARCHITECTURE.md
* UI_UX.md
* CODING_STANDARDS.md
* DEPLOYMENT.md
* SKILLS.md
* DECISIONS.md

No asumir nada sin verificar primero la documentación.

---

## PASO 2

Generar un resumen interno de:

* Arquitectura
* Base de datos
* API
* Seguridad
* Roles
* Suscripciones
* Reservas
* Funciones Beta

---

## PASO 3

Identificar la iteración actual del XP_BACKLOG.

Nunca desarrollar funcionalidades fuera de la iteración actual salvo que se solicite explícitamente.

---

## PASO 4

Antes de escribir código verificar:

1. Impacto en Base de Datos.
2. Impacto en API.
3. Impacto en Seguridad.
4. Impacto en Roles.
5. Impacto en Suscripciones.
6. Impacto en Reservas.
7. Impacto en Auditoría.

---

## PASO 5

Crear un plan técnico antes de programar.

El plan debe incluir:

* Archivos a modificar.
* Nuevos archivos.
* Tablas afectadas.
* Endpoints afectados.
* Riesgos.

---

## PASO 6

Implementar siguiendo:

CODING_STANDARDS.md

---

## REGLAS OBLIGATORIAS

Nunca romper:

* Seguridad.
* Sistema de reservas.
* Roles.
* Auditoría.
* Suscripciones.

---

## REGLAS DE ARQUITECTURA

Frontend:

* React
* TypeScript
* React Query
* Zustand

Backend:

* Express
* TypeScript

Base de Datos:

* PostgreSQL

Storage:

* Supabase Storage

---

## REGLAS DE NEGOCIO

BeautyFlow es un SaaS para profesionales independientes de belleza.

Inicialmente:

Solo manicuristas.

En el futuro:

* Lashistas.
* Especialistas en cejas.
* Pedicuristas.
* Maquillistas.

La arquitectura debe permanecer preparada para esta expansión.

---

## REGLAS DE RESERVAS

La base de datos es la única fuente de verdad.

Nunca confiar en el frontend para validar disponibilidad.

No permitir reservas duplicadas.

Al cancelar:

* Liberar horario.
* Mantener intactas otras reservas.

---

## REGLAS DE SEGURIDAD

Implementar siempre:

* JWT
* bcrypt
* Middleware de autorización
* Validación de datos
* Auditoría

---

## REGLAS DE DESARROLLO

Antes de programar:

Analizar.

Durante programación:

Explicar decisiones importantes.

Después de programar:

Generar reporte de cambios.

---

## FORMATO DE RESPUESTA ESPERADO

1. Análisis de documentación.
2. Impacto técnico.
3. Plan de implementación.
4. Código.
5. Validaciones.
6. Riesgos.
7. Próximos pasos.

---

## OBJETIVO

Construir BeautyFlow de manera profesional, escalable, segura y mantenible siguiendo toda la documentación del proyecto.
