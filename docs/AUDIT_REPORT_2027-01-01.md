# BeautyFlow — Auditoría de implementación y correcciones

**Fecha:** 2027-01-01  
**Rama de trabajo:** `audit/auth-and-screen-flow`  
**Base auditada:** `main` al inicio de la revisión  
**Criterio:** código actual, rutas registradas, middleware, servicios y componentes. Los informes históricos de finalización no se consideran evidencia.

## 1. Alcance de lectura (Fase 0)

Se inspeccionaron el árbol completo del monorepo (349 entradas) y los módulos fuente relevantes de frontend y backend:

- Frontend: `App.tsx`, parser de hash, guardas, `api.ts`, páginas públicas, autenticación, perfil, servicios, catálogo, agenda, reservas, favoritos, valoraciones, notificaciones, administración, layouts, navegación móvil/escritorio, componentes comunes, tema, tokens, CSS, accesibilidad, PWA, assets, `index.html`, `.env.example` y `package.json`.
- Backend: `app.ts`, `index.ts`, cookies, auth middleware, professionalAccess, routers, auth controller/service/schema, professional requests, profile, services, availability, catalog, reservations, subscriptions, payments, notifications, admin/testers controllers y schemas relacionados.
- Infraestructura: `render.yaml`, servicios Render y nombres de variables de entorno configuradas (los valores secretos no son accesibles desde la auditoría).
- Documentación válida: baseline, plan maestro, arquitectura objetivo, auditoría de datos/API/seguridad, dirección de diseño, inventario de pantallas y `ACCESO_POR_ROL.md`.

No se obtuvo una sesión autenticada de navegador ni acceso al valor de `CLIENT_ORIGIN`; por ello, no se afirma haber verificado manualmente Set-Cookie, cookies persistidas en Chrome/Safari ni el comportamiento con cuentas reales.

## 2. Inventario real de pantallas (Fase 0 y Fase 2)

La existencia de un componente no demuestra que todas sus acciones estén conectadas o que los estados se hayan validado en un navegador.

| Área | Pantalla | Estado en código | Ruta | Estados / observaciones |
|---|---|---|---|---|
| Público | Inicio | Existe | `#/` | Carga, error de directorio y vacío; Home consulta rol por separado. |
| Público/cliente | Explorar | Existe | `#/directory` | Carga, error, resultados y vacío; filtros conectados a provincias, municipios y categorías. Se reconstruyó el control de filtros como sheet. |
| Público | Perfil profesional | Existe | `#/pro/:slug`, `#/profile/:id` | Carga/error, servicios, catálogo, valoraciones, ubicación y WhatsApp; reserva integrada. |
| Público | Detalle de servicio | Parcial | `#/service/:id` | Carga/error; no existía estado correcto para ID ausente, corregido en esta rama. CTA al perfil según perfil_id. |
| Público/cliente | Flujo de reserva | Existe | Modal desde perfil | Comprueba servicio/slot y API; el backend crea la reserva como CONFIRMADA, no como PENDIENTE. |
| Cliente | Mis reservas | Parcial | `#/reservations` | Carga/error/vacío/lista/cancelación. No hay detalle completo ni reprogramación. |
| Cliente | Favoritos | Existe | `#/favorites` | Carga/error/vacío/lista/eliminar. |
| Cliente | Cuenta/Ajustes | Parcial | `#/profile` | Datos, accesos, logout y tema añadidos. No hay edición completa de datos de cuenta. |
| Auth | Login | Existe | `#/login` | Formulario y error; destino por rol añadido y retorno a ruta autorizada. |
| Auth | Registro | Parcial | `#/register` | Cliente o solicitud profesional; el rol profesional requiere aprobación de superadmin por diseño. |
| Auth | Recuperar contraseña | Falta | No registrada | No hay ruta, controlador, servicio de token ni proveedor de correo verificado. No se simuló una recuperación que no puede enviar correo. |
| Público | 404 | Añadida en rama | Ruta desconocida | Pantalla explícita, antes cualquier ruta desconocida acababa en Home. |
| Profesional | Onboarding/solicitud | Parcial | `#/onboarding`, `#/professional-request` | Solicitud de CLIENTE para aprobación; alta de perfil para PROFESIONAL sin perfil añadida. |
| Profesional | Panel/Resumen | Existe, parcial | `#/` | Dashboard desktop y resumen móvil son implementaciones separadas; algunas cifras demo dependen de VITE_DEMO_MODE. |
| Profesional | Servicios | Parcial | `#/services` | Crear, editar, activar/pausar y eliminar. |
| Profesional | Portafolio | Parcial | `#/catalog` | Crear, editar, eliminar, subir imagen. No hay ordenación/reordenación de trabajos. |
| Profesional | Agenda/disponibilidad | Parcial | `#/calendar` | CRUD de slots por fecha. No hay plantilla semanal ni gestión de días libres recurrentes. |
| Profesional | Reservas | Parcial | `#/reservations` | Lista y cancelación; faltan aceptar/rechazar/reprogramar. El backend marca CONFIRMADA al crear. |
| Profesional | Clientes | Opcional, falta | No registrada | No existe pantalla de clientes ni endpoint dedicado. |
| Profesional | Vista previa/publicación | Parcial | `#/profile`, `#/profile/edit` | Vista pública existe; publicar/despublicar no tiene control profesional en UI. |
| Profesional | Ajustes de negocio/cuenta | Parcial | `#/profile/edit` | Edición de perfil y ajustes de tema accesibles desde escritorio; no hay pantalla unificada de cuenta profesional móvil. |
| Profesional | Notificaciones | Existe | `#/notifications` | Carga, error, leído/no leído, borrar y Push. |
| Admin | Dashboard | Existe | `#/admin/dashboard` | Protegido en backend por SUPERADMIN. |
| Admin | Operaciones | Existe | `#/admin/:section` | Usuarios, profesionales, solicitudes, suscripciones, pagos, planes, beneficios y feature flags. |
| Admin | Auditoría | Existe | `#/audit` | Pantalla y controlador; guard SUPERADMIN. |
| Admin | Solicitudes profesionales | Añadida en rama | `#/admin/requests` | Cola pendiente con aprobar/rechazar y motivo opcional; usa endpoints existentes protegidos por SUPERADMIN. |
| Admin | Gestión testers | Existe | `#/admin/testers` | Pantalla y controladores; los privilegios de tester no elevan a admin. |

