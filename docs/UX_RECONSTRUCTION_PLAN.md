# BeautyFlow · Plan maestro de reconstrucción UX/UI

**Estado:** planificación aprobada para ejecución técnica  
**Rama de trabajo:** `redesign/ui-reconstruction`  
**Diseño Figma:** https://www.figma.com/design/LW59ytpLJ4VYWFsvUU42kB  
**Alcance:** reconstrucción integral del frontend, sin sustituir backend, PostgreSQL ni reglas de negocio.

---

## 1. Diagnóstico inicial basado en el repositorio

Fuentes revisadas: `README.md`, `DEEP_AUDIT_3.md`, `docs/project_context.md`, `docs/ui_ux.md`, `docs/theme_system.md`, `docs/api_spec.md`, `docs/database.md`, `docs/architecture.md`, `docs/skills.md`, `DESIGN_IMPLEMENTATION_STATUS.md`, `frontend/src/App.tsx`, `frontend/src/main.tsx`, `frontend/src/pages/Home.tsx`, `frontend/src/styles.css` y `frontend/src/theme/tokens.ts`.

### Hallazgos confirmados

1. BeautyFlow es una plataforma SaaS de servicios de belleza, inicialmente para manicuristas independientes en Cuba y preparada para ampliar categorías.
2. El visitante puede explorar perfiles, servicios, catálogos, precios y valoraciones sin registrarse.
3. Los roles documentados son visitante, cliente, profesional, tester y superadmin.
4. La reserva es el núcleo funcional. La disponibilidad y la integridad de las reservas pertenecen al backend/PostgreSQL, nunca al frontend.
5. La documentación define experiencia mobile-first desde 360 px, modos claro/oscuro, navegación adaptada por rol, WCAG AA, PWA, skeletons, estados vacíos y estados de error.
6. El CSS actual usa Inter y una composición de escritorio con sidebar, contenido y panel derecho. La vista pública móvil y la vista de escritorio siguen composiciones distintas. La reconstrucción debe eliminar la dependencia de un layout de escritorio comprimido para móvil.
7. `App.tsx` usa rutas por hash y selecciona páginas por nombre. La nueva arquitectura debe conservar rutas compatibles durante la migración y evitar regresiones de deep links.
8. El sistema de tema y las preferencias deben seguir la jerarquía definida: elección manual > sistema operativo > horario local automático (claro 07:00–20:59, oscuro 21:00–06:59). La preferencia explícita nunca debe ser sobrescrita por la automatización.

### Riesgos a evitar

- No modificar ni recrear tablas, migraciones, políticas, credenciales o datos de Supabase.
- No reemplazar la API ni cambiar contratos de respuesta sin una necesidad demostrada.
- No introducir datos demo/ficticios en producción.
- No exponer información interna de beneficios especiales a clientes o profesionales.
- No calcular disponibilidad definitiva en el navegador.
- No reordenar citas cuando se cancela una reserva.
- No introducir dependencias pesadas o innecesarias para el equipo de desarrollo.

---

## 2. Visión del producto y principios UX

BeautyFlow complementa WhatsApp, no lo sustituye. La plataforma organiza la visibilidad profesional, los servicios, los catálogos, las reservas y la agenda; WhatsApp continúa siendo un canal principal de contacto.

Principios:
- Premium, profesional, cálido y confiable; estética editorial de belleza con lenguaje visual SaaS.
- Minimalismo útil: jerarquía clara, espacio visual intencional y pocas decisiones simultáneas.
- Fotografía real/editorial como protagonista, sin saturar de gradientes, brillos o adornos.
- Una identidad consistente entre web pública, cliente, profesional y administración.
- Mobile-first real, no una versión de escritorio encogida.
- Responsive progresivo: 360/375/390/430 px, tablet y escritorio 1280/1440 px.
- Controles táctiles de al menos 44×44 px, foco visible, contraste WCAG AA y formularios etiquetados.
- Estados de carga, vacío, error, éxito, desconexión y permisos insuficientes diseñados, no improvisados.
- Light, Dark y System con transiciones suaves y persistencia.
- Animaciones discretas, respetando `prefers-reduced-motion`.

