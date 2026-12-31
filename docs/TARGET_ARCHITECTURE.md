# BeautyFlow — Arquitectura objetivo

**Estado:** definida en la Etapa 1, Fase 1  
**Base observada:** rama `redesign/ui-reconstruction`, commit `eb076b6`  
**Principio rector:** evolucionar la arquitectura existente; no introducir complejidad sin un requisito medible.

## 1. Decisiones arquitectónicas

| Área | Decisión objetivo | Justificación |
|---|---|---|
| Estilo de arquitectura | Monolito modular | El tamaño y la etapa del producto no justifican microservicios |
| Repositorio | Monorepo | Frontend, backend, migraciones y contratos evolucionan coordinados |
| Frontend | React + TypeScript + Vite | Es el stack real y ya existe una reconstrucción considerable |
| Backend | Node.js + Express + TypeScript | Es el stack real, con módulos y servicios existentes |
| Persistencia | PostgreSQL | Fuente de verdad transaccional |
| Acceso SQL | `pg` con consultas parametrizadas y servicios/repositorios por dominio | Evita una migración de ORM innecesaria y conserva control de transacciones |
| Plataforma DB | Supabase PostgreSQL | Hosting gestionado y servicios complementarios |
| Archivos | Supabase Storage o almacenamiento S3-compatible persistente | Evitar filesystem efímero de Render |
| Tiempo real | Socket.IO existente | Evita mantener dos canales realtime equivalentes en MVP |
| PWA | Web App Manifest + Service Worker | Instalación y experiencia móvil |
| Despliegue observado | Render para web/API, Supabase para PostgreSQL | Mantener mientras se verifique disponibilidad y coste |
| Contratos | REST versionada bajo `/api/v1` | Compatibilidad y documentación |
| Validación | Zod en frontera HTTP y validaciones SQL | Reutilizar el patrón ya existente |

No se adopta Prisma, microservicios, Redis, React Query, Zustand, React Router ni una librería UI de forma automática. Cada incorporación deberá pasar una decisión técnica con beneficio, coste, tamaño, accesibilidad y estrategia de migración.

## 2. Vista de contexto

```mermaid
flowchart LR
  V[Visitante / Cliente] --> FE[React PWA]
  P[Profesional] --> FE
  A[Superadmin / Tester] --> FE
  FE -->|HTTPS REST /api/v1| API[Express modular]
  FE <-->|Socket.IO autenticado| API
  API --> DB[(PostgreSQL / Supabase)]
  API --> ST[(Supabase Storage)]
  API --> PUSH[Web Push]
  API --> WA[WhatsApp externo]
```

- El frontend es una interfaz no confiable: no decide permisos ni disponibilidad.
- Express autentica y autoriza cada petición protegida.
- PostgreSQL garantiza integridad, transacciones y concurrencia.
- Storage guarda objetos persistentes; las referencias se asocian a recursos y tenant.
- WhatsApp es canal externo de comunicación, no un subsistema que BeautyFlow deba reemplazar.

## 3. Organización de frontend

Se conservará React/Vite y se evolucionará hacia módulos por dominio, con capas claras:

```text
frontend/src/
  app/             # bootstrap, provider tree, route resolver
  routes/          # definición de rutas y metadatos de acceso
  layouts/         # public, client, professional, admin, auth
  modules/
    auth/
    directory/
    profiles/
    services/
    catalog/
    availability/
    reservations/
    favorites/
    ratings/
    notifications/
    subscriptions/
    payments/
    admin/
    testers/
  components/
    ui/            # primitives y componentes compartidos
    feedback/      # toast, dialogs, state panels
  api/             # cliente HTTP y contratos
  hooks/
  theme/           # tokens, themes, surfaces, motion
  assets/
  test/
```

La migración será gradual. No se hará una reescritura completa de todas las páginas a la vez si pueden mantenerse contratos y comportamiento. Se establecerá un router consistente (React Router o solución equivalente) solo si la evaluación de fase 4 confirma que reduce errores de rutas, deep links y guards.

