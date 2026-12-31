# BeautyFlow — Registro de implementación de Etapa 2

**Etapa:** 2 — Experiencias principales  
**Fases:** 4–7  
**Estado:** Etapa 2 completada, integrada en main y desplegada.  
**Rama de trabajo:** `stage-2/experiences-and-security`

## Integración de la reconstrucción existente

La PR histórica #1 fue auditada antes de integrarse: 73 archivos, 4.222 adiciones y 1.449 eliminaciones. Su último commit tenía CI exitoso:
- Frontend quality gate: typecheck y build de producción.
- BeautyFlow CI: build backend, typecheck frontend, pruebas unitarias/estáticas, build frontend, migraciones PostgreSQL, idempotencia y pruebas de concurrencia de pagos.

Se convirtió de draft a ready y se integró por squash en `main`:
- PR: https://github.com/charliebeat03/beautyflow/pull/1
- Commit: `8e56464cbe3806f58eb4ec1f0ee0014a752e77ca`

La PR contenía trabajo ya desarrollado en iteraciones anteriores: layouts por rol, inicio/directorio/perfiles, autenticación, reservas, agenda profesional, catálogo, notificaciones, PWA y pantallas administrativas. Su integración no significa que se hayan certificado las fases 8–11; esas capacidades conservan sus propios criterios de aceptación y QA.

## Fase 4 — Fundaciones frontend

- La aplicación conserva rutas hash existentes, pero ahora resuelve sesión antes de renderizar rutas privadas.
- Se añadieron guards visuales por rol con identificadores reales del esquema: `CLIENTE`, `PROFESIONAL`, `TESTER`, `SUPERADMIN`.
- Los guards no sustituyen la autorización del backend; los endpoints siguen siendo la barrera de seguridad.
- Se añadieron estados de comprobación de sesión y fallback visual.
- Login, registro y logout notifican cambios de sesión; la app vuelve a consultar el usuario/rol sin recargar y desconecta Socket.IO al dejar de ser profesional.
- Se añadieron iluminación ambiental tipo aurora/mesh, Liquid Glass limitado a superficies flotantes y fallback para navegadores sin `backdrop-filter`.
- Se respeta `prefers-reduced-motion` para animaciones y transiciones.
- Se mantienen layouts separados de visitante, cliente, profesional y administración.

## Fase 5 — Experiencia pública y autenticación

- Inicio público con Hero, categorías y directorio destacado.
- Búsqueda de profesionales con filtros geográficos y por categoría.
- Perfil público con servicios, trabajos, valoraciones e información.
- Detalle de servicio, enlaces de contacto y rutas de autenticación.
- Estados de carga, vacío y error en las pantallas reconstruidas.
- No se introdujeron profesionales ni valoraciones ficticias.

## Fase 6 — Experiencia cliente y reservas

- Favoritos, cuenta personal, reservas, cancelación, historial y centro de notificaciones.
- Se separó `#/profile` para cliente (cuenta personal) del perfil público/profesional; se corrigió además la lectura del precio público del catálogo (`precio_estimado`).
- Tester mantiene acceso a beta, directorio, favoritos y avisos. La reserva no se anuncia en su navegación hasta que la fase 8 defina un rol base, porque el backend actual solo permite crear reservas a `CLIENTE`.
- La creación de reservas continúa validándose en PostgreSQL y conserva bloqueos/concurrencia existentes.
- Los avisos se generan desde flujos internos del servidor. Se retiró el wrapper frontend que insinuaba que el cliente podía crear notificaciones arbitrarias; no se añadió un endpoint POST público.
- La cuenta personal y Favoritos fueron reconstruidos con el sistema visual compartido, estados de carga/error/vacío y navegación responsive.
- No hay cuentas de clientes ni reservas reales en la base para una prueba end-to-end con dos usuarios.

## Fase 7 — Estudio profesional

- Dashboard profesional, agenda, disponibilidad, servicios, catálogo, perfil, valoraciones y suscripción.
- Se corrigió el contrato del catálogo:
  - GET privado `/catalog/mine` para que el propietario pueda administrar elementos aunque su perfil no esté publicado.
  - PUT y DELETE protegidos por sesión, acceso profesional y ownership del perfil.
  - DELETE de imágenes con comprobación de propiedad.
  - El endpoint público por perfil conserva el filtro de publicación/visibilidad.
  - Se alineó el campo de precio con el esquema real: `precio_estimado`.