## 3. Sistema visual propuesto

### Dirección creativa

**Editorial Beauty-Tech / Soft Premium.** Una mezcla de elegancia de estudio de belleza y claridad de producto digital. Superficies cálidas, tipografía limpia, imágenes cuidadas, tarjetas sobrias, bordes suaves y acentos rosa/plum/champagne.

### Paleta inicial de trabajo

La paleta final se formalizará como tokens y se contrastará antes de implementar:
- Rose primario: `#C96E8E`
- Plum profundo: `#493747`
- Fondo cálido: `#FBF8F6`
- Superficie: `#FFFFFF`
- Champagne: `#C7A77A`
- Texto: `#302631`
- Texto secundario: `#817783`
- Éxito: `#4E9A79`

La paleta existente documentada en `docs/theme_system.md` se conserva como referencia de compatibilidad; la propuesta visual se validará antes de sustituir tokens. Todos los estados semánticos tendrán variantes accesibles en ambos temas.

### Tipografía e iconografía

- Tipografía detectada en CSS actual: Inter. Se mantiene inicialmente para evitar saltos de legibilidad.
- Iconos: SVG/Lucide consistentes, con tamaños y grosores normalizados; no emojis como iconos de navegación.
- Logotipo: nuevo símbolo vectorial editable y wordmark consistente.
- Favicon: exportación del símbolo simplificado en 16, 32, 48 y 180 px, más iconos PWA cuando se valide el master.
- Hero: fotografía editorial propia, responsive y con punto focal controlado para móvil y escritorio.

---

## 4. Roles, permisos y mapa funcional

### Visitante
- Inicio / landing.
- Búsqueda y directorio.
- Filtros por provincia, municipio, categoría y criterios de ordenación disponibles.
- Perfil público de profesional.
- Servicios y precios de referencia.
- Catálogo de trabajos.
- Valoraciones.
- Acceso a registro e inicio de sesión.
- CTA de contacto WhatsApp y reserva.

### Cliente
- Inicio personal.
- Favoritos.
- Mis reservas: próximas, historial y canceladas.
- Detalle de reserva y cancelación permitida.
- Flujo de reserva: servicio → fecha → horario → notas/foto opcional → confirmación.
- Centro de notificaciones.
- Perfil y preferencias.
- Apariencia: claro, oscuro, sistema.
- Instalación PWA cuando esté disponible.

### Profesional
- Dashboard con reservas de hoy, próximos compromisos, ingresos, nuevas clientas, valoración y estado del plan.
- Calendario en vistas día, semana y mes.
- Agenda y detalle de cada reserva.
- Confirmar, completar y cancelar reservas según permisos/estados.
- Disponibilidad semanal, excepciones, bloqueo de día y bloqueo de hora.
- Servicios: crear, editar, activar/desactivar, precio y duración.
- Catálogo: publicar, editar, ordenar y eliminar trabajos/imágenes.
- Clientes y su historial permitido.
- Valoraciones.
- Perfil profesional: portada, foto, negocio, descripción, WhatsApp, ubicación, categoría y publicación.
- Compartir perfil público.
- Suscripción y pagos manuales según las capacidades existentes.
- Notificaciones.
- Configuración y apariencia.

### Tester
- Experiencia correspondiente al rol base.
- Acceso a funcionalidades beta habilitadas por feature flags.
- Canal para feedback y reporte de incidencias.
- No se convierte automáticamente en administrador.

### Superadmin
- Dashboard de métricas globales.
- Usuarios y estado de cuentas.
- Profesionales y publicación/suspensión.
- Pagos manuales pendientes y aprobación/rechazo.
- Suscripciones y vencimientos.
- Planes y precios.
- Beneficios especiales (TESTER, PROMOCIONAL, INVITADO, EXENTO_PAGO), solo visibles aquí.
- Feature Flags.
- Auditoría.
- Feedback de testers.
- Estadísticas y filtros.
- Confirmaciones para operaciones sensibles y trazabilidad.

