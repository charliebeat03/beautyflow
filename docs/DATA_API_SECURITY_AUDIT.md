# BeautyFlow — Modelo de datos, contrato API y seguridad

**Estado:** diseño de referencia aprobado en Etapa 1, Fases 1–2  
**Esquema inspeccionado:** migraciones 001–021 en `redesign/ui-reconstruction`  
**Base viva:** pendiente de validación tras restauración de Supabase.

## 1. Fuente de verdad

La fuente de verdad del esquema es el conjunto ordenado de migraciones SQL versionadas y el esquema vivo verificado. Los documentos históricos `docs/database.md` y `docs/api_spec.md` contienen diferencias y no deben utilizarse como contrato de implementación hasta reconciliarlos.

## 2. Entidades detectadas en migraciones

| Tabla | Propósito | Ámbito principal |
|---|---|---|
| roles | Roles de plataforma | Global |
| usuarios | Cuenta, identidad y estado | Usuario |
| refresh_tokens | Hash de sesiones renovables | Usuario |
| categorias_profesionales | Categorías de actividad | Global |
| perfiles_profesionales | Perfil público y tenant root actual | Negocio |
| provincias / municipios | Ubicación | Global |
| servicios | Oferta de cada perfil | perfil_id |
| disponibilidad | Horarios y bloqueos | perfil_id |
| catalogo | Publicaciones de trabajos | perfil_id |
| catalogo_imagenes | Imágenes de cada publicación | Indirecto vía catalogo |
| reservas | Cita y participantes | cliente + perfil + profesional |
| favoritos | Relación usuario/perfil | usuario + perfil |
| valoraciones | Opinión asociada a reserva | reserva + perfil/profesional |
| notificaciones | Mensajes internos por usuario | usuario |
| planes | Planes comerciales | Global |
| suscripciones | Contrato de plan por usuario | usuario |
| pagos | Registro de pago manual | usuario + suscripción |
| audit_logs | Registro de acciones | actor |
| push_subscriptions | Suscripciones de dispositivos | usuario |
| solicitudes_profesional | Solicitud de habilitación profesional | usuario |
| beneficios_especiales | Exenciones y beneficios | perfil |
| feature_flags | Capacidades configurables | Global |
| tester_feedback | Feedback de testers | usuario |
| schema_migrations | Ledger de migraciones de aplicación | Sistema |

La lista debe contrastarse con `list_tables(verbose=true)` y el catálogo de PostgreSQL una vez que Supabase esté `ACTIVE_HEALTHY`.

## 3. Restricciones de integridad ya presentes en migraciones

- `usuarios.email` único y un índice único adicional sobre `LOWER(email)`.
- Un perfil profesional por usuario.
- Servicios y disponibilidad vinculados a un perfil.
- Reserva con referencias explícitas a perfil, servicio, disponibilidad y profesional mediante claves compuestas en migración 012.
- Disponibilidad con inicio anterior a fin.
- Exclusión GiST para impedir intervalos solapados por perfil y fecha, salvo filas marcadas BLOQUEADO.
- Índice único parcial para una reserva no cancelada por slot.
- Una valoración por reserva.
- Estados permitidos para disponibilidad, reserva, pagos y suscripción.
- Una suscripción activa y una pendiente por usuario según índices parciales.
- Una solicitud profesional pendiente por usuario.
- Una flag con clave única y formato validado.

## 4. Modelo tenant y ownership

### Tenant root MVP
`perfiles_profesionales.id` representa el ámbito del negocio actual. La relación usuario → perfil es uno a uno en el esquema inicial.

### Reglas de autorización
- No aceptar `perfil_id`, `profesional_id`, `usuario_id`, `creado_por` o `aprobado_por` enviados por cliente como autoridad.
- Obtener identidad/rol desde sesión validada y base de datos.
- Derivar el perfil del usuario autenticado o validar propiedad en el backend.
- Toda consulta profesional debe filtrar por perfil permitido, incluso cuando recibe un ID global.
- Las relaciones catálogo-imagen deben comprobar pertenencia del catálogo al perfil antes de mutar.
- Las reservas solo son visibles para cliente participante, profesional dueño o superadmin autorizado.
- Pagos solo son visibles para el dueño o superadmin; aprobación/rechazo solo superadmin.
- Beneficios especiales y datos administrativos nunca deben exponerse en respuestas públicas.
- Los endpoints públicos solo exponen campos deliberadamente públicos de perfiles, servicios, catálogos y valoraciones.

