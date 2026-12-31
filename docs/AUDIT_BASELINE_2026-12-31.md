# BeautyFlow — Auditoría integral y baseline técnico

**Fecha de corte:** 31 de diciembre de 2026  
**Código auditado:** rama `redesign/ui-reconstruction`, commit `eb076b644677cfdba5341e7ca3d20354faf0cd19`  
**Baseline de producción observado:** rama `main`, commit `5bef309`  
**PR histórica:** #1, `redesign/ui-reconstruction → main`, abierta y en borrador durante la auditoría  
**Estado:** auditoría documental completada; no se modificó código ni esquema.

## 1. Resumen ejecutivo

BeautyFlow dispone de una base funcional considerable: React + TypeScript + Vite en frontend; Express + TypeScript en backend; PostgreSQL mediante `pg`; 21 migraciones; módulos de autenticación, perfiles, servicios, disponibilidad, reservas, catálogo, favoritos, valoraciones, notificaciones, directorio, suscripciones, pagos, administración, testers, auditoría, Push y Socket.IO.

La rama de reconstrucción incorpora un rediseño amplio y una mejora de layouts móviles. No obstante, no está integrada en `main` y no debe confundirse con la versión actualmente desplegada.

El producto no se certifica como listo para beta ni producción. Hay dependencias externas sin verificar, discrepancias de API/documentación, gaps de interfaz/backend, almacenamiento local de archivos y cobertura insuficiente de pruebas end-to-end y seguridad multi-tenant.

## 2. Repositorio y CI

- Repositorio: `charliebeat03/beautyflow`.
- Visibilidad observada: pública. La decisión documentada `DECISIÓN 015` indica que debe ser privada. La acción de cambiar visibilidad no está disponible en el conector utilizado; queda pendiente de cambio manual por el propietario.
- Rama principal observada: `main`, commit `5bef309`.
- Rama de reconstrucción: `redesign/ui-reconstruction`, commit `eb076b6`.
- La comparación consultada mostraba 302 commits por delante de main y 73 archivos modificados en la PR #1.
- PR #1 estaba abierta y marcada como borrador.
- Workflows presentes: `.github/workflows/ci.yml`, `beautyflow-frontend-ci.yml`, `lockfile.yml`, `import-beautyflow-zip.yml`.
- Se consultaron ejecuciones históricas de CI de la rama de reconstrucción, completadas con éxito el 5 de diciembre de 2026. Esto no es una ejecución nueva de la auditoría ni demuestra que la producción actual esté sana.

**Riesgo de integración:** no fusionar la PR histórica de forma automática. Su alcance es amplio y contiene cambios de interfaz que no pertenecen a la fase de planificación. La integración futura debe revisar el diff completo, las dependencias de main y los despliegues automáticos.

## 3. Infraestructura observada

### Render
- Frontend `beautyflow-web-qhnq`: último despliegue consultado con estado `live`.
- Backend `beautyflow-api-qhnq`: último despliegue consultado con estado `live`.
- Ambos servicios estaban configurados para desplegar desde `main`.
- El último despliegue visible se asociaba al commit `5bef309`, no al commit de la rama de reconstrucción.
- No se inspeccionaron ni documentaron valores de secretos.

### Supabase
- Proyecto: `beautyflow`.
- Ref: `kloaxhqtiykoilaievfo`.
- Región: `us-east-2`.
- Motor reportado: PostgreSQL 17.12.0.002.
- Estado inicial al auditar: `INACTIVE`.
- El propietario confirmó que la inactividad se debía a falta de uso y autorizó reactivarlo.
- Se solicitó la restauración mediante la acción oficial de Supabase. La respuesta fue `success: true`; las consultas posteriores seguían reportando `COMING_UP` en el momento de redactar esta auditoría.
- **No declarar la restauración completada hasta que get_project devuelva ACTIVE_HEALTHY.**
- No se ejecutaron migraciones, escrituras ni cambios de esquema durante la auditoría.

### Efecto operativo
Mientras Supabase no esté `ACTIVE_HEALTHY`, no se puede afirmar que la API funcione end-to-end ni ejecutar de forma fiable consultas de catálogo, advisors o pruebas PostgreSQL.

## 4. Inventario de frontend

