# BeautyFlow — Plan maestro de transformación

**Versión:** 1.0  
**Aprobación:** aprobada por el propietario del proyecto el 31 de diciembre de 2026  
**Estado:** Etapas 1 (fases 0–3), 2 (fases 4–7) y 3 (fases 8–11) completadas, integradas en `main` y desplegadas; Etapa 4 (fases 12–16) completada, integrada y desplegada; QA física y benchmark quedan como validación operativa posterior  
**Repositorio:** `charliebeat03/beautyflow`  
**Rama de planificación:** `planning/stage-1-master-plan`  
**Base de auditoría del código:** `redesign/ui-reconstruction` — commit `eb076b644677cfdba5341e7ca3d20354faf0cd19`  
**Base desplegada observada:** `main` — commit `1a2025a113c912144bbbe0d735c8347dbfd00313`

> Este documento es la fuente canónica del programa de transformación. Sustituye como plan de ejecución a los roadmaps históricos de iteraciones anteriores, pero no elimina su valor histórico.

## 1. Objetivo

Transformar BeautyFlow en un SaaS de gestión, descubrimiento y reservas para profesionales independientes de belleza, inicialmente manicuristas en Cuba y con capacidad de expansión a pestañas, cejas, pedicura y maquillaje.

El resultado debe combinar:

- Identidad visual premium y reconocible.
- Experiencias públicas, de cliente, profesional y superadministración coherentes.
- Frontend mantenible, rápido y responsive.
- Backend modular, seguro y verificable.
- PostgreSQL como fuente de verdad para las reglas críticas.
- Aislamiento estricto entre negocios.
- Reservas sin duplicados y operaciones idempotentes.
- Pagos manuales y suscripciones consistentes.
- PWA, notificaciones y almacenamiento persistente.
- Pruebas automatizadas y manuales con evidencia.
- Documentación que permita continuar el proyecto en otra sesión.

BeautyFlow complementa WhatsApp; no pretende reemplazarlo.

## 2. Reglas de ejecución

1. No modificar código funcional durante la etapa de auditoría y planificación.
2. Cada fase tiene entregables y criterios de aceptación explícitos.
3. No dar por terminada una función por compilar o verse bien.
4. No confiar en restricciones del frontend para proteger recursos.
5. PostgreSQL es la autoridad sobre disponibilidad, reservas, pagos y estados.
6. Los cambios de esquema deben ser aditivos y migrables, salvo que exista una estrategia de datos aprobada.
7. No incluir secretos, tokens, contraseñas ni valores de variables sensibles en documentación, logs o commits.
8. No introducir dependencias por moda; cada una debe justificar coste, peso y mantenimiento.
9. Las animaciones y efectos visuales deben degradarse con elegancia en dispositivos modestos.
10. No se despliega a producción ni se realizan operaciones destructivas como parte de una fase sin revisar el impacto.
11. Al cerrar cada etapa: revisar diff, ejecutar pruebas, actualizar documentación, integrar en `main`, verificar la integración y volver a probar.
12. No iniciar la etapa siguiente sin autorización expresa del propietario.
13. Durante una etapa no se enviarán informes parciales; el informe se entrega al completar todas sus fases.
14. Las limitaciones externas se documentan y no se presentan como trabajo completado.

## 3. Producto y perfiles de uso

### Visitante
Puede explorar directorio, categorías, perfiles públicos, servicios, catálogos, precios y valoraciones sin registrarse. Puede iniciar contacto por WhatsApp y comenzar una reserva.

### Cliente
Puede gestionar cuenta, favoritos, reservas, cancelaciones permitidas, historial, notificaciones y preferencias.

### Profesional
Puede administrar perfil y publicación, servicios, catálogo, disponibilidad, agenda, reservas, clientes, valoraciones, suscripción y pagos manuales.

### Tester
Conserva la experiencia de su rol base y obtiene acceso a capacidades beta explícitamente habilitadas. No adquiere privilegios administrativos por ser tester.

### Superadmin
Administra usuarios, profesionales, planes, suscripciones, pagos, beneficios, feature flags, testers, estadísticas y auditoría.

## 4. Distribución de las 17 fases