### Estado
- Estado remoto: un único cliente API con caché, invalidación, cancelación y manejo de errores. Se elegirá la librería en fase 4 tras evaluar peso y complejidad.
- Estado local de interfaz: React state/context cuando baste; store global solo para estado realmente compartido.
- Sesión: derivada de API y cookie; no persistir JWT/refresh token en localStorage.
- Las rutas protegidas controlan UX, nunca sustituyen backend authorization.

## 4. Organización de backend

```text
backend/src/
  app.ts
  index.ts
  routes/
  modules/ (evolución gradual desde controllers/services/schemas)
    auth/
    users/
    professionals/
    directory/
    services/
    catalog/
    availability/
    reservations/
    favorites/
    ratings/
    notifications/
    subscriptions/
    payments/
    admin/
    testers/
    media/
    audit/
  middleware/
  db/
  lib/
  types/
```

Cada módulo debe mantener:
- Router: mapea HTTP y middleware.
- Controller: transforma request/response; no contiene SQL complejo.
- Schema: valida inputs.
- Service: reglas de negocio y transacciones.
- Repository/query layer: SQL parametrizado, joins y límites de tenant.
- Tests: unitarios, integración y autorización.

Los controladores no deben recibir un `perfil_id` del cliente y confiar en él: deben derivarlo del usuario autenticado o verificar explícitamente ownership.

## 5. Modelo multi-negocio

### Tenant actual del MVP
El recurso raíz de negocio es `perfiles_profesionales.id`. La migración 003 limita a un perfil por usuario mediante índice único sobre `usuario_id`. Las entidades de negocio actuales usan `perfil_id` como ámbito: servicios, disponibilidad, catálogo, reservas, valoraciones y beneficios.

### Decisión para la etapa actual
- Mantener `perfiles_profesionales` como tenant root del MVP.
- El usuario autenticado obtiene su `perfil_id` desde la base de datos, no desde el body.
- Todas las lecturas y escrituras de recursos profesionales deben incluir ámbito de perfil/tenant.
- Para relaciones entre tablas del mismo tenant se preferirán claves foráneas compuestas (`resource_id, perfil_id`) cuando aporten integridad.
- Las operaciones superadmin deben ser explícitas y auditadas.
- Los recursos del cliente (favoritos, reservas propias, pagos, notificaciones) se autorizan por ownership de usuario y, cuando corresponda, se verifica su relación con el perfil/tenant.

### Evolución futura
Si se requiere que varias profesionales, sucursales o equipos trabajen bajo un mismo negocio, se añadirá una entidad explícita `negocios` y una tabla de membresías con roles por negocio. No se simulará ese modelo reutilizando un perfil individual. Esta expansión requerirá migración y plan de datos propio.

## 6. Reservas y disponibilidad

- PostgreSQL es la autoridad sobre disponibilidad.
- La creación de reserva y el cambio de estado del slot son una única transacción.
- Bloqueo de fila con `FOR UPDATE` y restricciones de unicidad/exclusión protegen frente a carreras.
- Las cancelaciones son idempotentes.
- No se mueve ninguna reserva existente al cancelar otra.
- El huso horario de negocio para la operación inicial es `America/Havana`; las fechas deben almacenarse/interpretarse de forma explícita.
- La interfaz puede refrescar disponibilidad y recibir eventos, pero el servidor revalida siempre al confirmar.

## 7. Suscripciones y pagos

- Las reglas de precio se calculan en backend.
- El cliente no determina el monto definitivo.
- Un pago manual queda pendiente hasta que SUPERADMIN lo apruebe o rechace.
- Pago y suscripción cambian en transacción consistente.
- Debe existir idempotencia para doble clic, reintentos y solicitudes simultáneas.
- Los estados y transiciones se documentan como máquina de estados.
- Los beneficios especiales son datos internos y nunca se exponen a clientes/visitantes.

