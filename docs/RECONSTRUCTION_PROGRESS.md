## Estado actualizado — 31 de diciembre de 2026

La reconstrucción que permanecía en la PR #1 fue auditada y se integró mediante squash en `main`:
https://github.com/charliebeat03/beautyflow/pull/1

Commit: `8e56464cbe3806f58eb4ec1f0ee0014a752e77ca`.

El trabajo adicional de guards por rol, diseño Liquid Glass/aurora, contrato del catálogo y endurecimiento Supabase quedó completado e integrado en PR #3 (`bd8369081107113ad5b97255cf64e48fd17fc8f1`). La etapa quedó desplegada en Render. El cierre formal está en [STAGE_2_COMPLETION.md](./STAGE_2_COMPLETION.md) y la bitácora en [STAGE_2_IMPLEMENTATION_LOG.md](./STAGE_2_IMPLEMENTATION_LOG.md). Las notas históricas de esta página describen las iteraciones previas y no sustituyen el estado actual.


# BeautyFlow · Informe de avance de reconstrucción

Fecha: 4 de diciembre de 2026  
Rama: `redesign/ui-reconstruction`  
PR borrador: https://github.com/charliebeat03/beautyflow/pull/1

## Trabajo realizado

### Diagnóstico y arquitectura
- Causa de la pantalla negra móvil documentada: `.desktop-layout` contenía la página completa y se ocultaba por CSS en viewports <=760 px.
- AppShell reconstruido para mantener el contenido visible en móvil y escritorio.
- Separados los contenedores de acceso, área pública, cliente, profesional y superadministración mediante layouts explícitos reutilizando la navegación común.
- Navegación de escritorio por rol y navegación inferior móvil para cliente, profesional, tester y superadmin.
- Separación de rutas de gestión de servicios y detalle de servicio.
- Nuevas rutas de catálogo y operaciones administrativas.

### Identidad y diseño
- Nuevo símbolo vectorial BeautyFlow: perfil estilizado y pétalos fluidos, gradiente magenta/morado y contraste adaptado a tamaños pequeños.
- Actualizados favicon SVG, símbolo SVG, wordmark SVG y variante SVG maskable.
- Manifiesto PWA con iconos SVG `any` y `maskable`, además de PNG fallback.
- Sustituido el Apple Touch Icon por el nuevo símbolo de BeautyFlow (180x180 PNG).
- Los PNG raster de 192/512 y favicon 96x96 aún deben sustituirse por exportaciones finales del nuevo símbolo.
- Nuevo wordmark vectorial y tokens Light/Dark alineados con la identidad magenta/plum.
- Sistema visual responsive con tipografía Inter, superficies cálidas y componentes reutilizables.
- Hero editorial mejorado en escritorio y móvil, usando por ahora el recurso existente en el repositorio.
- La propuesta fotográfica editorial nueva aún no se ha integrado porque falta completar el flujo de carga binaria.

### Pantallas y módulos implementados/reconstruidos
- Inicio público móvil con Hero, categorías y estados honestos sin datos ficticios.
- Landing pública desktop.
- Directorio responsive con filtros de provincia, municipio y categoría, skeletons, errores, vacíos y favoritos.
- Perfil profesional público con tabs funcionales: servicios, trabajos, valoraciones e información.
- Editor de perfil profesional reconstruido con vista previa de portada/avatar, carga de imágenes validada (tipo y máximo 5 MB), datos de negocio, especialidad, provincia, municipio, WhatsApp y descripción.
- Reservas con tabs próximas, historial y canceladas; cancelación mediante API.
- Gestión de servicios profesional.
- Gestión de catálogo con publicación y subida de imagen mediante API.
- Centro de notificaciones reconstruido con filtros, marcado individual/masivo, eliminación, estados de carga/error y gestión de push.
- Suscripciones reconstruidas con planes, estado actual, historial y registro de pagos manuales en CUP con referencia y método; la activación queda condicionada a aprobación administrativa.
- Panel superadmin reconstruido con métricas reales, cola de aprobación/rechazo de pagos, accesos rápidos y actividad auditada.
- Administración ampliada con asignación de beneficios especiales y gestión de feature flags.
- Área tester ampliada con formulario de feedback (GENERAL, BUG, IDEA, UX).
- Listas superadmin para usuarios, profesionales, suscripciones y pagos.
- Login y registro con presentación responsive actualizada.
- Componentes comunes PageHeader, StatePanel y Surface.

### PWA Android + iPhone
- Manifiesto con `display: standalone`, `scope`, `start_url`, color de tema e iconos SVG `any` y `maskable`.
- Metadatos iOS y Apple Touch Icon nuevo declarados en `index.html`.
- Aviso de instalación Android mediante `beforeinstallprompt` y guía Safari iOS “Compartir → Añadir a pantalla de inicio”.
- Service worker con caché del app shell y recursos estáticos locales; no almacena respuestas API ni datos personales.
- Actualización de versión de caché y safe areas para dispositivos con recortes/barra inferior.
- Pendiente comprobar instalación real, icono final, modo standalone, actualización, offline y push en dispositivos físicos Android e iPhone.

