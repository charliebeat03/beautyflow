# BeautyFlow - Auditoría y correcciones

Fecha: 2026-09-11

## Alcance

Se revisaron el código fuente disponible del backend, frontend, migraciones, configuración de dependencias, PWA, rutas, respuestas API y documentación de estado. Se eliminaron del paquete final artefactos generados y credenciales locales.

## Problemas corregidos

- Comparaciones incorrectas de `rol_id` UUID contra nombres de rol.
- El contexto autenticado ahora incluye `perfil_id` y bloquea usuarios inactivos/eliminados.
- Búsqueda por provincia corregida mediante `municipios.provincia_id`.
- Directorio público deja de exponer email/teléfono privado.
- Respuestas frontend normalizadas para arrays y objetos devueltos por la API.
- JSX roto del panel de administración reparado.
- `Card` ahora acepta `style` y `className`.
- Eliminado selector CSS inválido `:focus` dentro de estilos inline.
- Import roto de `api` en `PushNotificationManager` corregido.
- Conversión correcta de clave VAPID base64url a bytes para Push API.
- Iconos inexistentes de notificaciones push sustituidos por iconos reales de la PWA.
- Manifest PWA corregido de `MyWebSite` a `BeautyFlow`.
- Tema CSS ya no contradice el modo manual seleccionado en la aplicación.
- Se eliminaron enlaces visibles a Beta/Auditoría para usuarios no autorizados.
- Feature flags: solo SUPERADMIN puede modificarlas; TESTER puede consultarlas.
- Reservas protegidas contra carreras concurrentes mediante transacción y bloqueo de la disponibilidad.
- Una reserva ahora deriva el profesional desde la disponibilidad y valida perfil/servicio.
- Cancelaciones verifican que el actor sea cliente o profesional de la reserva y liberan exactamente el slot cancelado.
- Lectura de reserva y pagos protegida contra acceso de otros usuarios.
- Lectura, modificación y borrado de notificaciones limitada al propietario.
- Valoraciones verifican reserva completada, cliente y profesional, y solo el autor puede modificarlas.
- Índice único para impedir más de una valoración por reserva.
- Metadatos de planes y pagos preparados para periodos configurables y pagos manuales.
- Migraciones ahora registran `schema_migrations` y no ejecutan repetidamente las mismas migraciones.
- Tokens refresh dejan de almacenarse en texto plano en la migración de endurecimiento.
- API frontend mejorada para mensajes de error y fallos de conexión.
- Dependencia `web-push` eliminada del frontend porque es una librería de servidor.
- Dependencias de TypeScript `@types/pg` y `@types/bcrypt` declaradas.
- Proyecto unificado para pnpm y añadido `pnpm-workspace.yaml`.
- `package-lock.json`, `.env`, `node_modules`, `.git`, `dist` y temporales excluidos del paquete final.
- Contraseña y claves locales del `.env` original no se incluyen en el ZIP.

## Validaciones ejecutadas

### Backend

- TypeScript strict build: **OK** con el árbol de dependencias disponible en el archivo original y declaraciones temporales de prueba para paquetes cuyos tipos no estaban presentes en `node_modules` archivado.

### Frontend

- TypeScript completo sobre los archivos `.ts`/`.tsx`: **OK**.
- Se comprobó específicamente la corrección del JSX roto del Dashboard, imports, tipos de `Card`, `ImportMeta`, tema y Push Manager.

### Smoke tests

- Generación de slugs: **OK**.
- Validación de servicios: **OK**.
- Validación de horarios y rechazo de `hora_fin <= hora_inicio`: **OK**.

### Limitaciones del entorno de auditoría

No fue posible ejecutar una instalación limpia desde el registro npm ni levantar PostgreSQL en este entorno. La red de paquetes no estaba disponible y el `node_modules` incluido originalmente estaba incompleto. Por ello no se declara una prueba de integración PostgreSQL ni un `vite build` reproducible aquí. El ZIP final está preparado para una instalación limpia con pnpm, que debe generar su propio `pnpm-lock.yaml` al instalar.

## Estado

Este paquete es una **versión de desarrollo corregida y preparada para pruebas locales**, no una declaración de producción. Antes de producción deben ejecutarse migraciones sobre una base PostgreSQL real, pruebas de integración, build limpio de frontend/backend y una revisión de seguridad con secretos reales fuera del repositorio.