- Las mutaciones de catálogo verifican el perfil del elemento en backend y no confían en el `perfil_id` enviado por el navegador.

## Supabase — correcciones autorizadas durante Etapa 2

Migración aplicada en el proyecto `beautyflow`:
- Archivo: `migrations/022-data-api-grants-and-index-hardening.sql`
- Ledger de la aplicación: `022-data-api-grants-and-index-hardening.sql`

Verificaciones posteriores:
- 25/25 tablas públicas mantienen RLS habilitado.
- Se revocó USAGE del esquema `public` a `PUBLIC`, `anon` y `authenticated`.
- Se revocaron los grants de tablas y secuencias a los roles de Data API; `service_role` conserva solo CRUD de tablas y USAGE/SELECT de secuencias.
- Se ajustaron privilegios por defecto para que los nuevos objetos no queden expuestos automáticamente.
- `anon` y `authenticated` ya no tienen USAGE en `public` ni SELECT sobre tablas sensibles. El rol interno `authenticator` conserva únicamente USAGE de esquema para que PostgREST pueda inspeccionar el esquema antes de cambiar al rol de petición; no tiene SELECT sobre `usuarios`.
- `service_role` ya no tiene TRUNCATE sobre tablas públicas.
- Se eliminaron los dos índices duplicados identificados.
- Se añadieron índices de cobertura para las 19 claves foráneas reportadas.
- `btree_gist` se movió de `public` a `extensions`.
- No se eliminaron datos de negocio.

### Interpretación RLS

Las 25 tablas ya tenían RLS activado antes de esta etapa; el problema era la ausencia de políticas y los grants demasiado amplios. BeautyFlow usa JWT propio y acceso PostgreSQL privado, no Supabase Auth. Por ello no se crearon políticas ficticias con `auth.uid()`. La combinación actual es fail-closed para Data API: roles `anon` y `authenticated` no pueden entrar al esquema público ni leer tablas.

El advisor puede seguir mostrando el aviso informativo “RLS enabled, no policy”. En este diseño, esa ausencia es deliberada y segura para la Data API. No equivale a tener aislamiento RLS por negocio dentro de la conexión privada del backend.

### Pendientes que pertenecen a etapas posteriores

- La fase 12 debe verificar el usuario efectivo de `DATABASE_URL`, evaluar rol de aplicación `NOBYPASSRLS`, contexto transaccional y políticas tenant-aware, y demostrar aislamiento con pruebas negativas.
- Los 53 índices ahora señalados como no utilizados no se eliminarán: las tablas están vacías/sin tráfico real y el advisor no demuestra que sean innecesarios.
- El almacenamiento local de imágenes y su migración a Supabase Storage pertenecen a fase 11.
- La privacidad del repositorio queda a cargo del propietario, según su instrucción.

## Verificación pendiente para cerrar la etapa

- CI de PR #3 ejecutada sobre SHA `a6977cbde6eec7f6854687e97d1c7fefca852e48`: **success**.
  - `BeautyFlow CI` run `52908848851`: backend build, frontend typecheck, suite unitaria/seguridad, build de producción, migraciones desde cero, segunda ejecución idempotente, pruebas de concurrencia PostgreSQL y registro de migraciones: todo correcto.
  - `BeautyFlow frontend quality gate` run `52908848909`: typecheck y build de producción: correcto.
- El primer CI detectó y se corrigió un error de nombre en el schema de actualización del catálogo; el SHA final ya pasó ambas suites.
- Revisar el diff completo y actualizar el contrato API canónico.
- PR #3 fusionada por squash en `main`: commit `bd8369081107113ad5b97255cf64e48fd17fc8f1`.
- Render frontend `dep-dcquh76c6qcc7386chmg`: `live`.
- Render backend `dep-dcquh76c6qcc7386chgg`: `live`; logs confirman `Server running on port 10000` y Render confirmó health check `/health`.
- URLs: https://beautyflow-web-qhnq.onrender.com y https://beautyflow-api-qhnq.onrender.com.
- Informe de cierre: [STAGE_2_COMPLETION.md](./STAGE_2_COMPLETION.md).
- No se marcan pruebas manuales en Android/iOS como realizadas sin dispositivos y cuentas reales.