### Corrección estructural adicional
- Auditoría de navegación por rol: corregido el inicio de superadministración en móvil para que muestre el panel administrativo real y conserve su barra superior/navegación inferior, en lugar del panel móvil de profesional.
- La inspección directa de App.tsx y styles.css detectó que la corrección móvil anterior estaba incompleta: aunque existían pantallas móviles específicas, el contenedor padre `.desktop-layout` seguía ocultándose bajo 760 px.
- Corregido el shell móvil para mantener visible el contenido de todas las rutas, ocultar únicamente la barra lateral de escritorio y mostrar navegación inferior en rutas internas.
- Eliminado el encabezado móvil duplicado en Inicio, que ya cuenta con cabecera propia.
- Corregido el marcado de metadatos PWA en `index.html` para eliminar secuencias de texto escapadas que habían quedado entre etiquetas.

### Calidad
- Workflow GitHub Actions para `npm install`, `npm run typecheck` y `npm run build`.
- Workflow integral con backend build/typecheck, pruebas unitarias/estáticas, frontend build y migraciones PostgreSQL.
- CI integral aprobado en el commit `fe8ff2c` (backend build/typecheck, pruebas, frontend build, migraciones e idempotencia).
- Tras la sustitución del Apple Touch Icon se debe esperar y revisar la nueva ejecución de CI.
- No se realizó QA visual E2E con navegador ni dispositivos físicos; CI no sustituye esa comprobación.
- PR #1 sigue en borrador y no se ha integrado.

## Pendiente

1. Sustituir PNG antiguos de 192/512 y favicon raster por exportaciones del nuevo símbolo.
2. Validar instalación, icono, standalone, actualización, offline y push en Android Chrome y Safari iOS.
3. Ampliar disponibilidad semanal y bloqueos solo cuando se verifique el soporte real de los endpoints correspondientes. El calendario actual opera con endpoints de disponibilidad individual existentes.
4. QA funcional de suscripciones y pagos manuales con cuentas reales y revisión de administrador.
5. Revisar favoritos, preferencias y consistencia del centro de notificaciones en móvil/escritorio.
6. QA del editor de perfil y carga real de imágenes.
7. QA de beneficios especiales, feature flags y feedback tester.
8. Revisar auditoría, tablas administrativas y filtros/paginación.
9. Revisión de accesibilidad WCAG AA, contraste, foco, teclado, reduced motion y targets táctiles.
10. QA visual real en 360, 390, 430, 768, 1024, 1280 y 1440 px.
11. Integrar el Hero fotográfico nuevo si se completa una vía segura para subir binarios.
12. Verificar todos los flujos con API real y no con datos demo.
13. Solo después de la aceptación, integrar a main y preparar producción.

## Restricciones respetadas

- No se añadieron migraciones ni se ejecutaron cambios en base de datos de producción.
- No se desplegó producción ni se tocó main.
- Los cambios se mantienen en una rama y PR draft separados.
- Los datos demo no se añadieron a la landing pública.

## Auditoría de notificaciones y Web Push (4 dic 2026)

- Se verificó el flujo real de creación de reserva en `reservationService`: la reserva y el bloqueo del horario se confirman en una transacción.
- Se detectó que el aviso interno y el envío push estaban encadenados en un único `try`, de modo que un fallo al persistir el aviso impedía intentar el push.
- Separados los canales de notificación interna y push para reservas y cancelaciones. Un canal fallido ya no evita intentar el otro ni revierte la reserva confirmada.
- La notificación de nueva reserva incluye nombre de clienta, servicio y fecha/hora cuando esos datos se pueden recuperar.
- Push por reserva con `tag` y destino de navegación; el service worker abre la sección de reservas al pulsar.
- Push service ahora devuelve resultados de entrega y elimina endpoints caducados con HTTP 404 o 410.
- Gestor push renovado: detecta soporte, permiso, PWA iOS instalada, suscripción local y sincroniza el registro del dispositivo con el backend.
- Añadida acción autenticada “Enviar aviso de prueba” para comprobar entrega real al dispositivo.
- Acceso a notificaciones añadido a la navegación profesional de escritorio y acceso fijo en la cabecera móvil con contador de no leídas.
- Centro interno refresca avisos al abrir y cada 30 segundos mientras está visible.
- Guía de configuración VAPID y matriz manual Android/iOS en `docs/NOTIFICATIONS_AND_PUSH_QA.md`.
- No se añadieron migraciones ni se ejecutaron cambios en base de datos de producción.

- Auditoría adicional de cancelaciones: corregido el destino interno de la notificación de cancelación para que el enlace hash abra correctamente las reservas.
- Corregida la conversión de la fecha de la reserva a una hora local de mediodía antes de formatearla, evitando que el huso horario desplace una fecha SQL al día anterior.

### Límites de verificación

- CI puede comprobar TypeScript y compilación, pero no entrega real al sistema operativo.
- Es necesario configurar `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` y `VAPID_SUBJECT` en el entorno del backend.
- Aún debe probarse con dos cuentas reales y dispositivos Android/iPhone. La entrega a PWA cerrada depende de permiso, suscripción válida, VAPID y soporte del sistema operativo.
- No afirmar que las notificaciones push están validadas en dispositivo hasta completar esa prueba.


## Corrección de navegación de portada móvil (4 dic 2026)