### Evolución multi-miembro
Si se requiere un negocio con varias cuentas, sucursales o empleadas, introducir `negocios` y `negocio_miembros` con roles/capacidades por tenant. No asumir que el usuario siempre es el negocio.

## 5. RLS y Supabase

La migración 020 habilita RLS en tablas de `public`, pero no crea políticas. El backend utiliza PostgreSQL directo y autenticación JWT propia, no Supabase Auth. Por tanto:
- `auth.uid()` no representa automáticamente el usuario de BeautyFlow.
- RLS sin políticas niega acceso a roles ordinarios cuando RLS aplica, pero no protege frente a roles propietarios/BYPASSRLS.
- Debe verificarse el usuario efectivo de `DATABASE_URL`, grants y exposición de Data API.
- No se debe publicar `service_role`, secreto de Supabase ni credenciales de Postgres.
- La estrategia final puede usar rol de aplicación dedicado `NOBYPASSRLS`, contexto de tenant/user transaccional y políticas; se debe probar el pool para evitar filtración de contexto entre conexiones.
- No activar políticas genéricas basadas solo en `TO authenticated`; eso autentica pero no autoriza ownership.
- Para UPDATE se requieren políticas de SELECT y pares `USING`/ `WITH CHECK`.
- Revisar views y funciones SECURITY DEFINER, privilegios y exposición.

## 6. Riesgos de migraciones y DB

- `backend/src/db/migrate.ts` aplica archivos SQL pendientes durante el arranque del backend.
- El ledger es `schema_migrations`, y la migración 021 marca como aplicadas migraciones previas para bases ya preparadas.
- No se observa advisory lock en el runner.
- Debe verificarse el estado real de migraciones, especialmente porque la aplicación ha evolucionado mediante varias ramas.
- No ejecutar migraciones contra producción como parte de la auditoría.
- Para fase 2, comparar nombres, columnas, constraints, índices, políticas, roles y extensiones del esquema vivo contra el repo.
- Antes de cualquier migración destructiva: backup, análisis de datos, plan reversible y aprobación.

## 7. Contrato API real observado

Base path: `/api/v1`.

### Auth
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `GET /auth/me`
- `PUT /auth/me/avatar`
- `DELETE /auth/account`

### Perfil profesional
- `POST /professional-profile`
- `GET /professional-profile/me`
- `GET /professional-profile/slug/:slug`
- `GET /professional-profile/search`
- `GET /professional-profile/:id`
- `PUT /professional-profile/:id`

### Servicios y disponibilidad
- `POST /services`
- `GET /services/perfil/:perfilId`
- `GET /services/:id`
- `PUT /services/:id`
- `DELETE /services/:id`
- `POST /availability`
- `GET /availability/perfil/:perfilId`
- `PUT /availability/:id`
- `DELETE /availability/:id`

### Catálogo
- `POST /catalog` (auth + professional access + profile ownership)
- `GET /catalog/mine` (auth + professional access; includes unpublished owner items)
- `POST /catalog/:catalogoId/images` (auth + ownership)
- `PUT /catalog/:catalogoId` (auth + professional access + ownership)
- `DELETE /catalog/:catalogoId` (auth + professional access + ownership)
- `DELETE /catalog/images/:imageId` (auth + professional access + image/profile ownership)
- `GET /catalog/perfil/:perfilId` (public; only visible/published profiles)

### Reservas
- `POST /reservations`
- `GET /reservations`
- `GET /reservations/:id`
- `POST /reservations/:id/cancel`

### Favoritos y valoraciones
- `POST /favorites`
- `DELETE /favorites/:perfil_id`
- `GET /favorites`
- `GET /favorites/check/:perfil_id`
- `GET /favorites/count/:perfil_id`
- `POST /ratings`
- `GET /ratings/profile/:perfil_id/stats`
- `GET /ratings/professional/:profesional_id/stats`
- `GET /ratings/professional/:profesional_id`
- `GET /ratings/:id`
- `PATCH /ratings/:id`

### Directorio y notificaciones
- `GET /directory/provincias`
- `GET /directory/municipios/:provincia_id`
- `GET /directory/categorias`
- `GET /directory/search`
- `GET /notifications`
- `GET /notifications/unread/list`
- `GET /notifications/unread/count`
- `PATCH /notifications/read/all`
- `GET /notifications/:id`
- `PATCH /notifications/:id/read`
- `DELETE /notifications/:id`

