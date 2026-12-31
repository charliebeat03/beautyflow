# DECISIONS.md

# BeautyFlow - Architectural & Business Decisions

Versión 1.1

Este documento registra decisiones importantes del proyecto. El programa vigente de transformación está en [MASTER_TRANSFORMATION_PLAN.md](./MASTER_TRANSFORMATION_PLAN.md).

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

WhatsApp será el principal canal externo de comunicación.

Motivo:

Complementar el comportamiento habitual de profesionales y clientes.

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

Las profesionales deben registrarse y obtener la habilitación profesional correspondiente.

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

Adaptación al mercado inicial.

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

Las funciones beta serán visibles únicamente para TESTER y SUPERADMIN según el permiso de cada flag.

Motivo:

Evitar exponer funcionalidades inestables.

Estado:

Aprobada.

---

# DECISIÓN 011

## Sistema de Reservas

Decisión:

PostgreSQL es la fuente de verdad.

Motivo:

Evitar reservas duplicadas.

Estado:

Aprobada.

---

# DECISIÓN 012

## Cancelación de Reservas

Decisión:

Al cancelar una cita se libera el horario si todavía corresponde, pero no se reordenan otras reservas.

Motivo:

Respetar horarios existentes.

Estado:

Aprobada.

---

# DECISIÓN 013

## Actualización de Disponibilidad

Decisión:

La interfaz podrá actualizar disponibilidad periódicamente y mediante eventos en tiempo real.

Motivo:

Evitar que el cliente elija un horario que ya fue reservado.

Estado:

Aprobada.

---

# DECISIÓN 014

## Geolocalización

Decisión:

Mostrar profesionales según provincia y municipio.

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

Protección del código fuente y de la propiedad intelectual.

Estado:

Aprobada. La visibilidad observada el 31-12-2026 todavía era pública; el cambio debe realizarlo manualmente el propietario desde GitHub Settings porque el conector disponible no expone esta operación.

---

# DECISIÓN 016

## Arquitectura

Decisión:

Monolito modular en monorepo.

Tecnologías reales/objetivo:

* React + TypeScript + Vite
* Express + TypeScript
* PostgreSQL
* Supabase como plataforma gestionada

Motivo:

Menor complejidad inicial y evolución controlada.

Estado:

Aprobada.

---

# DECISIÓN 017

## Aplicación Instalable

Decisión:

Implementar PWA.

Motivo:

Mejor experiencia móvil y acceso instalable.

Estado:

Aprobada.

---

# DECISIÓN 018

## Seguridad

Decisión:

Implementar autenticación, autorización, validación backend, auditoría, HTTPS, protección de sesiones y aislamiento por negocio.

Motivo:

Protección de datos y operaciones.

Estado:

Aprobada.

---

# DECISIÓN 019

## Dashboard Administrativo

Decisión:

No mostrar acceso administrativo en navegación pública.

Motivo:

Reducir exposición accidental. Esto no sustituye la autorización en backend.

Estado:

Aprobada.

---

# DECISIÓN 020

## Filosofía del Producto

Decisión:

BeautyFlow complementa WhatsApp; no intenta reemplazarlo.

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

Referencia:

`docs/TARGET_ARCHITECTURE.md`.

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

Referencia:

`docs/DESIGN_SYSTEM_DIRECTION.md`.

---

# DECISIÓN 024

## Plan maestro de transformación

Decisión:

Ejecutar exactamente 17 fases distribuidas en cuatro etapas: 0–3, 4–7, 8–11 y 12–16. Integrar cada etapa en `main`, verificarla después del merge y esperar autorización antes de iniciar la siguiente.

Motivo:

Control de calidad, trazabilidad y evitar que ramas secundarias se conviertan en versiones paralelas del producto.

Estado:

Aprobada por el propietario el 31-12-2026.

Referencia:

`docs/MASTER_TRANSFORMATION_PLAN.md`.