---

## 5. Inventario de pantallas a diseñar e implementar

### A. Acceso y cuenta
1. Inicio de sesión.
2. Registro.
3. Recuperación/restablecimiento si la API actual lo soporta.
4. Verificación de correo si el backend lo exige.
5. Estados de sesión expirada y acceso denegado.

### B. Experiencia pública
6. Landing desktop.
7. Inicio móvil.
8. Directorio/búsqueda.
9. Resultados y filtros.
10. Perfil público profesional.
11. Detalle de servicio.
12. Catálogo / galería y detalle de trabajo.
13. Valoraciones.
14. CTA de WhatsApp y reserva.

### C. Cliente
15. Inicio cliente.
16. Favoritos.
17. Mis reservas (próximas, historial, canceladas).
18. Detalle de reserva.
19. Flujo completo de reserva.
20. Centro de notificaciones.
21. Perfil y preferencias.
22. Apariencia/tema.

### D. Profesional
23. Dashboard desktop.
24. Dashboard móvil.
25. Calendario día.
26. Calendario semana.
27. Calendario mes.
28. Detalle y gestión de reserva.
29. Configuración de disponibilidad.
30. Bloqueo de día/hora.
31. Gestión de servicios (lista, crear/editar, estado vacío).
32. Gestión de catálogo (grid, editor, carga de imágenes).
33. Gestión de clientes.
34. Valoraciones.
35. Perfil profesional (vista pública y edición).
36. Suscripción, planes, estado y pagos.
37. Centro de notificaciones.
38. Configuración y tema.

### E. Superadmin
39. Dashboard global.
40. Usuarios.
41. Profesionales.
42. Pagos pendientes y detalle.
43. Suscripciones.
44. Planes y precios.
45. Beneficios especiales.
46. Feature Flags.
47. Auditoría.
48. Feedback de testers.
49. Detalles, filtros, confirmaciones y estados vacíos/errores.

Cada pantalla tendrá al menos una definición desktop y una móvil cuando el patrón cambie. No todas requieren dos diseños si el contenido se adapta sin perder usabilidad.

---

## 6. Arquitectura frontend objetivo

Se hará una migración incremental a una estructura modular por dominio, manteniendo React + TypeScript + Vite y el cliente API actual mientras se verifica cada contrato.

Estructura objetivo orientativa:
```
frontend/src/
  app/
    App.tsx
    router/
    providers/
    layouts/
  assets/
    brand/
    hero/
    illustrations/
  components/
    ui/
    feedback/
    navigation/
    forms/
    data-display/
  features/
    auth/
    discovery/
    professional-profile/
    booking/
    reservations/
    availability/
    services/
    catalog/
    favorites/
    reviews/
    notifications/
    subscription/
    admin/
    tester/
    settings/
  hooks/
  lib/
  theme/
  styles/
```

Reglas:
- Separar layouts público, cliente, profesional y superadmin.
- Navegación adaptativa: sidebar/drawer en escritorio y bottom navigation o navegación compacta en móvil según rol.
- Componentes reutilizables con variantes explícitas.
- Formularios con validación, errores por campo, prevención de doble envío y feedback.
- Estado de servidor separado del estado local de UI.
- Evitar cargar paneles o módulos que el rol no puede consultar.
- Rutas y componentes con límites de error y loading boundaries.
- Accesibilidad por teclado y lector de pantalla.
- Carga diferida de áreas pesadas cuando aporte valor.

---

## 7. Contratos y reglas de negocio que deben preservarse