## 3. Causa raíz del flujo profesional (Fase 1)

### Causa demostrada: cookie incompatible con el despliegue actual

- Frontend y backend se sirven desde subdominios diferentes de `onrender.com`.
- Render documenta que sus subdominios `onrender.com` pertenecen a límites de sitio separados para cookies; no se pueden compartir cookies con `Domain=.onrender.com` porque es un public suffix.
- El código original en `backend/src/lib/cookies.ts` enviaba `SameSite=Lax` en producción. Lax no permite que la cookie se adjunte a un `fetch()` cross-site.
- El cliente sí tenía `credentials: 'include'` en `frontend/src/api.ts`; Express sí tenía `app.set('trust proxy', 1)`; CORS sí habilitaba `credentials: true` y una allowlist de origen.
- Por tanto, la causa principal demostrada es la política `SameSite=Lax` para una arquitectura cross-site. La secuencia de fallo es: login 200 + Set-Cookie no utilizable en fetch posterior → `/auth/me` 401 → Home no obtiene `rol_nombre` y presenta el directorio público.

### Causas adicionales demostradas

1. `frontend/src/pages/Auth/Login.tsx` redirigía siempre a `#/`, sin consultar el rol.
2. `backend/src/controllers/authController.ts` asigna siempre CLIENTE al registro. La solicitud profesional es un flujo separado que exige aprobación SUPERADMIN. La UI no explicaba ni ofrecía esa elección.
3. El router tenía estado de carga de sesión, pero Home volvía a consultar `/auth/me` de forma independiente y decidía entre dashboard y directorio.
4. El layout de Home se clasificaba como público incluso para profesionales, aunque el contenido intentara mostrar el dashboard.

### Corrección aplicada en commits separados