### Stack real
- React 18.
- TypeScript.
- Vite.
- CSS personalizado.
- Socket.IO Client.
- No aparecen React Query, Zustand, React Router, Tailwind, shadcn/ui ni Lucide como dependencias instaladas del frontend.

No se instalarán librerías solo por coincidir con documentos históricos. Se evaluará el coste y beneficio antes de incorporar una dependencia.

### Estructura detectada
- `App.tsx` contiene el enrutamiento por hash y la selección de página.
- `AppLayouts.tsx` implementa layouts Auth, Public, Client, Professional y Admin sobre una estructura compartida.
- Páginas para Home, Auth, Profile, Service, Catalog, Calendar, Reservations, Testers, Admin, Favorites, Ratings, Notifications, Directory y Subscription.
- Componentes comunes: Avatar, Card, Form, Header, Icon, Nav, PWAInstallPrompt, PushNotificationManager, ThemeToggle, Toast, PageHeader, StatePanel y Surface.
- Tema basado en ThemeContext, tokens y CSS.
- `accessibility.css` existe.
- Hero local: `frontend/src/assets/hero/hero-home.webp`.
- Marca SVG: wordmark, mark y maskable mark.

### Hallazgos de arquitectura UI
1. El router es un parser manual de hash, no un router dedicado.
2. La resolución inicial de rol se hace de forma asíncrona con `getMe()`; se debe probar el estado transitorio y los deep links.
3. La selección de layout se basa en rol, pero no hay un sistema centralizado de route guards que garantice redirecciones de UX.
4. Las protecciones reales deben permanecer en backend; ocultar navegación no es autorización.
5. TESTER comparte ClientLayout, sin layout dedicado en la estructura actual.
6. El layout de escritorio y la composición móvil usan ramas de UI diferentes; la reconstrucción corrigió una causa conocida de contenido oculto por CSS, pero se requiere regresión visual completa.
7. `styles.css` concentra estilos globales importantes y requiere modularización gradual.
8. La experiencia visual tiene base editorial cálida y componentes propios, pero no un sistema completo de Liquid Glass ni Motion Design avanzado.

### Funcionalidad UI/UX que requiere verificación
- Estados de sesión cargando, expirada y sin conexión.
- Navegación directa a rutas profundas y recarga.
- Cambios de rol después de iniciar sesión/cerrar sesión.
- Estados vacíos y errores por módulo.
- Responsive 360, 375, 390, 430, tablet, 1280 y 1440 px.
- Formularios, validación, foco, teclado, lector de pantalla y reduced motion.
- Carga de imágenes, fallback y lazy loading.

## 5. Inventario de backend

### Stack real
- Node.js (rango declarado >=20 <23).
- Express 4.
- TypeScript.
- PostgreSQL mediante `pg`.
- `bcryptjs`, `jsonwebtoken`, `express-rate-limit`, `zod`, `multer`, `web-push`, `socket.io`.
- No se detecta Prisma ORM; la persistencia usa SQL directo parametrizado.

### Módulos
- Auth, profile, services, availability, catalog, reservations, favorites, ratings, notifications, directory, subscriptions, payments, audit, testers, push, professional requests, admin, features y media.
- Estructura por rutas, controladores, servicios, schemas, middleware, lib y db.

### Aspectos positivos
- Consultas parametrizadas en servicios revisados.
- Validación Zod en varios flujos.
- bcryptjs para hash de contraseña.
- Refresh tokens almacenados como hash mediante `hashRefreshToken`; la migración 009 elimina la columna antigua `token`.
- Access token 15 minutos y refresh token 30 días.
- Cookies HttpOnly.
- Rate limit de login: 5 intentos por 15 minutos.
- Rate limit general de auth: 30 solicitudes por 15 minutos.
- CORS por allowlist de `CLIENT_ORIGIN` y credenciales.
- Cabeceras básicas `X-Content-Type-Options`, `X-Frame-Options` y `Referrer-Policy`.
- Middleware que comprueba cuenta activa y existencia del usuario en base de datos.
- Guardas administrativas presentes dentro de controladores revisados.
- Bloqueo de disponibilidad con `FOR UPDATE`, transacciones y restricciones únicas/parciales para evitar reservas duplicadas.
- Pagos con transacciones y bloqueo de filas para evitar carreras de aprobación/rechazo.
- El fallo de canales de notificación se captura para no deshacer una reserva confirmada.

