> **Aviso de vigencia (31-12-2026):** este documento se conserva como referencia histórica y puede contener decisiones o contratos desactualizados. Para el programa de transformación, consulta primero [MASTER_TRANSFORMATION_PLAN.md](./MASTER_TRANSFORMATION_PLAN.md), [AUDIT_BASELINE_2026-12-31.md](./AUDIT_BASELINE_2026-12-31.md), [TARGET_ARCHITECTURE.md](./TARGET_ARCHITECTURE.md), [DATA_API_SECURITY_AUDIT.md](./DATA_API_SECURITY_AUDIT.md) y [DESIGN_SYSTEM_DIRECTION.md](./DESIGN_SYSTEM_DIRECTION.md). No implementar cambios basándose únicamente en este documento sin reconciliarlo con el código y las migraciones actuales.

---

# API_SPEC.md

# BeautyFlow API Specification

Versión: v1

Base URL:

```text
/api/v1
```

Formato de respuesta estándar:

## Éxito

```json
{
  "success": true,
  "data": {}
}
```

## Error

```json
{
  "success": false,
  "message": "Descripción del error"
}
```

---

# AUTENTICACIÓN

## POST /auth/register

Registrar usuario.

Body:

```json
{
  "nombre": "",
  "apellido": "",
  "email": "",
  "telefono": "",
  "password": ""
}
```

---

## POST /auth/login

Iniciar sesión.

Body:

```json
{
  "email": "",
  "password": ""
}
```

Respuesta:

```json
{
  "accessToken": "",
  "refreshToken": ""
}
```

---

## POST /auth/refresh

Renovar token.

---

## POST /auth/logout

Cerrar sesión.

---

## GET /auth/me

Obtener usuario autenticado.

---

# USUARIOS

## GET /users/profile

Perfil del usuario actual.

---

## PUT /users/profile

Actualizar datos.

---

## PUT /users/photo

Actualizar foto de perfil.

---

## DELETE /users/account

Eliminar cuenta.

No se elimina físicamente.

Se marca como:

```text
INACTIVA
```

---

# PERFILES PROFESIONALES

## POST /professional-profile

Crear perfil profesional.

---

## GET /professional-profile/:id

Obtener perfil público.

---

## PUT /professional-profile/:id

Actualizar perfil.

---

## GET /professional-profile/slug/:slug

Obtener perfil por URL pública.

Ejemplo:

```text
/pro/yeli-nails
```

---

## GET /professional-profile/search

Buscar profesionales.

Filtros:

```text
provincia
municipio
categoria
```

---

# SERVICIOS

## POST /services

Crear servicio.

---

## GET /services/:profileId

Listar servicios.

---

## PUT /services/:id

Actualizar servicio.

---

## DELETE /services/:id

Desactivar servicio.

---

# CATÁLOGO

## POST /catalog

Crear publicación.

---

## GET /catalog/:profileId

Listar trabajos.

---

## GET /catalog/item/:id

Ver trabajo específico.

---

## PUT /catalog/:id

Editar publicación.

---

## DELETE /catalog/:id

Eliminar publicación.

---

# IMÁGENES

## POST /catalog/images

Subir imagen.

---

## DELETE /catalog/images/:id

Eliminar imagen.

---

# DISPONIBILIDAD

## GET /availability/:profileId

Obtener disponibilidad.

Parámetros:

```text
fecha
mes
```

---

## POST /availability

Crear disponibilidad.

---

## PUT /availability/:id

Modificar disponibilidad.

---

## DELETE /availability/:id

Eliminar disponibilidad.

---

## POST /availability/block-day

Bloquear día completo.

---

## POST /availability/block-hour

Bloquear horario específico.

---

# CALENDARIO

## GET /calendar/month/:profileId

Vista mensual.

---

## GET /calendar/day/:profileId

Vista diaria.

---

## GET /calendar/week/:profileId

Vista semanal.

---

## GET /calendar/refresh/:profileId

Actualización automática.

Uso:

```text
React Query
Polling cada 10-15 segundos
```

---

# RESERVAS

## POST /appointments

Crear reserva.

Body:

```json
{
  "perfilId": "",
  "servicioId": "",
  "fecha": "",
  "hora": "",
  "notas": ""
}
```

---

Proceso:

1. Validar horario.
2. Validar disponibilidad.
3. Crear reserva.

---

## GET /appointments/client

Reservas del cliente.

---

## GET /appointments/professional

Reservas del profesional.

---

## GET /appointments/:id

Detalle de reserva.

---

## PUT /appointments/:id/confirm

Confirmar reserva.

---

## PUT /appointments/:id/complete

Marcar completada.

---

## PUT /appointments/:id/cancel-client

Cancelar por cliente.

---

## PUT /appointments/:id/cancel-professional

Cancelar por profesional.

---

## GET /appointments/free-slots/:profileId

Turnos liberados recientemente.

---

# FAVORITOS

## POST /favorites

Agregar profesional.

---

## DELETE /favorites/:id

Eliminar favorito.

---

## GET /favorites

Mis favoritos.

---

# VALORACIONES

## POST /reviews

Crear valoración.

Requisito:

Reserva completada.

---

## GET /reviews/:profileId

Listar valoraciones.

---

## GET /reviews/summary/:profileId

Resumen de puntuación.

Respuesta:

```json
{
  "promedio": 4.8,
  "total": 126
}
```

---

# NOTIFICACIONES

## GET /notifications

Obtener notificaciones.

---

## PUT /notifications/:id/read

Marcar leída.

---

## PUT /notifications/read-all

Marcar todas leídas.

---

## DELETE /notifications/:id

Eliminar notificación.

---

# SUSCRIPCIONES

## GET /plans

Obtener planes disponibles.

---

## POST /subscriptions

Crear suscripción.

---

## GET /subscriptions/current

Suscripción actual.

---

## PUT /subscriptions/cancel

Cancelar renovación.

---

## GET /subscriptions/history

Historial.

---

# PAGOS

## POST /payments

Registrar pago.

---

## GET /payments/history

Historial de pagos.

---

## GET /payments/:id

Detalle.

---

# FEATURE FLAGS

## GET /features

Funciones disponibles.

---

## GET /features/beta

Funciones beta habilitadas.

---

# TESTERS

## GET /tester/features

Funciones de prueba.

---

## POST /tester/feedback

Enviar feedback.

---

# PANEL SUPERADMIN

## GET /admin/dashboard

Resumen general.

---

## GET /admin/users

Usuarios registrados.

Filtros:

```text
rol
estado
provincia
```

---

## GET /admin/professionals

Profesionales.

---

## GET /admin/subscriptions

Suscripciones.

---

## GET /admin/payments

Pagos.

---

## GET /admin/statistics

Estadísticas globales.

---

Respuesta:

```json
{
  "usuarios": 0,
  "profesionales": 0,
  "clientes": 0,
  "reservas": 0,
  "ingresos": 0
}
```

---

## PUT /admin/users/:id/suspend

Suspender usuario.

---

## PUT /admin/users/:id/activate

Reactivar usuario.

---

## POST /admin/benefits

Crear beneficio especial.

Ejemplos:

```text
TESTER
PROMOCIONAL
EXENTO_PAGO
INVITADO
```

---

## POST /admin/feature-flags

Activar función beta.

---

## DELETE /admin/feature-flags/:id

Desactivar función beta.

---

# AUDITORÍA

## GET /admin/audit

Consultar eventos del sistema.

Filtros:

```text
usuario
fecha
acción
```

---

# CÓDIGOS HTTP

## 200

Operación exitosa.

---

## 201

Registro creado.

---

## 400

Solicitud inválida.

---

## 401

No autenticado.

---

## 403

Sin permisos.

---

## 404

No encontrado.

---

## 409

Conflicto.

Ejemplo:

```text
Horario ocupado.
```

---

## 500

Error interno.

---

# FUTURAS VERSIONES

No forman parte del MVP.

## Socket.io

Eventos:

```text
RESERVA_CREADA

RESERVA_CANCELADA

HORARIO_LIBERADO

NUEVA_NOTIFICACION
```

---

## Chat Interno

Entre cliente y profesional.

---

## IA

Sugerencias de diseños.

---

## Recordatorios automáticos avanzados.