- `backend/src/lib/cookies.ts`: producción usa `SameSite=None; Secure; HttpOnly; Path=/`; desarrollo mantiene Lax. No se configura Domain compartido.
- `tests/auth.cookies.test.ts`: pruebas de atributos de cookie para producción y desarrollo.
- `frontend/src/pages/Auth/Login.tsx`: consulta `/auth/me` tras login y redirige por rol; respeta una ruta original solo si es autorizada para ese rol.
- `frontend/src/pages/Auth/Register.tsx`: selección explícita “Quiero reservar” / “Ofrezco servicios”. El segundo flujo crea cuenta CLIENTE y lleva a solicitud profesional, sin permitir que el cliente se autoasigne un rol privilegiado.
- `frontend/src/pages/Profile/ProfileEdit.tsx`: permite crear perfil si una cuenta PROFESIONAL aprobada llega sin perfil.
- `frontend/src/App.tsx`: rutas onboarding/solicitud, guardas, carga de sesión, redirección de profesionales sin perfil y mensaje al intentar entrar en rutas ajenas.
- `frontend/src/layouts/AppLayouts.tsx`: Home usa layout por rol y navegación móvil coherente.
- `frontend/src/pages/Admin/ProfessionalRequests.tsx`: el flujo de solicitud ahora tiene una pantalla SUPERADMIN real para aprobar/rechazar; se añadió a la navegación desktop y móvil.
- `backend/src/app.ts`: se valida el encabezado Origin en mutaciones con cookies para reducir riesgo CSRF tras habilitar SameSite=None.

### Limitación operativa restante

`SameSite=None; Secure` corrige la incompatibilidad de atributos, pero algunos navegadores bloquean cookies de terceros por completo. La solución de arquitectura robusta es que frontend y API compartan un dominio propio (p. ej. `app.tudominio` y `api.tudominio`) o un proxy same-origin. No se puede certificar Chrome/Safari sin probar con una cuenta real y sin conocer/validar el dominio DNS final. El valor de `CLIENT_ORIGIN` no se expone por la herramienta de Render; solo se confirmó que la variable existe.

## 4. Seguridad por rol verificada en código

- `backend/src/app.ts`: CORS con allowlist exacta, credenciales habilitadas, `trust proxy = 1`, cabeceras de seguridad básicas.
- `backend/src/middleware/auth.ts`: valida JWT y vuelve a consultar el usuario y rol en PostgreSQL; no confía únicamente en el rol del cliente.
- `backend/src/app.ts`: las mutaciones con Origin presente deben provenir de la allowlist exacta; las peticiones sin Origin (server-to-server) no se bloquean por este control.
- `backend/src/middleware/professionalAccess.ts`: comprueba rol profesional, SUPERADMIN y suscripción/beneficio especial.
- Servicios, disponibilidad y catálogo: mutaciones usan auth + professionalAccess.
- Perfil: creación comprueba PROFESIONAL/SUPERADMIN; edición comprueba ownership; la publicación no se deja cambiar por profesional ordinario.
- Admin: controladores verifican explícitamente SUPERADMIN.
- Reservas: creación restringida a CLIENTE; consulta/cancelación limitada a participante cliente/profesional.
- Tester: feature flags y feedback tienen controles distintos; ser tester no concede acceso admin.
- `frontend/src/api.ts`: fetch JSON y upload usan `credentials: 'include'`.

**No certificado:** valor real de CLIENT_ORIGIN, Set-Cookie recibido/aceptado en navegadores, permisos de Data API/DB en producción, ausencia absoluta de secretos en todo el historial Git, y pruebas IDOR end-to-end. No se accedió a valores de secretos.

## 5. Discrepancias entre documentos y código

- El baseline documenta un estado de main y una rama de rediseño de diciembre que no coinciden con el árbol actual. Se usa el código actual como autoridad.
- `ACCESO_POR_ROL.md` contiene afirmaciones de “100% operacional”, credenciales de ejemplo y pasos manuales de elevación de roles que no describen el flujo actual de solicitud/aprobación. Debe actualizarse.
- El inventario de pantallas registra la estructura, no garantiza ejecución. En main actual, el router de catálogo sí contiene PUT/DELETE; el baseline antiguo los marcaba ausentes.
- El router de notificaciones no expone POST deliberadamente: la creación se hace desde flujos internos. Una función cliente huérfana no debe convertirse en endpoint público.
- El código actual crea reservas como CONFIRMADA; por ello la documentación/UI que presuponga un ciclo PENDIENTE → CONFIRMADA no está implementada.
- La dirección de diseño describe objetivos (componentes, estados, AA, etc.) más completos que el sistema real. Los componentes comunes existen parcialmente, no como un design system completo y centralizado.

## 6. Fallos visuales y de interacción detectados/corregidos en esta rama