- La portada móvil se utiliza tanto para visitantes como para cuentas cliente; antes mostraba accesos a Favoritos, Reservas, Avisos y Perfil sin distinguir si había sesión iniciada.
- La navegación ahora se adapta al estado de autenticación: visitantes ven Inicio, Explorar, Entrar y Soy profesional; cuentas autenticadas conservan Inicio, Explorar, Favoritos, Reservas y Perfil.
- El icono de avisos ahora abre el centro de notificaciones con sesión y conduce al inicio de sesión para visitantes.
- Se ajustó la cuadrícula inferior de visitantes a cuatro accesos para evitar una quinta columna vacía.
- Corregido el cálculo de “reservas de hoy” del panel móvil profesional: ahora usa la fecha local del dispositivo y no UTC, evitando desajustes de día en zonas horarias como Cuba.
- Pendiente validar visualmente en navegador móvil y comprobar el flujo con cuenta cliente real; CI de este commit está en ejecución.


## Auditoría adicional de panel y fechas (4 dic 2026)
- El panel profesional de escritorio ahora dirige el icono de avisos al centro de notificaciones y el acceso del perfil a la edición del perfil; se retiraron controles de calendario que aparentaban ser interactivos sin cambiar realmente la vista y se dejó un acceso explícito al calendario completo.
- El resumen de reservas de escritorio usa una clave de fecha local, evitando comparar el día local con una fecha UTC que puede desplazar el resultado alrededor de medianoche. El resumen móvil ya construía la clave con componentes locales.
- Revisado el CSS del panel superadmin: las métricas pasan de cinco columnas a tres en pantallas medianas y dos en móvil; el bloque de pagos y accesos rápidos se apila en una columna y las filas de auditoría se reorganizan para pantallas estrechas.
- La CI integral de la revisión previa terminó correctamente, incluyendo typecheck, pruebas, build frontend, migraciones PostgreSQL e idempotencia. Los cambios de esta auditoría requieren su propia ejecución de CI.

- Corregida la navegación inferior de la portada móvil: clientes ahora acceden a Avisos en lugar de un enlace a `#/profile` que abría la vista profesional sin perfil propio; testers disponen de acceso directo a Funciones beta y Avisos.

- La CI detectó un nombre de icono no admitido (`log-in`) en la navegación móvil de invitados. Se sustituyó por el icono `user`, que sí forma parte del conjunto tipado del proyecto. La compilación frontend y la CI integral se vuelven a ejecutar sobre el commit corregido.

- Ajustada la navegación inferior del rol TESTER fuera de la portada: se reemplazó el destino `#/profile` (perfil público sin identificador, no un perfil de cuenta) por `#/favorites`, que sí corresponde a una sección existente para cuentas cliente/tester.


## Auditoría de permisos API (4 dic 2026)

- Verificados los controladores de administración: operaciones de usuarios, profesionales, suscripciones, beneficios y feature flags comprueban el rol `SUPERADMIN` en el servidor.
- Verificados los controladores de auditoría: lectura de registros y filtros requieren `SUPERADMIN`.
- Verificados los flujos de pagos: registrar pago requiere `PROFESIONAL`; aprobar/rechazar y consultar todos los pagos requieren `SUPERADMIN`; la consulta individual está limitada al propietario salvo superadmin.
- Verificados los controladores tester: listado beta permite únicamente `TESTER` y `SUPERADMIN`; modificar flags requiere `SUPERADMIN`; feedback requiere `TESTER` o `SUPERADMIN`.
- Hallazgo corregido: las rutas públicas de montaje `GET /api/v1/features` y `GET /api/v1/features/beta` no aplicaban `authMiddleware`, aunque sus controladores exigían un usuario autenticado. Se añadió el middleware a ambas rutas para que el contexto de usuario se establezca correctamente y la política de roles funcione como está diseñada.
- Esta revisión fue estática del código; quedan pruebas HTTP de autorización con cuentas de cada rol para QA E2E. No se modificó la base de datos ni se desplegó producción.


## Accesibilidad de teclado (4 dic 2026)

- Añadida una hoja independiente `frontend/src/accessibility.css`, importada desde `App.tsx`, para que los controles interactivos tengan un indicador de foco visible al navegar con teclado, incluidos enlaces, botones, campos y controles con `tabindex`.
- Reforzado el respeto a `prefers-reduced-motion`, reduciendo animaciones y transiciones cuando el sistema solicita menos movimiento.
- Esta mejora no sustituye una auditoría WCAG AA completa: siguen pendientes mediciones de contraste, pruebas con teclado/lector de pantalla y revisión de nombres accesibles de controles e imágenes.


## Auditoría de vigencia de beneficios especiales (4 dic 2026)

- Se contrastó `professionalAccess` con las migraciones reales `007`, `012` y `013`: el esquema implementado usa `suscripciones.usuario_id/estado/vence` y beneficios con `perfil_id/fecha_inicio/fecha_fin/activo`. La discrepancia inicial provenía del documento de diseño `DATABASE.md`, que no refleja los nombres finales de las migraciones; no se cambiaron las consultas de suscripción.
- Hallazgo real corregido: el middleware concedía un beneficio especial aunque su `fecha_inicio` estuviera en el futuro. Ahora exige `fecha_inicio <= now()` además de que el beneficio esté activo y no haya vencido.
- No se modificó ninguna migración ni base de datos. Pendiente prueba funcional con beneficios futuros, vigentes y vencidos en entorno de pruebas.