| Etapa | Fases | Resultado |
|---|---:|---|
| 1. Diagnóstico, arquitectura y diseño | 0–3 | Baseline verificado, arquitectura objetivo, contrato de datos/API y sistema visual aprobado |
| 2. Experiencias principales | 4–7 | Frontend y recorridos públicos, cliente y profesional reconstruidos |
| 3. Capacidades SaaS | 8–11 | Administración, pagos, notificaciones, almacenamiento y PWA completos |
| 4. Calidad y lanzamiento | 12–16 | Seguridad, rendimiento, accesibilidad, pruebas y preparación comercial |

---

# ETAPA 1 — Diagnóstico, arquitectura y diseño

## Fase 0 — Auditoría, inventario y trazabilidad

**Objetivo:** establecer el estado real del producto sin modificar su implementación.

### Actividades
- Inspeccionar ramas, commits, PR, workflows, despliegues y configuración de infraestructura.
- Inventariar módulos, rutas, páginas, componentes, servicios y dependencias.
- Mapear rutas API reales desde Express y sus consumidores en el frontend.
- Identificar endpoints documentados pero ausentes y rutas reales no documentadas.
- Inspeccionar las 21 migraciones SQL, restricciones, índices y políticas.
- Identificar reglas de negocio, ownership y dependencias por rol.
- Clasificar funcionalidades como implementadas, parciales, ausentes, no verificadas o bloqueadas externamente.
- Registrar riesgos y deuda técnica con prioridad y evidencia.

### Entregables
- `docs/AUDIT_BASELINE_2026-12-31.md`
- Inventario de pantallas, roles, módulos y endpoints.
- Registro de discrepancias entre código, base de datos y documentación.
- Registro de riesgos priorizados.

### Criterios de aceptación
- Todas las rutas principales y módulos existentes están inventariados.
- Los estados de Git y despliegue están diferenciados.
- Las limitaciones de infraestructura están explícitas.
- No se afirma que una prueba pasó si no hay evidencia de su ejecución.

## Fase 1 — Arquitectura definitiva y definición funcional

**Objetivo:** establecer una arquitectura objetivo que aproveche la base existente y evite una reescritura innecesaria.

### Actividades
- Definir límites de módulos frontend/backend.
- Definir las experiencias y permisos por rol.
- Establecer el modelo de negocio/tenant para el MVP.
- Especificar flujos de reservas, cancelaciones, catálogo, suscripciones y pagos.
- Definir manejo de errores, estados de carga y recuperación.
- Definir contratos entre frontend, API y PostgreSQL.
- Revisar la estrategia de sesión y comunicación en tiempo real.
- Documentar decisiones y alternativas descartadas.

### Entregable
- `docs/TARGET_ARCHITECTURE.md`

### Criterios de aceptación
- Cada módulo tiene responsabilidad clara.
- Cada flujo crítico tiene estados y reglas de negocio definidos.
- No hay contradicciones deliberadas entre arquitectura y stack real.
- Las decisiones futuras de migración preservan datos y contratos o documentan su transición.

## Fase 2 — PostgreSQL, API y modelo de seguridad

**Objetivo:** fijar el modelo de datos y los límites de confianza.

### Actividades
- Contrastar el esquema vivo con las migraciones.
- Verificar constraints, índices, claves compuestas, borrado lógico y estados.
- Definir tenant root y ownership de cada recurso.
- Auditar RLS, grants, roles y acceso por Data API.
- Establecer un contrato de API real y versionado.
- Definir política de migraciones, backups y rollback.
- Definir requisitos de autenticación, autorización, CSRF, CORS, rate limiting y auditoría.
- Diseñar pruebas negativas de IDOR/BOLA y aislamiento multi-negocio.

### Entregable
- `docs/DATA_API_SECURITY_AUDIT.md`

### Criterios de aceptación
- Cada tabla y endpoint tiene un modelo de acceso definido.
- Las reglas críticas se validan en backend y/o base de datos.
- Se conoce el papel efectivo de RLS y del rol de conexión de la aplicación.
- Las pruebas necesarias para demostrar aislamiento están especificadas.

## Fase 3 — Identidad visual y sistema UX/UI

**Objetivo:** definir una dirección visual original, accesible y viable en móviles.

### Actividades
- Definir identidad, voz visual, paleta y tipografía.
- Definir tokens de color, espacio, radio, elevación, capas y movimiento.
- Diseñar componentes y estados.
- Definir uso controlado de Liquid Glass, glassmorphism, mesh/aurora gradients, soft UI, iluminación y profundidad.
- Definir motion design, microinteracciones y transiciones.
- Diseñar layouts y navegación por rol.
- Especificar responsive desde 360 px y estados de carga, vacío, error y éxito.
- Definir reglas de reduced motion, contraste y fallback de efectos.