| Punto | Estado | Archivos |
|---|---|---|
| Hero con captura y texto incrustado | Parcial | `frontend/src/pages/Home.tsx`, `frontend/src/styles.css` |
| Eyebrow redundante y texto huérfano | OK | `frontend/src/pages/Home.tsx` |
| CTA “Ofrecer mis servicios” sin jerarquía | OK | `frontend/src/styles.css` |
| Categorías estrechas/cortadas | OK | `frontend/src/styles.css` |
| Especialidades no habilitadas mostradas como activas | OK | `frontend/src/pages/Home.tsx`, `frontend/src/styles.css` |
| Iconos de categorías | Parcial | `frontend/src/pages/Home.tsx`, `frontend/src/components/Icon.tsx` |
| Barra inferior y safe area | Parcial | `frontend/src/layouts/AppLayouts.tsx`, `frontend/src/styles.css` |
| Header ausente en Home móvil | OK | `frontend/src/layouts/AppLayouts.tsx` |
| Tema en header móvil | OK | `frontend/src/components/Nav.tsx`, `frontend/src/pages/Profile/ClientAccount.tsx` |
| Prompt PWA en escritorio | OK en lógica | `frontend/src/components/PWAInstallPrompt.tsx` |
| Filtros de directorio ocupan toda la pantalla | OK | `frontend/src/pages/Directory/Search.tsx`, `frontend/src/styles.css` |
| Municipio deshabilitado hasta elegir provincia | OK | `frontend/src/pages/Directory/Search.tsx` |
| Mensaje vacío vs filtros sin resultados | OK | `frontend/src/pages/Home.tsx`, `frontend/src/pages/Directory/Search.tsx` |
| Error API confundido con directorio vacío | OK | `frontend/src/pages/Home.tsx`, `frontend/src/pages/Directory/Search.tsx` |
| 404 inexistente | OK | `frontend/src/App.tsx`, `frontend/src/pages/NotFound.tsx` |
| Valoraciones dependían de localStorage manual | OK | `frontend/src/pages/Ratings/RatingsView.tsx` |
| Detalle servicio sin ID quedaba cargando | OK | `frontend/src/pages/Service/ServiceDetail.tsx` |
| Foco accesible y reduced motion | Parcial | `frontend/src/styles.css` |
| Tipografía display con personalidad | Parcial | `frontend/src/styles.css` |

La migración inicial de categorías solo inserta Manicurista; las demás especialidades se marcan ahora como “Próximamente” y no son clicables. El Hero ahora recorta el WebP existente hacia la zona fotográfica derecha para ocultar el texto/UI incrustados. No se reemplazó el archivo fuente por una nueva fotografía original, por lo que este punto queda parcial y requiere una nueva imagen limpia optimizada si se exige sustitución física del asset.

## 7. Trabajo pendiente para certificar el producto

1. Probar registro profesional, aprobación admin, login, recarga y logout con cuentas reales.
2. Verificar Chrome Android y Safari iOS con cookies de terceros bloqueadas; si falla, migrar a dominio propio/same-origin.
3. Confirmar el valor exacto de CLIENT_ORIGIN en Render contra la URL del frontend.
4. Recuperación de contraseña: necesita proveedor transaccional y secreto/configuración; no se creó un formulario ficticio.
5. Gestión de reservas: faltan aceptar/rechazar/reprogramar y definir ciclo de estados; la creación hoy es CONFIRMADA.
6. Agenda: plantilla semanal, días libres y recurrencia.
7. Publicar/despublicar perfil: falta flujo profesional seguro.
8. Ajustes completos de cuenta/negocio y acceso móvil a tema para profesional.
9. Datos de Cuba: endpoints de provincias/municipios existen, pero la integridad de todas las filas de producción requiere consulta a la DB viva.
10. Imágenes: sustituir realmente el asset hero por foto limpia independiente; validar WebP responsive y lazy-load de imágenes no críticas.
11. Auditoría de secretos del historial y prueba E2E de aislamiento por rol/tenant.
12. Revisar y consolidar estilos duplicados; el CSS global contiene capas históricas y overrides acumulados.

## 8. Informes históricos

Se recomienda mover a `docs/archive/` los informes de sesión/finalización contradictorios (`*_COMPLETE.md`, `DEEP_AUDIT_*`, `FASE2_*`, `SESSION_*`, `WORK_SUMMARY*`, etc.) después de aprobar el inventario exacto. No se movió ni borró ningún informe en esta auditoría.