### Reservas y disponibilidad
- PostgreSQL es la fuente de verdad.
- El frontend puede mostrar horarios recibidos, pero no garantizar disponibilidad.
- El backend debe resolver concurrencia y evitar dobles reservas.
- Mostrar un mensaje claro si el horario se ocupa entre selección y confirmación.
- La cancelación devuelve el horario correspondiente a disponibilidad sin mover otras citas.
- La interfaz debe reflejar cambios por realtime/polling y no mostrar disponibilidad obsoleta.

### Perfil y catálogo
- Visitantes pueden consultar perfiles y catálogos sin cuenta.
- Servicios incluyen precio base, descripción y duración.
- Catálogo incluye imágenes, título, descripción y precio de referencia.
- Ubicación prioriza provincia y municipio.
- WhatsApp sigue siendo un canal de contacto.

### Suscripciones y beneficios
- Periodicidades: mensual, trimestral, semestral y anual.
- Pagos manuales y aprobación según flujos existentes.
- Beneficios especiales y flags nunca se exponen a perfiles no autorizados.
- No eliminar auditoría, suscripciones, feature flags ni beneficios especiales.

### Seguridad y API
- Mantener JWT en cookies HttpOnly y refresh token conforme a implementación existente.
- No guardar secretos ni tokens sensibles en localStorage.
- Respetar CORS, permisos y validación del backend.
- Las rutas administrativas deben estar protegidas en backend y frontend.
- Los contratos actuales de `/api/v1` se documentarán por módulo antes de conectar cada pantalla.

---

## 8. Diseño responsive y comportamiento por dispositivo

Breakpoints de trabajo (ajustables al contenido):
- Móvil compacto: 360–389 px.
- Móvil estándar: 390–767 px.
- Tablet: 768–1023 px.
- Escritorio: 1024–1439 px.
- Escritorio amplio: 1440 px o más.

Criterios:
- Sin scroll horizontal involuntario.
- Sin columnas de escritorio comprimidas en móvil.
- En móvil, navegación accesible con una mano y áreas táctiles amplias.
- En escritorio, aprovechar el espacio sin dejar columnas laterales vacías o paneles que empujen el contenido.
- Calendario con patrón específico para móvil (agenda/lista y navegación temporal compacta), no una tabla ilegible.
- Tablas administrativas con alternativa de tarjetas/listas en móvil.
- Modales se convierten en bottom sheets o pantallas completas cuando sea necesario.
- Hero, imágenes y tipografía con composición específica por breakpoint.

---

## 9. Estados y componentes globales obligatorios

- Skeletons para páginas, tarjetas, tablas y calendario.
- Empty states con explicación y acción siguiente.
- Error states con reintento y mensaje entendible.
- Toasts para éxito, error e información.
- Centro de notificaciones persistente.
- Confirmación de acciones destructivas.
- Formularios con validación y mensajes por campo.
- Estados disabled/loading/success de botones.
- Indicadores de conexión/realtime cuando aplique.
- Paginación o carga progresiva donde el volumen lo requiera.
- Componentes accesibles: diálogo, menú, tabs, select, date picker, tooltip y navegación.

---

## 10. Fases de ingeniería y criterios de salida

### Fase 0 · Descubrimiento y trazabilidad
- Inventariar rutas, componentes, servicios API, modelos y permisos.
- Identificar código reutilizable y código que debe sustituirse.
- Crear matriz pantalla → endpoint → rol → estado.
- Resultado: inventario validado y lista de dependencias.

### Fase 1 · Diseño en Figma
- Sistema de marca, color, tipografía, iconografía y componentes.
- Landing desktop y móvil.
- Cliente y flujo de reserva.
- Profesional desktop/móvil y módulos operativos.
- Superadmin y vistas de control.
- Variantes Light/Dark y estados.
- Resultado: pantallas editables aprobadas antes de su implementación.

### Fase 2 · Fundaciones frontend
- Tokens CSS, tema global y persistencia.
- Tipografía, iconos, botones, inputs, tarjetas, tablas, modales, toasts y skeletons.
- Layouts independientes por rol.
- Router con rutas protegidas.
- Resultado: sistema visual y navegación consistentes.