### Entregable
- `docs/DESIGN_SYSTEM_DIRECTION.md`

### Criterios de aceptación
- Existe una dirección visual consistente para todas las experiencias.
- Se distinguen patrones decorativos de componentes de trabajo.
- Los efectos tienen reglas de uso, fallback y límites de rendimiento.
- No se sacrifica legibilidad ni accesibilidad.

---

# ETAPA 2 — Reconstrucción de las experiencias principales

## Fase 4 — Fundaciones frontend y sistema de diseño
- Normalizar estructura de aplicación, rutas, layouts y guards visuales.
- Implementar tokens, temas y componentes compartidos.
- Unificar formularios, validación, feedback, errores, skeletons y empty states.
- Implementar carga diferida y límites de renderizado.
- Criterio: fundaciones coherentes, tipadas, probadas y aptas para las cuatro experiencias.

## Fase 5 — Experiencia pública y autenticación
- Landing, búsqueda, filtros, directorio, perfiles públicos, servicios, catálogo, valoraciones, CTA de WhatsApp y autenticación.
- Criterio: visitante puede descubrir y consultar profesionales; registro/login y sesión tienen estados de error y recuperación claros.

## Fase 6 — Experiencia cliente y reservas
- Inicio, favoritos, flujo de reserva, agenda personal, detalle, cancelación, historial y notificaciones.
- Criterio: reserva completa con disponibilidad validada en PostgreSQL; no se aceptan duplicados ni acceso a reservas ajenas.

## Fase 7 — Estudio profesional
- Dashboard, agenda día/semana/mes, disponibilidad recurrente y excepciones, servicios, catálogo, perfil, clientes, valoraciones, suscripción y preferencias.
- Criterio: profesional gestiona operaciones cotidianas desde móvil y escritorio; todas las mutaciones se autorizan en backend.

---

# ETAPA 3 — Operaciones y capacidades SaaS

## Fase 8 — Superadministración y testers
- Dashboard, usuarios, profesionales, planes, beneficios, feature flags, feedback, auditoría y operaciones sensibles.
- Criterio: privilegios exclusivos de SUPERADMIN y acciones auditadas.

## Fase 9 — Suscripciones y pagos
- Planes configurables, períodos, precios, pagos manuales, referencias, aprobación/rechazo, renovación, vencimiento e historial.
- Criterio: transiciones atómicas, idempotentes y consistentes entre pago y suscripción.

## Fase 10 — Notificaciones y tiempo real
- Centro de notificaciones, contador, eventos, Socket.IO, reconexión y control de duplicados.
- Criterio: el fallo de Push/Socket no revierte una reserva ni corrompe la operación principal.

## Fase 11 — Almacenamiento, multimedia y PWA
- Storage persistente, aislamiento de objetos, validación y optimización de imágenes, manifest, service worker, instalación, actualización y Push.
- Criterio: los archivos sobreviven a reinicios/despliegues y PWA/Push superan pruebas automatizadas y de integración; la matriz física de Android/iOS se verifica en la fase 15.

---

# ETAPA 4 — Seguridad, calidad y producto final

## Fase 12 — Seguridad avanzada y aislamiento multi-negocio
- Auditoría de auth, autorización, sesiones, endpoints, CSRF/XSS/SQLi, CORS, rate limits, secretos, archivos, RLS y concurrencia.
- Criterio: pruebas negativas demuestran que no existe acceso cruzado entre negocios ni escalada de privilegios.

## Fase 13 — Rendimiento y compatibilidad
- Optimizar carga, consultas, renderizado, imágenes, red, memoria, dependencias y animaciones.
- Criterio: rendimiento medido en móvil y red lenta, con fallback funcional para efectos no soportados.

## Fase 14 — Accesibilidad integral
- WCAG 2.2 AA como objetivo, teclado, foco, labels, lector de pantalla, contraste, touch targets y reduced motion.
- Criterio: recorridos críticos utilizables sin ratón y sin animación.

## Fase 15 — Pruebas y control de calidad
- Unitarias, integración, API, PostgreSQL, auth, permisos, E2E, concurrencia, responsive, regresión, rendimiento y accesibilidad.
- Criterio: matriz de pruebas con resultado, evidencia y defectos cerrados; nada se marca como probado por inspección visual solamente.