### Riesgos y puntos pendientes
1. No se encontró protección CSRF explícita. La cookie usa `SameSite=Lax`; debe analizarse el modelo de dominio/origen y añadir protección de origen/token CSRF para mutaciones basadas en cookies.
2. No se encontró Helmet ni una CSP explícita; las cabeceras actuales son básicas.
3. Los rate limits observados se aplican principalmente a login y auth. Deben cubrirse uploads, registro, refresh, pagos, operaciones administrativas y otros endpoints sensibles con políticas por usuario/IP y almacenamiento apropiado.
4. La política de cookies tiene `secure` solo en producción y `sameSite=lax`; debe definirse con el dominio final, CORS y flujo de sesión.
5. Los tokens pueden aceptarse también por Authorization Bearer, y el refresh token puede llegar por body/header además de cookie; documentar el modelo de amenaza y reducir superficies innecesarias.
6. El error handler devuelve 500 genérico, pero registra el objeto de error en consola. Debe revisarse la posible exposición de PII/SQL en logs y agregar request IDs.
7. No hay evidencia de un límite de sesión por dispositivo ni revocación global por cambio de contraseña. La tabla refresh_tokens permite revocar tokens individuales y soft delete borra los del usuario.
8. Socket.IO autentica conexión, pero deben probarse expiración, revocación, permisos de rooms y reconexión.
9. `trust proxy = 1` es una decisión acoplada a Render; debe documentarse por entorno.
10. No se ha probado cada endpoint con roles incorrectos y IDs manipulados.

## 6. Archivos y almacenamiento

- El endpoint `POST /api/v1/media/image` utiliza Multer y guarda archivos en `backend/uploads`.
- Limita tamaño a 3 MB y acepta JPEG, PNG y WebP.
- Comprueba firma mágica del archivo antes de responder.
- La ruta estática `/uploads` sirve desde el filesystem del backend.
- No se ve integración efectiva de Supabase Storage en el controlador inspeccionado.
- No se ve asociación de ownership/tenant al objeto subido en el handler.
- En un filesystem efímero, los archivos pueden desaparecer al reiniciar o reemplazar el servicio.
- El plan debe migrar a almacenamiento persistente con buckets privados/públicos según tipo, políticas, rutas por tenant, límites y limpieza de huérfanos.

## 7. PostgreSQL y migraciones

- Se detectaron 21 migraciones numeradas `001` a `021`, con `007b` adicional.
- Tablas principales: roles, usuarios, refresh_tokens, categorías, perfiles, servicios, disponibilidad, catálogo, reservas, favoritos, valoraciones, notificaciones, provincias, municipios, planes, suscripciones, pagos, audit_logs, push_subscriptions, solicitudes_profesional, beneficios_especiales, feature_flags, tester_feedback y schema_migrations.
- Migración 012 añade constraints compuestas para vincular reserva, servicio, disponibilidad, perfil y profesional.
- Migración 012 añade exclusión GiST para impedir solapamientos de disponibilidad (exceptuando bloqueados).
- Migración 010 define índice único parcial para reservas activas por slot.
- Migración 014 define índices/únicos para estados pendientes.
- Migración 020 activa RLS en tablas del esquema public.
- Migración 021 inicializa el ledger de migraciones de la aplicación.

### Riesgos de esquema/operación
1. RLS está habilitado en tablas públicas, pero la migración 020 no crea políticas. El backend usa conexión directa PostgreSQL y no usa Supabase Auth para emitir `auth.uid()`. Debe verificarse el rol real de `DATABASE_URL`, grants de anon/authenticated y comportamiento de Data API.
2. Si la aplicación conecta como `postgres` o un rol BYPASSRLS, RLS no constituye una barrera efectiva frente a errores del backend. La autorización de aplicación sigue siendo crítica.
3. No hay evidencia suficiente de FORCE ROW LEVEL SECURITY ni de un rol dedicado de aplicación sin BYPASSRLS.
4. El runner ejecuta migraciones al arrancar backend y no muestra bloqueo advisory entre instancias. Debe definirse una estrategia controlada de migración y despliegue.
5. Hay campos documentados que no coinciden con el esquema real, como `perfil_id` en suscripciones/pagos o `tema_preferido` en usuarios.
6. El concepto de tenant actual se apoya principalmente en `perfiles_profesionales.id`; un usuario tiene un único perfil mediante índice único sobre `usuario_id`. Para MVP es viable como tenant root, pero no equivale todavía a una organización con múltiples miembros.
7. Deben revisarse índices compuestos y restricciones de integridad en todos los recursos, no solo reservas.
8. La verificación de datos vivos quedó bloqueada por la restauración Supabase aún en curso al corte de esta auditoría.