### Suscripciones y pagos
- `GET /subscriptions/plans`
- `GET /subscriptions/plans/:id`
- `GET /subscriptions/history`
- `POST /subscriptions/subscribe`
- `GET /subscriptions/my`
- `POST /subscriptions/renew`
- `PUT /subscriptions/cancel/:id`
- `POST /payments`
- `GET /payments`
- `GET /payments/admin/pending`
- `GET /payments/admin/all`
- `POST /payments/admin/:id/approve`
- `POST /payments/admin/:id/reject`
- `GET /payments/:id`

### Administración y herramientas
- `GET /admin/dashboard`
- `GET /admin/users`
- `GET /admin/professionals`
- `GET /admin/subscriptions`
- `GET /admin/plans`
- `POST /admin/plans`
- `PATCH /admin/plans/:id`
- `GET /admin/statistics`
- `PUT /admin/users/:id/suspend`
- `PUT /admin/users/:id/activate`
- `POST /admin/benefits`
- `POST /admin/feature-flags`
- `DELETE /admin/feature-flags/:id`
- `POST /admin/tester/feedback`
- `GET /audit`
- `GET /audit/user/:usuario_id`
- `GET /audit/action/:accion`
- `GET /audit/:id`
- `POST /professional-requests`
- `GET /professional-requests/my`
- `GET /professional-requests/admin/pending`
- `POST /professional-requests/admin/:id/approve`
- `POST /professional-requests/admin/:id/reject`
- `GET /testers`
- `POST /testers/:key`
- `POST /media/image`
- `POST /push/subscribe`
- `POST /push/unsubscribe`
- `POST /push/test`
- `GET /push/subscriptions`
- `GET /push/vapid-key`

## 8. Contrato API: gaps a cerrar

| Hallazgo | Estado actual | Resultado requerido |
|---|---|---|
| `docs/api_spec.md` | Rutas históricas distintas de Express | Regenerar y mantener contrato real |
| Catálogo update/delete | Resuelto en Etapa 2: rutas PUT/DELETE protegidas por ownership |
| Borrar imagen catálogo | Resuelto en Etapa 2: DELETE con ownership del perfil padre |
| Crear notificación desde cliente | Resuelto en Etapa 2: retirado wrapper frontend; creación exclusivamente desde flujos internos del servidor; no existe POST público |
| Auditoría | Rutas y controladores con guards internos | Formalizar contrato y límites de paginación |
| Solicitudes profesionales | Rutas existentes, documentación insuficiente | Documentar flujo cliente → aprobación admin → perfil |
| Respuestas | Formatos mezclan `success/data`, arrays directos y objetos | Normalizar gradualmente sin romper consumidores |
| Errores | Algunos controladores devuelven `message`, otros `error` | Definir envelope estable y códigos |

## 9. Autenticación y sesión: estado y objetivo

### Estado observado
- Access token JWT: 15 minutos.
- Refresh token JWT: 30 días.
- Hash de refresh token almacenado en tabla `refresh_tokens`.
- Cookie HttpOnly, `SameSite=Lax`, `Secure` en producción.
- Refresh rota token anterior por uno nuevo.
- Middleware valida JWT y vuelve a leer el usuario/rol desde DB.
- Login limiter: 5/15 min; auth limiter: 30/15 min.
- El cliente HTTP usa `credentials: include` y refresca al recibir 401.

### Requisitos pendientes
- CSRF/origin protection en mutaciones con cookie.
- Revocación y límite de sesiones por dispositivo.
- Política explícita de expiración, rotación, logout y cambio de credenciales.
- No devolver datos de usuario sensibles en `/auth/me`.
- Normalizar errores sin revelar existencia de cuentas.
- Tests de token caducado, refresh reutilizado, refresh revocado, cuenta suspendida y logout concurrente.

## 10. Autorización: matriz inicial

| Recurso/acción | Visitante | Cliente | Profesional dueño | Tester | SUPERADMIN |
|---|---:|---:|---:|---:|---:|
| Ver perfil publicado | Sí | Sí | Sí | Sí | Sí |
| Ver servicios/catálogo público | Sí | Sí | Sí | Sí | Sí |
| Crear reserva | No | Sí | No | Según rol base | Solo excepción explícita |
| Ver reserva propia | No | Participante | Participante dueño | Según rol base | Sí |
| Gestionar servicios | No | No | Sí, con acceso vigente | No salvo rol base | Sí |
| Gestionar disponibilidad | No | No | Sí, con acceso vigente | No salvo rol base | Sí |
| Gestionar catálogo | No | No | Sí, solo su perfil | No salvo rol base | Sí |
| Ver pagos propios | No | No | Sí | No salvo rol base | Sí |
| Aprobar/rechazar pagos | No | No | No | No | Sí |
| Gestionar planes/beneficios | No | No | No | No | Sí |
| Gestionar feature flags | No | No | No | Lectura según flags | Sí |
| Enviar feedback beta | No | No | Según rol base si TESTER | Sí | Sí |