## Auditoría adicional del ciclo de reservas y cancelaciones (4 dic 2026)

- Se confirmó que la creación de reservas bloquea la fila de disponibilidad con `FOR UPDATE`, comprueba que el horario siga disponible y cambia su estado dentro de la misma transacción. Esto protege frente a dos clientas intentando reservar simultáneamente el mismo horario.
- Hallazgo corregido: una segunda petición de cancelación sobre una reserva ya cancelada volvía a ejecutar notificaciones, avisos de horario liberado y eventos Socket.IO. Ahora la operación conserva la respuesta idempotente, pero solo dispara efectos secundarios cuando esta petición cambia realmente el estado.
- Hallazgo corregido: el aviso interno de cancelación conservaba una barra invertida en la ruta hash. Se normalizó a `/#/reservations`.
- Hallazgo corregido: los avisos a clientas sobre horarios liberados usaban el tipo `RESERVA_CONFIRMADA` y un campo interno `tipo`. Ahora usan el tipo de notificación definido `HORARIO_DISPONIBLE`, incluyen mensaje, perfil, disponibilidad y destino al perfil profesional; el push incluye etiqueta y enlace.
- Añadida prueba automatizada de invariantes para idempotencia, rutas de notificación, tipo de aviso de horario disponible y bloqueo transaccional del horario.
- Hallazgo adicional corregido: la reserva de un horario ahora exige que la hora de inicio sea futura, no solo que la hora de fin no haya pasado. Así se rechazan turnos que ya comenzaron.
- La cancelación solo libera la disponibilidad, avisa a otras clientas y emite el evento de horario libre si el turno todavía no ha comenzado. Una cancelación tardía conserva el historial sin volver a publicar un turno pasado o en curso.
- Auditoría de edición de disponibilidad: el servicio ahora bloquea la fila con `FOR UPDATE`, vuelve a comprobar que no esté reservada y valida solapamientos con otros horarios no bloqueados antes de guardar. La actualización también conserva una condición de estado en el propio `UPDATE`, y el controlador responde HTTP 409 ante conflictos de horario.
- La creación y edición de horarios comparten además un bloqueo transaccional por profesional y fecha (`pg_advisory_xact_lock`), para serializar escrituras concurrentes del calendario y evitar que dos operaciones simultáneas creen franjas solapadas.
- Se eliminó la excepción que ignoraba los bloques `BLOQUEADO` al comprobar solapamientos: una franja nueva o editada ya no puede superponerse a un bloqueo existente y quedar reservable accidentalmente.
- Añadidas pruebas estáticas de estas invariantes. Pendiente una prueba E2E concurrente contra PostgreSQL real de pruebas; CI usa una base de datos efímera y no producción.
- Estas pruebas verifican invariantes del código y no sustituyen pruebas concurrentes con PostgreSQL ni pruebas HTTP con dos cuentas reales. No se ejecutó ninguna migración ni se tocó la base de datos de producción.


## Auditoría de suscripciones y pagos manuales (4 dic 2026)

- El servidor valida ahora que el importe enviado para un pago manual coincida, a dos decimales, con el precio vigente del plan; no confía en el importe enviado por el navegador.
- La creación de pagos bloquea la suscripción y evita registrar dos pagos pendientes para el mismo período.
- La aprobación de pagos vuelve a verificar el importe y exige que la suscripción continúe en `PENDING_PAYMENT`. También serializa las aprobaciones por usuario para evitar activaciones simultáneas de períodos distintos.
- Si el profesional cancela una suscripción con un pago pendiente, ese pago se marca como rechazado para que no pueda activarse después por una aprobación tardía.
- La cola administrativa de pagos pendientes ahora excluye registros asociados a suscripciones canceladas o que ya no están esperando pago.
- Las renovaciones de un plan de pago activo preparan un nuevo período pendiente sin quitar el acceso del período que todavía está vigente. Las renovaciones de planes vencidos conservan el flujo de pago pendiente.
- Se restringieron las operaciones de renovación y cancelación a cuentas profesionales o superadministración.
- La creación de suscripciones se serializa por usuario y no permite activar dos planes gratuitos simultáneos.
- Corregido el cálculo comercial de planes: `precio_monthly` se trata como precio base mensual y el total del período aplica el factor mensual/trimestral/semestral/anual (o prorrateo personalizado) y el `descuento_porcentaje`. La interfaz y el backend usan la misma regla; el servidor vuelve a calcular el importe y no confía en el navegador.
- Añadidas pruebas para períodos mensual, trimestral, anual y personalizado, descuentos y validación de rango.

- Añadidas pruebas automatizadas de invariantes de importes, duplicados, aprobación, cancelación y roles. Estas pruebas estáticas deben complementarse con pruebas HTTP y escenarios reales de pagos manuales; no se ha procesado ningún pago ni se ha cambiado información de producción.


## Endurecimiento de carga de imágenes (4 dic 2026)

