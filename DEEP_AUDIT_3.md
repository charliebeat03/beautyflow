# BeautyFlow - Auditoría profunda 3

Fecha: 2026-09-11

## Cambios realizados

### Frontend
- Reemplazo de la UI genérica por una composición alineada con la referencia visual proporcionada.
- Sidebar profesional, dashboard, calendario, mini calendario y perfil lateral.
- Vista móvil con buscador, categorías, profesionales, trabajos destacados y navegación inferior.
- Sistema de iconos SVG local, sin dependencia gráfica adicional.
- Toasts transitorios para éxito/error/información.
- Flujo real de reserva desde perfil: servicio → fecha → horario → notas → confirmación.
- Actualización realtime de horarios mediante Socket.IO.
- Eliminación de formularios de reserva basados en IDs escritos manualmente.
- Selector de provincia/municipio/categoría en edición de perfil.
- Eliminación de `alert()` de los flujos revisados.
- Corrección del cambio de tema cuando cambia `prefers-color-scheme`.
- Demo visual controlada por `VITE_DEMO_MODE` para evitar datos ficticios en producción.
- API con reintento único mediante refresh token ante 401.
- Mejoras PWA: icono Apple, manifest con `id`, cache versionada.

### Backend
- Protección de rutas con orden correcto, incluyendo `/professional-profile/me`, `/search`, etc.
- Validación Zod para reservas, pagos, valoraciones, perfiles, servicios y solicitudes profesionales.
- Reservas protegidas con bloqueo transaccional y restricciones de integridad.
- Reserva verifica perfil publicado, horario futuro, pertenencia del servicio y duración compatible.
- Cancelación libera el horario y genera notificaciones.
- Fan-out limitado de aviso de horario liberado a clientes con reservas futuras del mismo profesional.
- Notificaciones de reserva confirmada/nueva reserva.
- Socket.IO restringe sala profesional a la cuenta propietaria y salas públicas a perfiles publicados.
- Acceso profesional acepta suscripción activa o beneficio especial vigente.
- Expiración automática de suscripciones cada hora y al iniciar el backend.
- Pagos manuales en CUP y aprobación transaccional.
- Al aprobar un nuevo plan se cierra la suscripción activa anterior de forma consistente.
- Infraestructura documentada para beneficios especiales, feature flags y feedback de testers.
- Panel SUPERADMIN con estadísticas reales, usuarios, profesionales, suscripciones y suspensión/reactivación.
- Refresh tokens almacenados como HMAC SHA-256.
- Refresh token expirado o perteneciente a usuario inactivo no es válido.
- Rate limiting de login, registro y refresh.
- Eliminación de endpoint público para crear notificaciones arbitrarias.
- Consultas públicas reducidas para evitar exponer IDs internos y dirección de referencia.

### Base de datos
- Corrección de la ausencia de unicidad de `categorias_profesionales.nombre`.
- Estado de publicación de perfiles normalizado.
- No solapamiento de disponibilidad mediante exclusión GiST.
- Relación explícita `reservas.perfil_id`.
- FKs compuestas para asegurar coherencia perfil/servicio/horario/profesional.
- Estados de reservas, pagos y suscripciones restringidos.
- Índices de concurrencia e historial.
- Beneficios especiales.
- Feature flags persistentes en PostgreSQL.
- Feedback de testers.
- Periodo y moneda de planes.
- Metadatos de ciclo de suscripciones.
- Semillas de provincias cubanas.

## Verificaciones ejecutadas
- Inspección completa de archivos fuente disponibles.
- Verificación de imports locales.
- Detección de rutas potencialmente sombreadas.
- Búsqueda de SQL dinámico inseguro.
- Parseo TypeScript sin errores sintácticos en backend y frontend.
- Verificación de ausencia de `node_modules`, `.git`, `dist`, `coverage` y `.env` en el paquete final.
- Revisión estática de migraciones y dependencias.

## Verificaciones que requieren entorno real
- `pnpm install` con acceso al registry.
- `pnpm run check` con dependencias instaladas.
- PostgreSQL real y ejecución de las 16 migraciones.
- Prueba E2E en navegador.
- Prueba realtime con dos dispositivos.
- Push notifications reales.
- Comparación visual screenshot vs referencia.

## Decisión sobre Python
BeautyFlow no necesita Python/FastAPI actualmente. Además, `bcrypt` nativo fue sustituido por `bcryptjs`, reduciendo los problemas de compilación nativa que pueden involucrar Python/node-gyp en Windows.