## 8. Auditoría API: rutas reales y discrepancias

Base real: `/api/v1`.

### Rutas registradas en Express

| Módulo | Métodos y rutas reales principales |
|---|---|
| Auth | POST /auth/register, POST /auth/login, POST /auth/refresh, POST /auth/logout, GET /auth/me, PUT /auth/me/avatar, DELETE /auth/account |
| Profile | POST /professional-profile, GET /professional-profile/me, GET /professional-profile/slug/:slug, GET /professional-profile/search, GET /professional-profile/:id, PUT /professional-profile/:id |
| Services | POST /services, GET /services/perfil/:perfilId, GET /services/:id, PUT /services/:id, DELETE /services/:id |
| Availability | POST /availability, GET /availability/perfil/:perfilId, PUT /availability/:id, DELETE /availability/:id |
| Catalog | POST /catalog, POST /catalog/:catalogoId/images, GET /catalog/perfil/:perfilId |
| Reservations | POST /reservations, GET /reservations, GET /reservations/:id, POST /reservations/:id/cancel |
| Favorites | POST /favorites, DELETE /favorites/:perfil_id, GET /favorites, GET /favorites/check/:perfil_id, GET /favorites/count/:perfil_id |
| Ratings | POST /ratings, GET /ratings/profile/:perfil_id/stats, GET /ratings/professional/:profesional_id/stats, GET /ratings/professional/:profesional_id, GET /ratings/:id, PATCH /ratings/:id |
| Notifications | GET /notifications, GET /notifications/unread/list, GET /notifications/unread/count, PATCH /notifications/read/all, GET /notifications/:id, PATCH /notifications/:id/read, DELETE /notifications/:id |
| Directory | GET /directory/provincias, GET /directory/municipios/:provincia_id, GET /directory/categorias, GET /directory/search |
| Subscriptions | GET /subscriptions/plans, GET /subscriptions/plans/:id, GET /subscriptions/history, POST /subscriptions/subscribe, GET /subscriptions/my, POST /subscriptions/renew, PUT /subscriptions/cancel/:id |
| Payments | POST /payments, GET /payments, GET /payments/admin/pending, GET /payments/admin/all, POST /payments/admin/:id/approve, POST /payments/admin/:id/reject, GET /payments/:id |
| Admin | GET /admin/dashboard, GET /admin/users, GET /admin/professionals, GET /admin/subscriptions, GET /admin/plans, POST /admin/plans, PATCH /admin/plans/:id, GET /admin/statistics, PUT /admin/users/:id/suspend, PUT /admin/users/:id/activate, POST /admin/benefits, POST /admin/feature-flags, DELETE /admin/feature-flags/:id, POST /admin/tester/feedback |
| Testers | GET /testers, POST /testers/:key |
| Audit | Montada bajo /audit; revisar controller para subrutas exactas en contrato definitivo |
| Push | POST /push/subscribe, POST /push/unsubscribe, POST /push/test, GET /push/subscriptions, GET /push/vapid-key |
| Professional requests | Montada bajo /professional-requests; revisar controller para contrato definitivo |
| Media | POST /media/image |

### Discrepancias confirmadas
- `docs/api_spec.md` documenta rutas antiguas como `/appointments`, `/users/profile`, `/reviews`, `/calendar` y rutas de pagos/suscripciones distintas de las rutas reales.
- El frontend exporta llamadas para editar/eliminar catálogo (`PUT /catalog/:id`, `DELETE /catalog/:id`, `DELETE /catalog/images/:id`) que no aparecen registradas en `catalog.ts`.
- El frontend exporta `createNotification()` que llama a `POST /notifications`, pero el router comenta expresamente que la creación se realiza por flujos internos y no registra esa ruta.
- La especificación API no representa correctamente los contratos actuales de login/refresh, reservas, planes, pagos y administración.
- La documentación de base de datos incluye tablas/campos históricos como `clientes_favoritos`, `catalogos`, `auditoria`, `perfil_id` en suscripciones y tema preferido, mientras las migraciones reales usan `favoritos`, `catalogo`, `audit_logs`, `suscripciones.usuario_id` y no muestran ese campo de tema.