- El endpoint de medios ya no confía únicamente en el MIME enviado por el navegador: verifica la firma binaria real para JPEG, PNG y WebP.
- Los archivos cuya firma no coincide se eliminan del almacenamiento y la API responde HTTP 415. Se conserva el límite de 3 MB y la lista de formatos permitidos.
- Añadidas pruebas automatizadas de las firmas, la eliminación de archivos inválidos y los límites de carga.
- La validación por firma no reemplaza una futura optimización/normalización de imágenes ni análisis antivirus; no se cambió el almacenamiento ni la base de datos.


## Administración de planes y precios (4 dic 2026)

- Añadido un módulo de Superadmin para crear, editar, activar y desactivar planes sin borrar el historial asociado.
- Se pueden configurar nombre, descripción, precio base mensual en CUP, período (mensual, trimestral, semestral, anual o personalizado), duración, descuento y beneficios.
- Las rutas administrativas requieren autenticación y rol `SUPERADMIN`; los datos se validan en el backend.
- Para evitar que un pago pendiente cambie de importe después de haber sido registrado, el sistema bloquea cambios de precio, período, duración o descuento mientras existan suscripciones pendientes para ese plan. La selección de plan y la edición se coordinan mediante bloqueo de fila.
- Los períodos estándar sincronizan y validan su duración (30, 90, 180 o 365 días); solo el período personalizado admite una duración libre.
- La renovación de una suscripción también bloquea la fila del plan mientras prepara el siguiente período, evitando una carrera con la edición administrativa de su precio o duración.
- La creación de una suscripción ahora toma un bloqueo compartido de la fila del plan dentro de su transacción. La lectura pública del plan no usa un bloqueo fuera de una transacción, porque se liberaría inmediatamente y no protegería ninguna operación.
- El validador administrativo rechaza un precio mensual vacío enviado directamente a la API; el precio cero explícito sigue siendo válido para planes gratuitos.
- Añadidas pruebas de validación, protección de rol, consistencia de precio pendiente y controles de interfaz.


## Corrección de zona horaria en reservas (4 dic 2026)

- Las fechas y horas de disponibilidad se almacenan como `DATE` + `TIME` locales. Compararlas directamente con `now()` hacía que PostgreSQL interpretara la hora local según la zona del servidor (habitualmente UTC), lo que podía ocultar horarios válidos o impedir liberar un turno futuro.
- Las comprobaciones de reserva, liberación tras cancelación y avisos de disponibilidad ahora convierten la fecha/hora de Cuba con `AT TIME ZONE 'America/Havana'` antes de compararla con el instante actual.
- Se añadió una prueba estática para asegurar que los tres puntos mantienen esa conversión.
- La distribución del aviso de horario liberado ahora separa la notificación interna del envío push por destinatario. Un fallo de un canal o de un cliente no interrumpe los avisos a los demás.
- La solución asume que los horarios de BeautyFlow corresponden a Cuba; si se habilitan profesionales en otros países, habrá que guardar una zona horaria por perfil y usarla en estas operaciones.


## Corrección de prueba de esquema de planes (5 dic 2026)

- La CI integral encontró que la prueba de precio vacío/plan gratuito importaba `planSchema` y después declaraba otra constante con el mismo nombre para guardar el texto del archivo. En ejecución, el test terminaba llamando `safeParse` sobre el texto en lugar del esquema Zod.
- Renombrada la variable de lectura estática a `planSchemaSource`; las comprobaciones de estructura usan ese texto y la validación funcional invoca el esquema Zod importado.
- El fallo era del test, no del validador de producción. La nueva ejecución de CI debe confirmar la corrección; no se considera aprobada hasta verla finalizar.

- La primera corrección dejó tres aserciones estructurales apuntando todavía al objeto Zod en vez del texto leído; la siguiente ejecución de CI lo detectó. Se corrigieron también esas referencias para que las cuatro comprobaciones estructurales usen `planSchemaSource`, mientras que las llamadas `safeParse` usan el esquema importado. La CI de este último commit es la verificación pendiente.



## Auditoría de rechazos de pagos manuales (5 dic 2026)

- La revisión del ciclo administrativo encontró que la aprobación de pagos ya registraba `PAYMENT_APPROVED`, pero el rechazo solo actualizaba el estado del pago y no dejaba rastro en `audit_logs`.
- Ahora el rechazo registra `PAYMENT_REJECTED` con el identificador del pago, la suscripción asociada, el administrador que realizó la acción y el motivo normalizado (o nulo si no se indicó).
- El registro de auditoría se intenta después de confirmar el cambio de estado y su fallo no revierte ni falsea el rechazo, siguiendo el patrón existente de aprobación.
- Añadida prueba automatizada de la trazabilidad del actor y del motivo. La CI integral anterior pasó; este nuevo cambio debe completar su propia CI antes de considerarse validado.



## Punto de continuación (5 dic 2026)

