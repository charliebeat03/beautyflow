# BeautyFlow — Inventario de pantallas, módulos y dependencias

**Corte:** 31-12-2026  
**Fuente:** árbol de Git de `redesign/ui-reconstruction` en `eb076b6`.

Este inventario registra lo que existe en el repositorio. La presencia de un archivo no garantiza que la función esté completa, conectada al backend o validada en ejecución.

## 1. Frontend: páginas

| Área | Página | Archivo | Observación |
|---|---|---|---|
| Pública | Inicio / Landing | `pages/Home.tsx` | Renderiza experiencia pública y dashboard según rol |
| Pública | Directorio | `pages/Directory/Search.tsx` | Búsqueda de profesionales |
| Pública | Perfil profesional | `pages/Profile/ProfileView.tsx` | Compartido por vista pública/propia |
| Pública | Detalle de servicio | `pages/Service/ServiceDetail.tsx` | Detalle y CTA |
| Auth | Login | `pages/Auth/Login.tsx` | Autenticación |
| Auth | Registro | `pages/Auth/Register.tsx` | Registro de cliente |
| Cliente | Favoritos | `pages/Favorites/FavoritesList.tsx` | Lista de perfiles guardados |
| Cliente | Reservas | `pages/Reservations/ReservationsList.tsx` | Próximas, historial y canceladas |
| Compartida | Valoraciones | `pages/Ratings/RatingsView.tsx` | Consulta/gestión de valoraciones |
| Compartida | Notificaciones | `pages/Notifications/NotificationCenter.tsx` | Centro de notificaciones |
| Profesional | Editar perfil | `pages/Profile/ProfileEdit.tsx` | Gestión del perfil |
| Profesional | Servicios | `pages/Service/ServicesManager.tsx` | Gestión de servicios |
| Profesional | Catálogo | `pages/Catalog/CatalogManager.tsx` | Gestión de publicaciones |
| Profesional | Calendario | `pages/Calendar/CalendarView.tsx` | Agenda y disponibilidad |
| Profesional | Suscripción | `pages/Subscription/PlanSelector.tsx` | Planes, pagos e historial |
| Tester | Beta features | `pages/Testers/BetaFeatures.tsx` | Funciones beta |
| Admin | Dashboard | `pages/Admin/Dashboard.tsx` | Métricas globales |
| Admin | Operaciones | `pages/Admin/AdminOperations.tsx` | Usuarios, profesionales, planes, pagos y operaciones |
| Admin | Auditoría | `pages/Admin/AuditLogs.tsx` | Consulta de registros |

## 2. Frontend: layouts y navegación

- `AuthLayout`
- `PublicLayout`
- `ClientLayout`
- `ProfessionalLayout`
- `AdminLayout`
- `WorkspaceFrame` compartido
- `MobileRouteNav` con enlaces adaptados por rol.
- La experiencia de TESTER utiliza actualmente ClientLayout y una navegación propia en móvil.
- El router está implementado manualmente en `App.tsx` mediante hash parsing.
- La carga del rol ocurre de forma asíncrona tras consultar `/auth/me`.

## 3. Componentes compartidos

- Avatar.
- Card.
- Form.
- Header.
- Icon.
- Nav.
- PWAInstallPrompt.
- PushNotificationManager.
- ThemeToggle.
- Toast / ToastProvider.
- PageHeader.
- StatePanel.
- Surface.
- ThemeProvider / ThemeContext.
- Hook useTheme.

## 4. Módulos frontend

- `api.ts`: cliente HTTP y funciones de dominio.
- `lib/planPricing.ts`: cálculo de precios mostrado en UI (el servidor debe seguir siendo autoridad).
- `lib/socket.ts`: Socket.IO Client.
- `modules/catalog`: CatalogItem.
- `modules/reservations`: ReservationFlow.
- `theme/`: tokens, context y README.
- `accessibility.css`: estilos de accesibilidad.
- `styles.css`: hoja global de estilos.

## 5. Backend: routers

| Router | Montaje | Funciones |
|---|---|---|
| auth | `/api/v1` | registro, login, refresh, logout, me, avatar, account |
| profile | `/api/v1` | crear/leer/editar perfil, búsqueda |
| services | `/api/v1/services` | CRUD parcial de servicios |
| availability | `/api/v1/availability` | CRUD de disponibilidad |
| catalog | `/api/v1/catalog` | crear, listar y añadir imagen |
| reservations | `/api/v1/reservations` | crear, consultar, listar y cancelar |
| favorites | `/api/v1/favorites` | agregar, eliminar, listar y consultar |
| ratings | `/api/v1/ratings` | crear, consultar, editar y estadísticas |
| notifications | `/api/v1/notifications` | listar, marcar, contar y eliminar |
| directory | `/api/v1/directory` | provincias, municipios, categorías y búsqueda |
| subscriptions | `/api/v1/subscriptions` | planes, suscripción, renovación e historial |
| payments | `/api/v1/payments` | pagos propios y administración de pagos |
| audit | `/api/v1/audit` | logs, filtros por usuario y acción |
| testers | `/api/v1/testers` | lectura y activación de flags |
| push | `/api/v1/push` | suscripciones Push, test y VAPID key |
| professional requests | `/api/v1/professional-requests` | solicitud, revisión y aprobación |
| admin | `/api/v1/admin` | dashboard, usuarios, planes, beneficios y flags |
| features | `/api/v1/features` | feature routes |
| media | `/api/v1/media` | upload de imagen |

## 6. Backend: capas

- `routes/`: definición HTTP.
- `controllers/`: handlers y respuestas.
- `schemas/`: Zod schemas.
- `services/`: reglas de negocio y consultas.
- `middleware/`: auth, acceso profesional y rate limiting.
- `lib/`: cookies, JWT, password, slug, token hash.
- `db/`: pool y runner de migraciones.
- `types/`: tipos Express extendidos.

## 7. Servicios backend por dominio

- adminService
- auditService
- authService
- availabilityService
- catalogService
- directoryService
- favoritesService
- notificationsService
- paymentService
- planPricing
- professionalRequestService
- profileService
- pushService
- ratingsService
- reservationService
- servicesService
- subscriptionService
- testersService

## 8. Scripts y pruebas

Scripts principales:
- `pnpm test`
- `pnpm check`
- `pnpm build:backend`
- `pnpm typecheck:frontend`
- `pnpm build:frontend`
- `pnpm test:billing:integration`
- `pnpm migrate`

Pruebas observadas:
- auth password utils.
- slug utility.
- migration directory.
- static security invariants.
- availability concurrency invariants.
- media upload validation.
- reservation notification invariants.
- billing lifecycle PostgreSQL (opt-in con `RUN_POSTGRES_INTEGRATION=true)).
- schemas y precios.
- profile/services.

## 9. Migraciones

Migraciones numeradas `001` a `021`, con `007b` como migración adicional de categorías/slug. La lista y el estado de aplicación deben comprobarse contra la base viva; no inferir el estado del esquema únicamente desde el árbol Git.

## 10. Gaps del inventario a cerrar

- Páginas existentes deben mapearse a acciones API y estados backend.
- Las funciones de catálogo update/delete del cliente no tienen rutas correspondientes en el router auditado.
- El cliente API expone creación de notificaciones, pero el router no publica POST para esa operación.
- La lista de páginas no demuestra que existan todas las pantallas del producto objetivo; faltan configuraciones/gestión de clientes y vistas de agenda más completas como módulos claramente separados.
- Cada pantalla necesita inventario de loading, empty, error, success, offline y permission denied.
- Los guards de UX deben definirse sin sustituir la autorización backend.