## Fase 16 — Documentación, skills y preparación comercial
- Documentación técnica completa, skills útiles, instalación, configuración, backups, observabilidad, despliegue, recuperación y checklist de lanzamiento.
- Criterio: release candidate verificable, documentación sincronizada e integración limpia en main.

---

## 5. Dependencias críticas

- Fase 0 alimenta todas las fases.
- Fases 1 y 2 condicionan la implementación frontend/backend y la seguridad.
- Fase 3 condiciona la consistencia visual de fases 4–7.
- Fase 4 es prerequisito de fases 5–8.
- Fase 6 depende de los contratos y reglas de la fase 2.
- Fases 9–11 dependen de la arquitectura y modelo de datos.
- Fase 12 revisa transversalmente los cambios anteriores; sus requisitos de diseño deben estar definidos desde fases 1–2.
- Fases 13–15 verifican el producto completo.
- Fase 16 cierra documentación y preparación comercial.

## 6. Puertas de integración por etapa

### Antes de integrar
- Revisar diff completo y archivos sensibles.
- Ejecutar lint/typecheck/build y pruebas de la etapa.
- Ejecutar migraciones en entorno no productivo.
- Revisar documentación y secretos.
- Verificar estado de ramas y conflictos.
- No mezclar cambios ajenos ni absorber una PR histórica sin auditarla.

### Integración
- Integrar en `main` mediante PR revisada.
- Confirmar SHA y archivos presentes en `main`.
- Verificar checks del commit integrado.
- Ejecutar smoke tests post-merge.
- Comprobar despliegue solo cuando esté autorizado y el entorno esté listo.

### Cierre
- Registrar commit de integración, pruebas y limitaciones.
- Entregar informe de etapa.
- Esperar autorización antes de iniciar la siguiente.

## 7. Condiciones externas conocidas al aprobar el plan

- El repositorio aparece público. El conector disponible no expone una acción para cambiar la visibilidad; el propietario deberá cambiarlo manualmente desde GitHub Settings antes de iniciar uso real o compartir secretos/datos operativos.
- El proyecto Supabase `beautyflow` estuvo pausado por inactividad y se solicitó su restauración. La restauración debe alcanzar `ACTIVE_HEALTHY` y verificarse con consultas de solo lectura antes de dar por disponible la base de datos.
- Render muestra servicios configurados para desplegar desde `main`; no se desplegará la rama de planificación.
- El despliegue visible de producción apuntaba al commit de `main`, no a la rama de reconstrucción.
- La disponibilidad de servicios gratuitos y los límites de proveedores deberán revisarse antes del lanzamiento; no se asumirá ningún gasto.

## 8. Registro de aprobación

El propietario aprobó el plan de 17 fases y autorizó la Etapa 1 (fases 0–3). El 31 de diciembre de 2026 autorizó expresamente la Etapa 2 (fases 4–7) y otorgó autonomía para corregir los pendientes que correspondan a esta etapa. La privacidad del repositorio queda a cargo del propietario.


## 9. Actualización de infraestructura — 31 de diciembre de 2026

El proyecto Supabase `beautyflow` fue restaurado y su estado actual verificado como `ACTIVE_HEALTHY`. La base fue inspeccionada mediante consultas de solo lectura; los hallazgos se registran en `docs/AUDIT_BASELINE_2026-12-31.md` y `docs/DATA_API_SECURITY_AUDIT.md`.

El repositorio continúa público. El conector disponible no permite modificar la visibilidad; el propietario indicó que realizará el cambio manualmente antes del uso real de la aplicación.

La Etapa 1 no modifica datos, políticas, grants ni migraciones. Los hallazgos de Supabase se resolverán mediante diseño aprobado y pruebas en las fases 2 y 12.


## 10. Autorización de Etapa 2 — 31 de diciembre de 2026

El propietario autorizó expresamente comenzar la Etapa 2 (fases 4–7) y concedió autonomía para decidir e implementar las correcciones pendientes que correspondan a esta etapa, incluida la corrección del acceso a Supabase. La privacidad del repositorio queda reservada al propietario y no se modifica.

La Etapa 2 quedó completada e integrada mediante PR #3, commit `bd8369081107113ad5b97255cf64e48fd17fc8f1`. Su bitácora es [STAGE_2_IMPLEMENTATION_LOG.md](./STAGE_2_IMPLEMENTATION_LOG.md) y el cierre formal está en [STAGE_2_COMPLETION.md](./STAGE_2_COMPLETION.md).

