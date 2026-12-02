# BeautyFlow · Cobertura de diseño Figma

Archivo: https://www.figma.com/design/LW59ytpLJ4VYWFsvUU42kB  
Rama de implementación prevista: `redesign/ui-reconstruction`

## Organización del archivo

El plan Starter de Figma permite un máximo de tres páginas por archivo. Se organizaron las primeras vistas en tres páginas:

- `00 · Brand & public`
- `01 · Client experience`
- `02 · Professional & admin`

## Pantallas ya creadas

| Pantalla | Vista | Node ID | Estado |
|---|---|---:|---|
| Foundations / marca / paleta / tipografía | Base | `3:4` | Creada |
| Landing pública | Desktop 1280 | `3:53` | Creada |
| Inicio público | Mobile 390 | `3:120` | Creada |
| Mis reservas | Mobile 390 | `3:163` | Creada |
| Flujo de reserva | Mobile 390 | `3:204` | Creada |
| Dashboard profesional | Desktop 1360 | `3:242` | Creada |
| Dashboard superadmin | Desktop 1360 | `3:331` | Creada |

## Assets iniciales

- Símbolo vectorial de BeautyFlow: node `1:2`.
- Fotografía editorial para Hero: node `1:8`.
- Familia tipográfica verificada en el CSS actual: Inter.

## Pantallas pendientes de diseñar antes de implementar su código

### Público y autenticación
- Directorio, resultados, filtros y búsqueda sin resultados.
- Perfil público completo, servicios, galería, reseñas y detalle de trabajo.
- Login, registro, recuperación si existe soporte en API y estados de sesión.

### Cliente
- Inicio, favoritos, historial, detalle de reserva, cancelación y notificaciones.
- Perfil, preferencias y selección de tema.
- Estados de error, carga, vacío y conflicto de horario.

### Profesional
- Dashboard móvil.
- Calendario día/semana/mes en escritorio y patrón de agenda en móvil.
- Detalle/gestión de reserva, configuración semanal y bloqueos.
- Gestión de servicios, editor de servicios y estados vacíos.
- Catálogo, editor de publicación y carga de imágenes.
- Clientes, valoraciones, perfil y edición.
- Suscripción, pagos manuales, notificaciones y configuración.

### Superadmin y tester
- Usuarios, profesionales, pagos pendientes/detalle, suscripciones y planes.
- Beneficios especiales, feature flags, auditoría y feedback.
- Detalles, filtros, confirmaciones, permisos y estados vacíos.
- Vistas responsive de las operaciones críticas.

## Nota de bloqueo

Durante la construcción inicial se alcanzó el límite de llamadas de herramientas Figma disponible en el plan Starter. Las siete pantallas enumeradas sí se guardaron en el archivo. Las vistas pendientes deben completarse en Figma antes de comenzar la implementación de sus módulos. No se declara aprobado el sistema visual hasta revisar las composiciones y completar las variantes necesarias.


## Alternativa aplicada por límite de Figma

No se ampliará el plan ni se detendrá el proyecto. Las pantallas restantes se están especificando mediante blueprints responsivos versionados en el repositorio y se implementan directamente como componentes React reutilizables. Esto mantiene la trazabilidad diseño → componente → pantalla y permite continuar sin consumir más llamadas de Figma.

Blueprint completo: `docs/SCREEN_BLUEPRINTS.md`.

## Estado actualizado

- [x] Siete pantallas iniciales editables en Figma.
- [x] Blueprints responsive de público, auth, cliente, profesional y superadmin.
- [x] Sistema de tokens y componentes comunes iniciales en código.
- [x] Shell responsive, directorio, perfil público, reservas, servicios, catálogo y operaciones admin iniciados.
- [ ] Completar calendario/availability, suscripciones, notificaciones, edición de perfil y resto de módulos.
- [ ] Ejecutar y aprobar typecheck + build.
- [ ] QA visual en dispositivos y revisión final de marca/hero.