## 8. Autenticación y autorización

### Modelo actual a preservar y revisar
- Contraseña con bcryptjs.
- Access JWT de corta duración.
- Refresh token rotativo, guardado como hash.
- Cookie HttpOnly.
- Validación de usuario activo en cada autenticación.
- Roles: SUPERADMIN, PROFESIONAL, CLIENTE, TESTER.
- Comprobación de ownership en operaciones por perfil.

### Requisitos objetivo
- Un único middleware de autenticación con errores normalizados.
- Guards reutilizables por rol y capacidad.
- Ownership/tenant checks a nivel de servicio/repositorio.
- CSRF/origin protection para endpoints autenticados por cookie.
- CORS allowlist estricta.
- Rate limiting por endpoint, identidad e IP.
- CSP y cabeceras de seguridad.
- Rotación/revocación y límites de sesión.
- Logs sin tokens, contraseñas, referencias privadas ni PII innecesaria.
- Tests negativos para IDOR/BOLA, escalada de rol y acceso cruzado.

## 9. PostgreSQL, RLS y credenciales

El sistema usa JWT propio y conexión directa con `pg`; no usa Supabase Auth como identidad de aplicación. Por tanto, no se pueden escribir políticas RLS basadas en `auth.uid()` suponiendo que el JWT propio se interpreta automáticamente por Supabase.

La migración 020 habilita RLS en tablas públicas, pero no crea políticas. La efectividad real depende del rol que usa `DATABASE_URL` y de los grants de la Data API.

### Decisión de diseño para fase 2/12
- Verificar rol efectivo de conexión y grants.
- Mantener la Data API no expuesta a anon/authenticated salvo necesidad explícita.
- No permitir acceso de clientes directamente a tablas sensibles.
- Evaluar un rol de aplicación dedicado con `NOBYPASSRLS` y políticas por tenant.
- Si se implementa RLS con JWT propio, establecer el contexto de usuario de forma segura dentro de transacciones (`SET LOCAL` de una variable de sesión no controlable por el cliente) y garantizar que cada consulta sensible corre dentro de ese contexto.
- No añadir `SECURITY DEFINER` como atajo para errores de permisos.
- No exponer service_role ni credenciales de base de datos al frontend.
- Probar que los permisos se comportan igual en pool, transacciones y conexiones concurrentes.

La elección exacta de implementación de RLS se confirma tras consultar el esquema y rol vivo, no mediante suposiciones.

## 10. Migraciones y despliegues

- Toda modificación de esquema debe tener archivo de migración versionado.
- Revisar compatibilidad hacia atrás y orden de despliegue.
- Evitar migraciones destructivas.
- Ejecutar migraciones en entorno de prueba antes de producción.
- Evaluar mover la aplicación de migraciones fuera del arranque web.
- Usar advisory lock para impedir ejecución simultánea de migraciones.
- Preparar backup/restore y procedimiento de rollback lógico.
- Los deploys de planificación no deben activar Render porque Render apunta a `main`.

## 11. Observabilidad y fallos

- Logs estructurados con request ID.
- Métricas de errores y latencia por módulo.
- Health check de API y comprobación de DB separada.
- No incluir secretos ni payloads sensibles en logs.
- Errores de Push/Socket no revierten transacciones principales.
- Timeouts y manejo de fallos en proveedor externo.
- Monitoreo de almacenamiento, errores de DB y jobs de expiración de suscripción.

## 12. Compatibilidad y costes

- Prioridad a servicios gratuitos o de coste cero cuando sean viables.
- No añadir Redis, CDN premium, microservicios ni servicios de pago sin necesidad demostrada y aprobación del propietario.
- La app debe ser usable con conexión móvil lenta.
- Las capacidades visuales avanzadas deben degradarse con fallback.
- Los dispositivos modestos reciben una experiencia funcional sin blur pesado ni animaciones continuas.