Esta matriz es un baseline funcional; cada ruta debe mapearse a permisos concretos y pruebas de autorización.

## 11. Controles de seguridad exigidos

- Autenticación centralizada y estado de cuenta activo.
- Autorización por rol y ownership en backend.
- Aislamiento por tenant en todas las consultas.
- SQL parametrizado.
- Validación de schemas y límites de entrada.
- CSRF, CORS estricto, CSP y cabeceras seguras.
- Rate limiting en endpoints sensibles.
- Cookies HttpOnly/Secure y política SameSite acorde al dominio.
- Refresh token hash, rotación y revocación.
- Auditoría de operaciones administrativas y financieras.
- Uploads con MIME, firma mágica, tamaño, ownership, almacenamiento persistente y límites de cuota.
- Protección contra IDOR/BOLA, mass assignment, replay, doble submit y carreras.
- Secretos solo en backend/secret manager.
- Logs con redacción de PII y request ID.
- Backups y prueba de recuperación.

## 12. Pruebas de seguridad requeridas

- Usuario A intenta consultar/editar recurso del negocio B.
- Cliente intenta acceder a reserva de otro cliente.
- Profesional intenta cambiar `perfil_id` o `usuario_id` en payload.
- Profesional intenta invocar rutas admin.
- Tester intenta gestionar feature flags.
- Cliente intenta crear/editar servicios o disponibilidad.
- Pago manipulado con monto distinto al plan.
- Doble aprobación/rechazo concurrente.
- Refresh token revocado/reutilizado.
- Cookie mutante sin CSRF/origin válido.
- Upload con MIME falso, firma incorrecta, tamaño excesivo, extensión engañosa y URL externa no permitida.
- Parámetros UUID inválidos y límites de paginación extremos.
- Acceso directo a Storage/Data API desde anon/authenticated.

## 13. Bloqueos de validación (fotografía histórica previa a la restauración)

La restauración de Supabase fue solicitada, pero el estado seguía `COMING_UP` en la última lectura. Antes de cerrar la verificación del esquema vivo:
1. Esperar `ACTIVE_HEALTHY`.
2. Listar tablas y columnas de public y schemas relevantes.
3. Consultar policies, grants, roles y extensiones.
4. Comparar con migraciones 001–021.
5. Ejecutar solo consultas de lectura durante auditoría.
6. Obtener advisors security/performance/health.


## 14. Validación viva posterior a la restauración (baseline previo al hardening de Etapa 2)

Supabase alcanzó `ACTIVE_HEALTHY` y se verificó mediante consultas de solo lectura.

### Esquema y datos
- 25 tablas públicas detectadas.
- RLS habilitado en las 25 tablas.
- `FORCE ROW LEVEL SECURITY` deshabilitado en las 25.
- Cero políticas en `pg_policies` para `public`.
- Ledger con 22 entradas: 001–021 y 007b.
- `roles`: 4 filas.
- `planes`: 3 filas.
- `usuarios`: 0 filas.
- `perfiles_profesionales`: 0 filas.
- No se realizaron escrituras ni cambios de esquema.