- La ejecución integral asociada al commit anterior terminó correctamente: [BeautyFlow CI #47563058139](https://github.com/charliebeat03/beautyflow/actions/runs/47563058139). Pasaron compilación backend, typecheck frontend, pruebas unitarias/estáticas, build frontend, aplicación de todas las migraciones PostgreSQL, comprobación de idempotencia y verificación de registro de migraciones.
- También pasó el quality gate independiente del frontend: [#47563058168](https://github.com/charliebeat03/beautyflow/actions/runs/47563058168).
- La CI detectó y permitió corregir dos problemas del propio test de planes: una variable de lectura de archivo ocultaba el esquema Zod y tres aserciones seguían apuntando al objeto incorrecto. La prueba ahora valida estructura desde el texto fuente y comportamiento mediante `planSchema.safeParse`.
- Se añadió trazabilidad de rechazos de pagos manuales: evento `PAYMENT_REJECTED`, actor administrador, pago, suscripción y motivo. Esta revisión ya pasó los dos workflows indicados.
- **Siguiente trabajo:** ampliar pruebas de integración reales para el ciclo de pagos (crear, rechazar, reenviar, aprobar, cancelar y renovar), revisar consistencia de los estados de suscripción cuando existen períodos activos y solicitudes pendientes, y después continuar con QA de perfil/cargas y revisión visual responsive.
- **Límites:** los tests de pagos existentes siguen siendo en gran parte pruebas de invariantes del código; no se han ejecutado todavía escenarios HTTP con cuentas reales ni pruebas visuales en navegador/dispositivos físicos. Las migraciones verificadas se aplicaron solo a la PostgreSQL efímera de CI.
- La PR #1 permanece abierta en borrador. No se integró a `main`, no se desplegó producción y no se modificó la base de datos real.



## Endurecimiento de concurrencia y validación en rechazos de pago (5 dic 2026)

- La revisión del ciclo completo detectó que el rechazo actualizaba el pago con una consulta aislada, mientras la aprobación utilizaba una transacción con bloqueos. Una aprobación y un rechazo simultáneos podían competir por el mismo pago y dejar el resultado sujeto al orden de ejecución.
- `rejectPayment` ahora se ejecuta en transacción y adopta el mismo orden de bloqueo que la aprobación: usuario → suscripción → pago. Antes de actualizar, vuelve a comprobar que la suscripción continúa en `PENDING_PAYMENT` y que el pago continúa en `PENDIENTE`.
- El rechazo conserva la trazabilidad `PAYMENT_REJECTED` posterior al commit. Si el registro de auditoría falla, el cambio de estado no se presenta como revertido.
- Añadido `rejectPaymentSchema`: el motivo es opcional, se recortan espacios, se limita a 500 caracteres y se rechazan tipos incorrectos. El controlador valida el cuerpo antes de llamar al servicio.
- Las pruebas cubren el esquema, la condición de estado y el orden de bloqueo. La migración `010` ya impone un único plan activo por usuario y la `014` un único plan pendiente, restricciones que complementan los bloqueos transaccionales.
- **Verificación pendiente:** la CI debe ejecutar compilación, pruebas y migraciones para este nuevo conjunto de cambios. Estas pruebas estructurales no sustituyen todavía una prueba concurrente HTTP/SQL de dos transacciones reales.

- La primera CI de esta iteración detectó que una aserción antigua esperaba la llamada directa con `razon`; al introducir la validación Zod, el controlador pasa correctamente `parsed.data.razon`. Se actualizó la aserción para comprobar tanto el esquema como el valor validado. No fue un fallo de compilación ni del servicio transaccional; la nueva CI debe confirmar el ajuste del test.


- **Resultado final de esta iteración:** la ejecución [BeautyFlow CI #47566638514](https://github.com/charliebeat03/beautyflow/actions/runs/47566638514) terminó correctamente. Pasaron backend build/typecheck, pruebas unitarias y de seguridad estática, build de producción del frontend y todas las migraciones PostgreSQL, incluida idempotencia y ledger. El quality gate independiente [#47566638513](https://github.com/charliebeat03/beautyflow/actions/runs/47566638513) también pasó.
- La primera ejecución de esta iteración falló únicamente porque una prueba todavía esperaba la firma anterior del controlador; la aserción se actualizó para verificar la llamada con el dato ya validado. La segunda ejecución pasó completa.
- **Próximo paso:** revisar y completar la trazabilidad de cancelaciones y renovaciones, y preparar pruebas transaccionales reales de concurrencia con PostgreSQL para aprobación/rechazo simultáneos. Después continuar con los casos de interfaz de pagos y QA responsive.

## Trazabilidad del ciclo de suscripciones (5 dic 2026)

- La auditoría del ciclo comercial detectó que la aprobación y el rechazo de pagos ya generaban eventos, pero la cancelación y la renovación de suscripciones no dejaban un registro equivalente.
- `cancelSubscription` conserva su transacción y sus bloqueos; después del commit registra `SUBSCRIPTION_CANCELLED` con la suscripción, el plan, el estado anterior y el nuevo estado. Las cancelaciones repetidas o de estados que no admiten cancelación no generan eventos duplicados.
- `renewSubscription` registra `SUBSCRIPTION_RENEWAL_REQUESTED` cuando la renovación queda pendiente de pago y `SUBSCRIPTION_RENEWED` cuando un plan gratuito se renueva inmediatamente. Se incluyen la suscripción resultante, la suscripción de origen, el plan, el estado y el vencimiento.
- Los registros de auditoría se intentan después de confirmar la operación. Un fallo de auditoría queda en logs y no simula que la transacción comercial haya sido revertida.
- Añadidas pruebas de invariantes para los eventos, la distinción entre renovación pagada y gratuita y la idempotencia del registro de cancelación.
- **Verificación pendiente:** ejecutar CI sobre los commits de esta iteración. Las pruebas actuales comprueban invariantes del código; aún no simulan concurrencia real de transacciones PostgreSQL ni flujos HTTP con cuentas reales.
- **Resultado de CI de esta iteración:** [BeautyFlow CI #47568414263](https://github.com/charliebeat03/beautyflow/actions/runs/47568414263) y [frontend quality gate #47568414271](https://github.com/charliebeat03/beautyflow/actions/runs/47568414271) terminaron correctamente sobre el commit `213fa29128272a350b866f6885dc4302e0ab0f88`. Pasaron backend build/typecheck, pruebas unitarias y de seguridad estática, build frontend, migraciones PostgreSQL, idempotencia y ledger de migraciones.
- La CI ejecuta PostgreSQL 16 efímero para migraciones, pero los tests del ciclo de pagos/suscripciones siguen siendo principalmente estructurales. No se debe interpretar este resultado como prueba de concurrencia transaccional real ni como QA visual/device QA.

## Protección de renovaciones pendientes al cancelar (5 dic 2026)

- Una segunda revisión del flujo encontró un caso importante: cuando una suscripción de pago seguía activa y su renovación ya había creado otra suscripción `PENDING_PAYMENT`, cancelar únicamente la suscripción activa dejaba viva la renovación pendiente. Una aprobación posterior podía reactivar el acceso aunque la persona hubiera cancelado.
- La cancelación ahora bloquea primero al usuario y después las filas de suscripción en orden estable, siguiendo el orden de bloqueo usuario → suscripción → pago que utiliza la aprobación/rechazo.
- Si se cancela la suscripción activa, también se cancelan las renovaciones pendientes del mismo usuario y se rechazan sus pagos pendientes dentro de la misma transacción. Si se cancela directamente una renovación pendiente, no se cancela el plan activo que todavía está vigente.
- Se genera un evento `SUBSCRIPTION_CANCELLED` por cada suscripción afectada, identificando la suscripción principal que inició la cancelación y el estado anterior de cada registro.
- Añadida prueba de invariantes para este escenario y para la coordinación de bloqueos. Esta comprobación sigue siendo estructural; falta probar aprobación/cancelación concurrentes con transacciones PostgreSQL reales.
- **Verificación pendiente:** CI del commit que contiene este ajuste. La CI anterior (#47568414263) validó la iteración de auditoría anterior, no este cambio adicional.
- **Resultado de verificación del ajuste:** [BeautyFlow CI #47568708154](https://github.com/charliebeat03/beautyflow/actions/runs/47568708154) y [frontend quality gate #47568708486](https://github.com/charliebeat03/beautyflow/actions/runs/47568708486) pasaron sobre el commit `396447d60cec62586fb733c88a72bb898176b171`. La primera actualización de las pruebas conservaba dos aserciones con la implementación anterior de cancelación; se alinearon con la transacción agrupada y la CI final pasó, incluidas pruebas, build y migraciones.
- La prueba nueva sigue siendo de invariantes estructurales. El siguiente trabajo técnico es preparar una suite de integración que invoque los servicios contra PostgreSQL efímero para reproducir aprobación y cancelación concurrentes; no se debe presentar el test actual como una simulación real de carreras SQL.

## Pruebas de concurrencia de pagos con PostgreSQL real (5 dic 2026)

- Añadida `tests/billing.postgres.integration.test.ts`, que importa y ejecuta los servicios reales de pagos/suscripciones contra PostgreSQL. La suite permanece omitida en la ejecución unitaria ordinaria y se activa explícitamente después de aplicar migraciones.
- Escenario 1: aprobación y rechazo simultáneos del mismo pago. Verifica que solo una operación gana y que el estado del pago coincide con el estado de la suscripción.
- Escenario 2: dos envíos simultáneos para crear un pago de la misma suscripción. Verifica que queda exactamente un pago `PENDIENTE`.
- Escenario 3: aprobación de una renovación y cancelación del plan activo en paralelo. Verifica que el resultado final corresponda a uno de los dos órdenes serializados válidos: cancelación con pago rechazado y ambas suscripciones canceladas, o aprobación con renovación activa y período anterior expirado.
- Añadido `scripts/run-billing-integration.cjs` y el comando `pnpm run test:billing:integration`; la ejecución prepara la variable de activación de forma compatible con Windows y Linux.
- La CI integral ahora ejecuta la suite después de migrar PostgreSQL y comprobar idempotencia, antes de verificar el ledger final.
- **Resultado:** [BeautyFlow CI #47570195711](https://github.com/charliebeat03/beautyflow/actions/runs/47570195711) terminó correctamente. El log confirma `3 tests passed`, las 22 migraciones registradas y las fases de compilación, pruebas unitarias, build frontend e idempotencia aprobadas. También pasó el quality gate del frontend [#47570195694](https://github.com/charliebeat03/beautyflow/actions/runs/47570195694).
- El test de carrera aprueba los dos órdenes de serialización posibles; no afirma que la cancelación siempre gane si la aprobación obtiene primero el bloqueo del usuario. Los tests usan una PostgreSQL efímera de CI, no producción.
- **Siguiente paso:** revisar la pantalla administrativa de pagos y sus estados de carga/error/confirmación; después añadir escenarios de reenvío de pago tras rechazo y de cancelación repetida, y continuar con QA responsive. La revisión visual en dispositivos físicos sigue pendiente.

## Revisión de acciones administrativas de pagos (5 dic 2026)

- La revisión de `AdminOperations` confirmó que la pestaña Pagos sirve como consulta del historial; la cola operativa con aprobación/rechazo está en el panel principal de Superadmin (`Dashboard.tsx`). No se duplicaron acciones en la vista histórica.
- Hallazgo UX corregido: el botón inicial aprobaba de inmediato el pago y activaba el período sin una confirmación intermedia. Ahora el primer paso abre una confirmación explícita que advierte que la aprobación activa la suscripción y pide comprobar importe y referencia antes de confirmar.
- El rechazo conserva su formulario independiente y exige motivo; cancelar la confirmación de aprobación no ejecuta ninguna operación. Se añadieron etiquetas accesibles de grupo y estilos para la explicación.
- Añadidas pruebas estructurales de la secuencia de aprobación, su advertencia y el flujo de rechazo.
- **Resultado:** [BeautyFlow CI #47570386023](https://github.com/charliebeat03/beautyflow/actions/runs/47570386023) y [frontend quality gate #47570385979](https://github.com/charliebeat03/beautyflow/actions/runs/47570385979) pasaron sobre el commit `1c11cf7a085f24f3c4330e05f8b3b6dd24afa5e9`. CI incluye además las tres pruebas de integración PostgreSQL descritas en la sección anterior, así como compilación, pruebas unitarias, build frontend y migraciones.
- **Límite:** no se ha realizado una prueba manual visual en móvil ni una sesión real de navegador con una cuenta Superadmin; la confirmación se verificó por compilación y pruebas automatizadas estructurales.
- **Siguiente trabajo:** probar el flujo de reenvío después de un rechazo, asegurar que la pantalla muestra correctamente el historial y estado del pago, y revisar el contenido de la referencia/justificante que recibe el administrador antes de aprobar. Luego continuar QA responsive y navegación por roles.

## Reintento de pagos rechazados y cancelación idempotente (5 dic 2026)

- La revisión de `PlanSelector.tsx` confirmó que, al rechazar un pago, la suscripción permanece en `PENDING_PAYMENT`, la interfaz vuelve a mostrar el formulario y `createPayment` permite un nuevo intento porque solo bloquea otro pago que siga `PENDIENTE`.
- Mejorada la comunicación: cuando existe un pago rechazado para la suscripción actual y no hay otro pendiente, la pantalla explica que el intento anterior fue rechazado, muestra el motivo guardado por el administrador y permite registrar de nuevo el pago.
- Añadida prueba de interfaz para la advertencia y el camino de reintento.
- Ampliada la suite PostgreSQL con dos casos adicionales: reenvío de pago después de un rechazo (debe conservar un pago `RECHAZADO` y permitir uno nuevo `PENDIENTE`) y repetición de cancelación (debe producir un único evento `SUBSCRIPTION_CANCELLED`).
- **Resultado:** [BeautyFlow CI #47570588981](https://github.com/charliebeat03/beautyflow/actions/runs/47570588981) terminó correctamente sobre el commit `e9753d25a6ae315baf2cd032e4385a2a2264c497`; el log confirma 5 pruebas de integración PostgreSQL aprobadas, compilación, pruebas unitarias, build frontend, migraciones e idempotencia. El quality gate frontend [#47570589136](https://github.com/charliebeat03/beautyflow/actions/runs/47570589136) también pasó.
- La suite cubre ya carreras de aprobación/rechazo, envíos duplicados, aprobación/cancelación, reintento tras rechazo y auditoría de cancelación repetida. Continúa siendo una base temporal PostgreSQL 16 en CI, no producción.
- **Siguiente trabajo:** inspeccionar la información que ve el Superadmin para verificar un pago (incluido el uso de referencia/comprobante), y después continuar con QA responsive de panel administrativo y suscripción. No se ha hecho todavía una prueba manual en navegador o dispositivo físico.

## Precisión de la referencia de pago (5 dic 2026)

- La inspección del formulario de suscripción y de la cola administrativa confirmó que el campo actual almacena texto (número de transferencia/referencia), no una imagen o archivo de comprobante. El panel Superadmin muestra esa referencia textual.
- Corregido el rótulo `Referencia o comprobante (opcional)` por `Referencia de pago (opcional)` para no sugerir una carga de archivos que todavía no existe. Se conserva el límite de 120 caracteres y la visualización de la referencia en la cola administrativa.
- Añadida prueba de regresión para el texto del campo. No se añadió una columna ni almacenamiento de imágenes de comprobantes: eso requeriría diseñar el flujo de carga, privacidad, retención y acceso administrativo, y debe tratarse como una funcionalidad separada.
- **Verificación:** la CI integral anterior [#47570588981](https://github.com/charliebeat03/beautyflow/actions/runs/47570588981) validó los cinco escenarios PostgreSQL y la interfaz administrativa de confirmación/rechazo; el nuevo ajuste de texto y su prueba quedan sujetos a la CI del commit actual.
- **Siguiente trabajo:** revisar si el negocio realmente necesita adjuntar imágenes de comprobantes o si la referencia textual es suficiente para la beta. No se implementará almacenamiento de comprobantes sin definir permisos, tamaño/formato, borrado y privacidad.