El propietario autorizó la Etapa 3 (fases 8–11) el 31 de diciembre de 2026 y concedió autonomía equivalente a la etapa anterior. La Etapa 3 quedó completada mediante PR #4, merge commit `1a2025a113c912144bbbe0d735c8347dbfd00313`, y desplegada en Render. Su bitácora es [STAGE_3_IMPLEMENTATION_LOG.md](./STAGE_3_IMPLEMENTATION_LOG.md) y el cierre formal está en [STAGE_3_COMPLETION.md](./STAGE_3_COMPLETION.md).

La Etapa 4 (fases 12–16) está completada, integrada y desplegada. La validación manual de Push en dispositivos Android/iOS, lector de pantalla y benchmark con carga representativa quedan como comprobaciones operativas posteriores; no se presentan como pruebas ejecutadas. Ver el [informe de cierre de Etapa 4](./STAGE_4_IMPLEMENTATION_REPORT.md). La privacidad del repositorio continúa reservada al propietario.



## 11. Cierre de Etapa 3 — 31 de diciembre de 2026

El propietario autorizó expresamente la Etapa 3 (fases 8–11). Se completó y fusionó mediante PR #4 con squash merge en `1a2025a113c912144bbbe0d735c8347dbfd00313`.

Validación de integración:
- `BeautyFlow CI`, run `52975894799`: éxito en typecheck backend/frontend, Deno Edge Function, pruebas unitarias/seguridad, build frontend, migraciones PostgreSQL, idempotencia, concurrencia de pagos y ledger.
- `BeautyFlow frontend quality gate`, run `52975894770`: éxito.
- Render backend `dep-dcr5qkff3r2c7389e7l0`: live.
- Render frontend `dep-dcr5qkff3r2c7389e7ug`: live.
- El backend confirmó al arrancar que VAPID está configurado y que la integración de Supabase Storage superó una carga y eliminación firmadas de prueba.
- Supabase Storage Edge Function `beautyflow-media`: activa, versión 11.

El detalle técnico de la Etapa 3 está en [STAGE_3_COMPLETION.md](./STAGE_3_COMPLETION.md). La Etapa 4 se completó posteriormente; su cierre y limitaciones de QA física están en [STAGE_4_IMPLEMENTATION_REPORT.md](./STAGE_4_IMPLEMENTATION_REPORT.md).


## 13. Cierre de Etapa 4 — 31 de diciembre de 2026

Etapa 4 autorizada, implementada, integrada y desplegada mediante PR #5 y commit `87d750dea8399ddfea1d4338a6ab5f3359125600`.

- RLS habilitado y forzado en 26/26 tablas, 75 políticas.
- Rol runtime `beautyflow_runtime` comprobado como `NOBYPASSRLS`; Render confirmó que la aplicación inicia con rol no superusuario y sin bypass RLS.
- Pruebas A/B de lectura y escritura, protección del hash, aislamiento de perfiles y cancelación legítima de pago pendiente.
- Supabase Security Advisors sin findings.
- CI en main `53012004167`: SUCCESS.
- Render backend y frontend: LIVE.
- Nueva marca SVG, iconografía SVG, navegación móvil Liquid Glass y selector de tema corregido.
- Detalle y evidencia en [STAGE_4_IMPLEMENTATION_REPORT.md](./STAGE_4_IMPLEMENTATION_REPORT.md).

La auditoría física con lector de pantalla, Push en Android/iOS y benchmark con carga representativa requieren hardware y tráfico real; se documentan como comprobaciones operativas posteriores, no como pruebas simuladas. La privacidad del repositorio sigue reservada al propietario.


## 12. Reconciliación final de Etapa 4 — 31 de diciembre de 2026

Tras el cierre técnico y una revisión independiente de Supabase, se detectó una discrepancia en el estado aplicado de la migración 027. Se corrigió para ser idempotente y se añadió 029 para reconciliar entornos existentes. La validación posterior confirmó 26/26 tablas con RLS y FORCE RLS, 75 políticas en 26 tablas, rol runtime sin BYPASSRLS, helpers con search_path fijado, ledger inaccesible para el runtime, y Security Advisors sin findings. La prueba A/B transaccional confirmó aislamiento de lectura y escritura. La reconciliación se integra mediante PR separada y su CI debe pasar antes de considerar definitivo el cierre.
