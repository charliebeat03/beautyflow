# BeautyFlow - Segunda auditoría profunda

Fecha: 2026-09-11

## Correcciones realizadas en esta pasada

### Backend
- Corregido el orden de rutas Express que hacía que rutas específicas fueran capturadas por `/:id`.
- Corregida la carga de secretos JWT: ahora se leen después de `dotenv.config()` y no quedan congelados como cadena vacía por el orden de imports.
- Añadido control de acceso profesional basado en suscripción activa para gestionar servicios, disponibilidad y catálogo.
- Corregida la privacidad de perfiles públicos y favoritos para no devolver columnas privadas mediante `SELECT *`.
- Corregida la búsqueda de perfiles públicos para filtrar usuarios activos y no eliminados.
- Corregido el acceso público a servicios para exigir perfil visible.
- Corregido manejo de JSONB de `push_subscriptions`, que podía intentar `JSON.parse()` sobre un objeto ya parseado por `pg`.
- Añadida validación mínima de suscripciones Web Push.
- Corregida creación de favoritos para no permitir favoritos de perfiles ocultos/inactivos.
- Añadida protección de Socket.IO: un socket no autenticado no puede conectarse y un profesional solo puede entrar en su propia sala.
- Añadida sala de perfil para actualizaciones de disponibilidad en tiempo real sin emitir datos privados de reservas.
- Corregida liberación de reservas canceladas mediante índice único parcial, permitiendo reservar de nuevo el mismo horario.
- Añadidas restricciones de integridad para estados de disponibilidad, reservas y pagos.
- Normalización de emails en consultas y restricción única case-insensitive.
- Permitido pago manual sin exigir `proveedor_id`, compatible con efectivo.
- Añadida razón de rechazo de pagos.
- Una suscripción de pago ya no queda activa antes de que exista un pago aprobado: pasa a `PENDING_PAYMENT`.
- Al aprobar un pago se calcula/extiende la fecha de vencimiento según la duración del plan.
- Impedido que un profesional manipule directamente un horario como `RESERVADO` o modifique un horario ya reservado.
- Añadido flujo base de solicitud de acceso profesional: `CLIENTE -> solicitud -> SUPERADMIN -> aprobación/rechazo -> PROFESIONAL`.

### Frontend
- Corregidas referencias de perfil/favorito que utilizaban `usuario_id` cuando correspondía `perfil.id`.
- Añadida navegación pública por `#/pro/:slug`.
- El perfil público ahora carga servicios y catálogo.
- Corregido cálculo de fecha inicial del calendario para usar fecha local en vez de UTC.
- Corregido hover de `Card`: `&:hover` no funciona en estilos inline de React, ahora se usa clase CSS.
- El editor de perfil ya no crea directamente un perfil profesional para cualquier cliente: inicia una solicitud de acceso.
- Añadida API frontend para solicitudes profesionales.

## Hallazgos aún pendientes

### Alta prioridad
1. El flujo completo de reservas desde el perfil público todavía necesita UI real. `ReservationFlow.tsx` sigue siendo placeholder y `ReservationForm.tsx` es una interfaz de demostración basada en IDs manuales.
2. El sistema de roles administrativos `ADMIN`, `OPERATOR`, `FINANCE`, `VIEWER` todavía no está implementado como autorización granular. Actualmente varias operaciones administrativas siguen dependiendo de `SUPERADMIN`.
3. Acceso especial/cortesía, testers persistentes y licencias no están completamente modelados en BD.
4. Expiración de suscripciones está protegida para algunas operaciones, pero todavía no existe un proceso automático que marque todas las suscripciones vencidas como `EXPIRED`.
5. El pago aprobado y la activación de suscripción deberían tener auditoría transaccional completa.
6. Notificaciones de disponibilidad liberada todavía necesitan reglas de destinatarios/opt-in para evitar spam.

### Media prioridad
7. Disponibilidad permite crear intervalos que se solapen con otros intervalos del mismo profesional. Debe añadirse una restricción de no solapamiento o validación transaccional.
8. `catalogo` no tiene estado de publicación/activo. Todo catálogo de un perfil visible se considera público.
9. Upload de imágenes real todavía no está implementado. Actualmente el backend recibe URLs.
10. Email verification no está implementado como flujo completo de producción.
11. Recuperación de contraseña no está implementada.
12. Hay varios `alert()`/`console.*` en frontend. Para producción deben sustituirse por toasts/logging controlado.
13. El dashboard administrativo tiene botones de gestión que aún no tienen navegación/acción completa.
14. El frontend no tiene un router formal. Hash routing funciona para el MVP, pero debe consolidarse antes de producción.

## Validaciones ejecutadas en este entorno

- Búsqueda estática de rutas y detección de colisiones: sin colisiones restantes de rutas específicas contra `/:id`.
- Búsqueda de artefactos prohibidos: sin `.git`, `node_modules`, `dist`, `coverage` ni `.env` dentro del paquete.
- Búsqueda de imports frontend hacia `api.ts`: sin funciones inexistentes detectadas.
- TypeScript backend: el parser avanzó sin errores de sintaxis; el chequeo completo no puede resolverse aquí porque el paquete limpio no contiene `node_modules` ni el entorno tiene los tipos instalados.
- TypeScript frontend: el chequeo completo requiere las dependencias de Vite/React del `pnpm install`.
- PostgreSQL real: no disponible en este entorno, por lo que las migraciones 010/011 deben validarse en una instancia PostgreSQL limpia.

## Conclusión

El paquete está considerablemente más consistente y seguro que la versión inicial, pero **todavía no debe considerarse producción**. La siguiente etapa técnica prioritaria debería ser completar el flujo real de reserva desde perfil público, autorización administrativa granular y pruebas de integración PostgreSQL con dos clientes concurrentes.