**Acción planificada:** reconstruir el contrato desde rutas, schemas, controladores y pruebas en la fase 2, y cerrar los endpoints frontend huérfanos durante la implementación de las fases correspondientes.

## 9. Reservas y pagos: fortalezas y riesgos

### Reservas
- Creación en transacción.
- Bloqueo de fila de disponibilidad con `FOR UPDATE`.
- Validación de slot, publicación del perfil y pertenencia de servicio.
- Actualización del estado del slot dentro de la transacción.
- Cancelación con bloqueo y guardia de idempotencia.
- Índice único parcial para slots no cancelados.
- Constraints compuestas perfil/servicio/disponibilidad/profesional.
- Debe ampliarse la matriz de pruebas para reservas/cancelaciones simultáneas, edición de disponibilidad concurrente, solapamientos, huso horario Cuba y cambios de estado.

### Pagos
- Transacciones y locks en aprobación/rechazo.
- Importe recalculado en backend contra el plan.
- Control de pago pendiente duplicado.
- Activación de suscripción ligada a aprobación.
- Pruebas de integración PostgreSQL están condicionadas por `RUN_POSTGRES_INTEGRATION=true`; deben ejecutarse en entorno de prueba con DB disponible.
- Debe verificarse autorización de todas las rutas de administración y consistencia de estados ante reintentos.

## 10. Pruebas encontradas

- Scripts root: `pnpm test`, `pnpm check`, `pnpm build:backend`, `pnpm typecheck:frontend`, `pnpm build:frontend`, `pnpm test:billing:integration`.
- Vitest está presente.
- Hay tests para password hashing, slug, static security invariants, migración, concurrencia de disponibilidad, medios, notificaciones de reserva y lifecycle de billing.
- El test de billing PostgreSQL se omite salvo `RUN_POSTGRES_INTEGRATION=true`.
- Algunas pruebas son tests estáticos sobre contenido fuente, no pruebas de comportamiento HTTP.
- No se encontró evidencia de una suite E2E completa con navegador para todos los roles.
- No se encontró evidencia de matriz de pruebas visuales en dispositivos físicos.
- CI histórico fue exitoso para un commit de la rama de reconstrucción, pero no se ejecutó de nuevo en esta auditoría.

## 11. Riesgos priorizados

| Prioridad | Riesgo | Evidencia/razón | Fase de resolución |
|---|---|---|---|
| Crítica | Repositorio público | Visibilidad pública; contradice decisión privada | Acción manual del propietario, antes de uso real |
| Crítica | Base Supabase aún restaurándose al corte | Estado COMING_UP tras restore solicitado | Fase 0 verificación de DB |
| Alta | Reconstrucción no integrada | PR #1 draft, 302 commits delante | Fases 4–7, integración controlada |
| Alta | API spec desactualizada | Contratos documentados no coinciden con rutas reales | Fase 2 |
| Alta | Endpoints frontend de catálogo/notifications sin ruta | API client llama rutas no registradas | Fases 5/7 |
| Alta | Almacenamiento local de uploads | Filesystem local del servicio | Fase 11 |
| Alta | Aislamiento multi-negocio no demostrado | RLS sin políticas; backend directo; no suite IDOR completa | Fases 2 y 12 |
| Alta | Migraciones en startup | Runner ejecuta SQL al arrancar | Fases 2/12 |
| Media | CSRF/CSP/rate limits incompletos o no demostrados | Inspección de middleware | Fase 12 |
| Media | Router manual y guards UX incompletos | App.tsx | Fase 4 |
| Media | Sistema visual aún parcial | No tokens/efectos/motion completos | Fase 3/4 |
| Media | Cobertura E2E y a11y limitada | Suite existente mayormente unit/static | Fases 14/15 |
| Media | Documentación contradictoria | Docs históricos y estado 65% | Fase 16 |