### Fase 3 · Experiencia pública y autenticación
- Landing, directorio, búsqueda, perfil público, servicios, catálogo, reseñas.
- Registro/login y estados de sesión.
- Resultado: visitante puede explorar y comenzar reserva.

### Fase 4 · Cliente y reservas
- Favoritos, reservas, detalle, flujo de reserva y notificaciones.
- Manejo de concurrencia, cancelación y actualización de disponibilidad desde backend.
- Resultado: flujo de reserva funcional de extremo a extremo.

### Fase 5 · Estudio profesional
- Dashboard, agenda, calendario, disponibilidad, servicios, catálogo, clientes, perfil, reseñas y suscripción.
- Resultado: profesional gestiona el negocio desde móvil y escritorio.

### Fase 6 · Superadmin y tester
- Panel global, usuarios, profesionales, pagos, suscripciones, planes, beneficios, flags, auditoría y feedback.
- Resultado: operaciones administrativas seguras y auditables.

### Fase 7 · QA y estabilización
- Typecheck, build, pruebas unitarias/integración existentes.
- Pruebas de rutas, roles y permisos.
- Responsive real en 360, 390, 768, 1024, 1280 y 1440 px.
- Light/Dark/System y cambios de preferencia.
- Teclado, foco, contraste y reduced motion.
- Pruebas E2E de reserva, cancelación, pagos y notificaciones cuando el entorno permita.
- Resultado: cero errores bloqueantes, sin regresiones funcionales conocidas y despliegue de preview verificado.

---

## 11. Matriz mínima de aceptación

| Área | Criterio de aceptación |
|---|---|
| Inicio público | Carga completa, Hero correcto, búsqueda y categorías usables en móvil y desktop |
| Responsive | No depende de modo escritorio del navegador; sin desbordamientos desde 360 px |
| Navegación | Rutas coherentes, regreso correcto, estado activo y navegación por rol |
| Auth | Login/registro con feedback, sesión persistente y expiración manejada |
| Reservas | No duplica horarios; error de conflicto claro; cancelación no desplaza otras citas |
| Profesional | Agenda, disponibilidad, servicios y catálogo gestionables |
| Cliente | Favoritos, historial, cancelaciones y notificaciones visibles |
| Admin | Acciones protegidas y auditadas; beneficios solo para superadmin |
| Temas | Light/Dark/System en todas las áreas y persistencia correcta |
| Accesibilidad | Foco, etiquetas, contraste AA y controles táctiles |
| Rendimiento | Imágenes optimizadas, carga diferida y sin dependencias innecesarias |
| Calidad | Typecheck/build correctos y flujos críticos verificados |

---

## 12. Política de cambios y despliegue

- Todo el trabajo se realizará en `redesign/ui-reconstruction`.
- No se integra en `main` ni se publica producción hasta completar la revisión y pruebas.
- No se elimina código antiguo hasta que sus rutas, contratos y dependencias hayan sido migrados.
- No se modifica backend, esquema PostgreSQL, migraciones ni configuración de Supabase salvo que una incompatibilidad real lo exija y se apruebe como tarea separada.
- Cada fase debe cerrar con documentación, pruebas y commits pequeños.
- Los datos de demostración solo se permiten en previews claramente controladas; nunca se mezclan con datos reales en producción.

## 13. Estado inicial

- [x] Revisión inicial de documentos de producto, UI, tema, API, base de datos y auditoría.
- [x] Confirmación de stack y rutas actuales.
- [x] Archivo de Figma creado.
- [x] Dirección inicial de símbolo de marca y Hero generados.
- [x] Primeras pantallas editables: foundations, landing desktop, home móvil, reservas cliente, flujo de reserva, dashboard profesional y overview superadmin.
- [ ] Completar el inventario de todas las pantallas y variantes.
- [ ] Validar visualmente todas las composiciones.
- [ ] Aprobar foundations y pantallas antes de implementar los módulos.
- [ ] Implementar y verificar fase por fase.
