# BeautyFlow — Roadmap canónico

**Versión:** 3.0  
**Aprobado:** 31 de diciembre de 2026  
**Estado:** Etapas 1, 2 y 3 completadas, integradas en `main` y desplegadas. Etapa 4 no iniciada; requiere autorización expresa. Ver los [cierres de Etapa 2](./STAGE_2_COMPLETION.md) y [Etapa 3](./STAGE_3_COMPLETION.md), además de sus bitácoras.

El plan vigente es **[MASTER_TRANSFORMATION_PLAN.md](./MASTER_TRANSFORMATION_PLAN.md)**. Este documento reemplaza el roadmap histórico de MVP por iteraciones como instrumento de ejecución.

## Programa aprobado

| Etapa | Fases | Objetivo |
|---|---:|---|
| 1. Diagnóstico, arquitectura y diseño | 0–3 | Auditoría, arquitectura, modelo de datos/API/seguridad y sistema UX/UI |
| 2. Experiencias principales | 4–7 | Fundaciones frontend, público/autenticación, cliente/reservas y estudio profesional |
| 3. Capacidades SaaS | 8–11 | <b>Completada</b>: Superadmin/testers, pagos/suscripciones, notificaciones/tiempo real y Storage/PWA |
| 4. Calidad y lanzamiento | 12–16 | **Pendiente de autorización**: seguridad multi-negocio, rendimiento, accesibilidad, pruebas y preparación comercial |

## Estados de fase

Los estados se actualizarán únicamente con evidencia:
- **Pendiente:** no iniciada.
- **En curso:** trabajo autorizado en ejecución.
- **Bloqueada:** depende de proveedor, acceso o decisión externa.
- **Completada:** todos los criterios de aceptación superados y documentados.

No utilizar porcentajes históricos para estimar completitud.

## Documentos canónicos

- [Plan maestro de 17 fases](./MASTER_TRANSFORMATION_PLAN.md)
- [Cierre de Etapa 3](./STAGE_3_COMPLETION.md)
- [Baseline de auditoría 2026-12-31](./AUDIT_BASELINE_2026-12-31.md)
- [Arquitectura objetivo](./TARGET_ARCHITECTURE.md)
- [Datos, API y seguridad](./DATA_API_SECURITY_AUDIT.md)
- [Dirección del sistema visual](./DESIGN_SYSTEM_DIRECTION.md)

## Política de integración

Al cerrar cada etapa se revisará el diff completo, se ejecutarán pruebas, se actualizará la documentación, se integrará en `main`, se verificará el SHA y se repetirán las comprobaciones sobre la rama integrada. La siguiente etapa requiere autorización expresa.

## Roadmaps históricos

El plan de iteraciones anterior se conserva en [ROADMAP_LEGACY.md](./ROADMAP_LEGACY.md) por trazabilidad. Sus fechas, porcentajes y estados no son una certificación del estado actual.