## 12. Limitaciones de esta auditoría

- La base estaba pausada al inicio y seguía en estado `COMING_UP` tras solicitar restauración. No se pudieron consultar tablas, políticas, datos, advisors ni ejecutar SQL de solo lectura.
- No se ejecutó el repositorio en un entorno local controlado ni se realizaron pruebas HTTP end-to-end durante esta auditoría.
- No se inspeccionaron secretos ni valores de variables de entorno.
- La visibilidad del repositorio no se cambió porque el conector GitHub disponible no expone una operación para modificar la configuración de privacidad.
- No se modificó código, datos, migraciones, despliegues ni configuración.

## 13. Resultado

La auditoría documental y de código está completa como baseline de planificación. Los elementos bloqueados por la restauración de Supabase deben verificarse cuando el proyecto alcance `ACTIVE_HEALTHY`. La ausencia de esa verificación no se convierte en una afirmación de éxito.

La etapa de implementación no comienza en este documento.


## 14. Verificación viva de Supabase tras la restauración

**Actualización posterior al corte inicial:** el proyecto `beautyflow` alcanzó `ACTIVE_HEALTHY` después de solicitar restore. Se verificó con `get_project` y se ejecutaron únicamente consultas de lectura.

### Resultado
- Proyecto restaurado y estado `ACTIVE_HEALTHY`.
- PostgreSQL 17.12.
- 25 tablas en esquema `public` detectadas por `list_tables(verbose=true)`.
- Las 25 tablas tienen RLS habilitado.
- Ninguna tabla tiene `FORCE ROW LEVEL SECURITY`.
- `pg_policies` devuelve 0 políticas en `public`.
- `schema_migrations` contiene 22 entradas: migraciones 001–021 más 007b.
- Conteos comprobados: `roles=4`, `planes=3`, `usuarios=0`, `perfiles_profesionales=0`, `schema_migrations=22`. No hay cuentas ni perfiles de usuario existentes en estas tablas.
- La consulta de roles de Postgres reportó `postgres` y `service_role` con BYPASSRLS; `anon` y `authenticated` no tienen BYPASSRLS. La sesión MCP utilizada reportó `current_user=postgres`. Esto no demuestra cuál rol usa el servicio Render; el rol efectivo de `DATABASE_URL` de Render sigue sin verificarse.
- `information_schema.role_table_grants` reportó privilegios DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE y UPDATE para `anon` y `authenticated` sobre las 25 tablas públicas. Al no existir políticas RLS, las consultas de filas bajo esos roles quedan bloqueadas por RLS, pero los grants son excesivos y deben reducirse explícitamente.
- No se realizaron escrituras, migraciones, cambios de permisos ni cambios de esquema.

### Advisors/Issues de Supabase
La consulta de issues devolvió cinco grupos:

| Hallazgo | Cantidad | Severidad |
|---|---:|---|
| Índices duplicados | 2 pares | Warning |
| Extensión `btree_gist` en esquema public | 1 | Warning |
| RLS habilitado sin políticas | 25 tablas | Info |
| Claves foráneas sin índice de cobertura | 19 | Info |
| Índices no utilizados | 34 | Info |

Los índices no utilizados no deben eliminarse automáticamente: la base tiene muy poca actividad/ningún usuario y las estadísticas pueden no representar uso real. Los índices duplicados sí deben analizarse y consolidarse en una migración futura, comprobando que no sean necesarios por nombre/constraint.

### Consecuencia de seguridad
El modelo actual combina RLS habilitado sin políticas, grants amplios para `anon`/`authenticated` y una conexión directa del backend mediante `pg`. Debe verificarse el rol efectivo de Render y decidir un modelo de mínimo privilegio. No se debe activar una política genérica ni añadir `FORCE RLS` sin probar primero las transacciones y el pool de conexiones. La solución se diseña en Fase 2 y se implementa/valida en Fase 12.

### Consecuencia operativa
Supabase ya no está bloqueando la auditoría de esquema. La base contiene los seeds esperados y no contiene usuarios/perfiles, por lo que no hay datos de clientes que deban preservarse durante el trabajo posterior según los conteos consultados.
