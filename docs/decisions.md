# DECISIONS.md

# BeautyFlow - Architectural & Business Decisions

Versión 1.0

Este documento registra decisiones importantes del proyecto.

Su objetivo es evitar cambios innecesarios y mantener consistencia.

---

# DECISIÓN 001

## Modelo de Negocio

Decisión:

SaaS por suscripción.

Motivo:

Permite ingresos recurrentes.

Estado:

Aprobada.

---

# DECISIÓN 002

## Mercado Inicial

Decisión:

Comenzar únicamente con manicuristas.

Motivo:

Validar el producto en un nicho específico.

Estado:

Aprobada.

---

# DECISIÓN 003

## Expansión Futura

Decisión:

Permitir futuras categorías:

* Lashistas
* Especialistas en cejas
* Pedicuristas
* Maquillistas

Motivo:

Escalabilidad del negocio.

Estado:

Aprobada.

---

# DECISIÓN 004

## Comunicación Principal

Decisión:

WhatsApp será el canal principal de comunicación.

Motivo:

Es la herramienta más utilizada por las profesionales y clientes en Cuba.

Estado:

Aprobada.

---

# DECISIÓN 005

## Registro de Clientes

Decisión:

Los visitantes pueden navegar sin crear cuenta.

Motivo:

Reducir fricción.

Estado:

Aprobada.

---

# DECISIÓN 006

## Registro Profesional

Decisión:

Las profesionales deben registrarse obligatoriamente.

Motivo:

Necesitan gestionar agenda, catálogo y suscripción.

Estado:

Aprobada.

---

# DECISIÓN 007

## Sistema de Pagos

Decisión:

Pagos gestionados manualmente durante MVP y Beta.

Motivo:

Realidad del mercado cubano.

Estado:

Aprobada.

---

# DECISIÓN 008

## Beneficios Especiales

Decisión:

Existirán usuarios con acceso gratuito.

Tipos:

* TESTER
* PROMOCIONAL
* INVITADO
* EXENTO_PAGO

Solo visibles para Superadmin.

Estado:

Aprobada.

---

# DECISIÓN 009

## Primeros Usuarios

Decisión:

Los primeros usuarios podrán recibir beneficios promocionales.

Motivo:

Facilitar adopción inicial.

Estado:

Aprobada.

---

# DECISIÓN 010

## Funciones Beta

Decisión:

Las funciones beta serán visibles únicamente para:

* TESTER
* SUPERADMIN

Motivo:

Evitar exponer funcionalidades inestables.

Estado:

Aprobada.

---

# DECISIÓN 011

## Sistema de Reservas

Decisión:

La base de datos es la fuente de verdad.

Motivo:

Evitar reservas duplicadas.

Estado:

Aprobada.

---

# DECISIÓN 012

## Cancelación de Reservas

Decisión:

Al cancelar una cita:

* Se libera el horario.
* No se reordenan otras reservas.

Motivo:

Respetar horarios de clientes existentes.

Estado:

Aprobada.

---

# DECISIÓN 013

## Actualización de Disponibilidad

Decisión:

Actualización automática periódica.

MVP:

Polling cada 10-15 segundos.

Futuro:

Socket.io.

Estado:

Aprobada.

---

# DECISIÓN 014

## Geolocalización

Decisión:

Mostrar profesionales según:

* Provincia
* Municipio

Motivo:

Evitar recomendar profesionales demasiado alejados.

Estado:

Aprobada.

---

# DECISIÓN 015

## Repositorio

Decisión:

GitHub privado.

Motivo:

Protección del código fuente.

Estado:

Aprobada.

---

# DECISIÓN 016

## Arquitectura

Decisión:

Monolito modular.

Tecnologías:

* React
* Express
* PostgreSQL
* Supabase

Motivo:

Menor complejidad inicial.

Estado:

Aprobada.

---

# DECISIÓN 017

## Aplicación Instalable

Decisión:

Implementar PWA.

Motivo:

Mejor experiencia móvil.

Estado:

Planificada.

---

# DECISIÓN 018

## Seguridad

Decisión:

Implementar desde el inicio:

* JWT
* bcrypt
* Auditoría
* Roles
* HTTPS

Motivo:

Protección de datos.

Estado:

Aprobada.

---

# DECISIÓN 019

## Dashboard Administrativo

Decisión:

No mostrar acceso administrativo públicamente.

Motivo:

Reducir exposición.

Estado:

Aprobada.

---

# DECISIÓN 020

## Filosofía del Producto

Decisión:

BeautyFlow complementa WhatsApp.

No intenta reemplazar WhatsApp.

Estado:

Aprobada.


---

# DECISIÓN 021

## Arquitectura objetivo y stack

Decisión:

Mantener monolito modular, React/Vite, Express/TypeScript y PostgreSQL. Mantener `pg` y SQL parametrizado hasta que exista una razón medible para introducir un ORM. Mantener Socket.IO como canal realtime del MVP y no duplicarlo con otro servicio realtime sin necesidad.

Motivo:

Aprovechar el trabajo existente y reducir complejidad, peso y coste.

Estado:

Aprobada el 31-12-2026.

Referencia: `docs/TARGET_ARCHITECTURE.md`.

---

# DECISIÓN 022

## Tenant root del MVP

Decisión:

Utilizar `perfiles_profesionales.id` como ámbito del negocio en el modelo actual. Obtener `perfil_id` desde la identidad autenticada y validar ownership en cada operación. Si el producto evoluciona a negocios con múltiples miembros o sucursales, introducir una entidad `negocios` y membresías explícitas.

Motivo:

El esquema actual ya relaciona los recursos profesionales mediante `perfil_id` y limita el MVP a un perfil por usuario.

Estado:

Aprobada como modelo de MVP; su implementación y endurecimiento se validarán en fases 2 y 12.

---

# DECISIÓN 023

## Sistema visual y motion

Decisión:

Adoptar dirección Editorial Beauty-Tech / Soft Premium con Liquid Glass selectivo, superficies base legibles, gradientes ambientales, iluminación sutil y motion design funcional. Todos los efectos deben tener fallback y respetar reduced motion.

Motivo:

Diferenciar el producto sin perjudicar accesibilidad, rendimiento ni usabilidad.

Estado:

Aprobada como dirección visual el 31-12-2026.

Referencia: `docs/DESIGN_SYSTEM_DIRECTION.md`.

---

# DECISIÓN 024

## Plan maestro de transformación

Decisión:

Ejecutar exactamente 17 fases distribuidas en cuatro etapas: 0–3, 4–7, 8–11 y 12–16. Integrar cada etapa en `main`, verificarla después del merge y esperar autorización antes de iniciar la siguiente.

Motivo:

Control de calidad, trazabilidad y evitar que ramas secundarias se conviertan en versiones paralelas del producto.

Estado:

Aprobada por el propietario el 31-12-2026.

Referencia: `docs/MASTER_TRANSFORMATION_PLAN.md`.