### Roles y grants
- La sesión MCP consultada se ejecutó como `postgres`.
- En `pg_roles`, `postgres` y `service_role` tienen `BYPASSRLS=true`; `anon` y `authenticated` tienen `BYPASSRLS=false).
- Se detectaron grants de DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE y UPDATE para `anon` y `authenticated` en las 25 tablas públicas.
- Sin políticas, RLS bloquea las filas para los roles ordinarios, pero el conjunto de grants es innecesariamente amplio. Debe revocarse acceso de Data API por defecto y otorgar solo los permisos necesarios, siempre con políticas RLS específicas si se habilita acceso directo.
- No se ha podido confirmar el rol exacto usado por el backend Render, porque no se inspeccionaron valores de secretos ni se dispone de un endpoint seguro que informe el rol de conexión. No asumir que Render utiliza el mismo `postgres` de la sesión MCP.

### Advisors
- 2 pares de índices duplicados.
- 1 extensión `btree_gist` instalada en `public`.
- 25 tablas con RLS habilitado sin políticas.
- 19 claves foráneas sin índice de cobertura.
- 34 índices marcados como no utilizados. Debido a que la base no tiene usuarios ni actividad significativa, no eliminarlos sin medición posterior.

### Decisión de seguridad
La fase 2 debe diseñar el modelo final de mínimo privilegio. La fase 12 debe implementarlo y probarlo. No se crearán políticas basadas en `auth.uid()` sin migrar la autenticación propia a Supabase Auth, ni se añadirá `FORCE RLS` de forma aislada. Si se utiliza contexto de usuario por variable de sesión, deberá establecerse dentro de cada transacción y probarse contra reutilización de conexiones del pool.



## 15. Correcciones aplicadas durante la Etapa 2 — 31 de diciembre de 2026

Las secciones 13–14 conservan la fotografía histórica tomada antes de restaurar y endurecer el proyecto. El estado vigente después de la migración 022 es:

- Proyecto Supabase `beautyflow`: `ACTIVE_HEALTHY`.
- 25 tablas públicas y RLS activo en las 25.
- Ninguna política en `public`. Esto es deliberado: BeautyFlow no usa Supabase Auth ni la Data API desde el navegador. Los accesos de aplicación pasan por Express con JWT propio y conexión PostgreSQL privada.
- `anon` y `authenticated` no tienen USAGE en `public`, ni privilegios de tablas/secuencias. Las consultas directas de esos roles quedan bloqueadas antes de evaluar filas. `authenticator` conserva solo USAGE de esquema para la introspección interna de PostgREST y no tiene SELECT sobre `usuarios`.
- `service_role` conserva CRUD de tablas y USAGE/SELECT de secuencias, sin TRUNCATE, REFERENCES ni TRIGGER. Debe seguir siendo un secreto de servidor y no publicarse en el cliente.
- Los privilegios por defecto de tablas/secuencias en `public` quedaron endurecidos para objetos futuros.
- La extensión `btree_gist` ahora reside en `extensions`.
- Se eliminaron `uq_categorias_nombre` y `uq_professional_request_pending`, conservando los índices únicos equivalentes que siguen respaldando las restricciones/semántica.
- Se añadieron índices para las 19 claves foráneas antes reportadas como no indexadas.
- El advisor de rendimiento dejó de reportar índices duplicados y claves foráneas sin índice; ahora informa 53 índices no utilizados. No se eliminan porque el proyecto sigue sin usuarios ni carga representativa.

### Verificación SQL posterior a la migración

| Comprobación | Resultado |
|---|---|
| RLS habilitado | 25/25 |
| FORCE RLS | 0/25 |
| Políticas públicas | 0 |
| `anon` USAGE en `public` | false |
| `authenticated` USAGE en `public` | false |
| `authenticator` USAGE en `public` | true |
| `authenticator` SELECT en `usuarios` | false |
| `anon` SELECT en `usuarios` | false |
| `authenticated` SELECT en `reservas` | false |
| `service_role` SELECT en `usuarios` | true |
| `service_role` TRUNCATE en `usuarios` | false |
| Índices de cobertura añadidos | 19/19 |
| Índices duplicados retirados | 2/2 |
| Esquema de `btree_gist` | `extensions` |
| Ledger de migración 022 | registrado |

### Límite de seguridad que permanece

RLS sin políticas es una denegación por defecto para roles ordinarios, no aislamiento multi-tenant para una conexión privilegiada. La consulta a `pg_stat_activity` no mostró una sesión identificable de Render durante la comprobación, por lo que no se afirma cuál es el rol efectivo de `DATABASE_URL`. No se inspeccionaron valores secretos.

La fase 12 debe cerrar este punto: verificar el rol de conexión real, decidir si se crea un rol de aplicación `NOBYPASSRLS`, establecer el contexto de usuario/tenant dentro de cada transacción y probar que el pool no reutiliza contexto entre usuarios. No se crean políticas con `auth.uid()` mientras la autenticación siga siendo propia.

La migración reproducible está en `migrations/022-data-api-grants-and-index-hardening.sql`. Se ejecutó contra Supabase y se verificó con consultas posteriores. La compatibilidad de la migración desde cero y su idempotencia quedó validada por CI en PR #3, SHA `a6977cbde6eec7f6854687e97d1c7fefca852e48`: migraciones desde cero, segunda ejecución idempotente y verificación del ledger terminaron correctamente. PR #3 quedó integrada en `main` como `bd8369081107113ad5b97255cf64e48fd17fc8f1`; frontend y backend Render están `live` sobre ese commit.

