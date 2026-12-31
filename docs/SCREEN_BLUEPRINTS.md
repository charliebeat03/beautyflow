# BeautyFlow · Blueprints de pantallas (alternativa a Figma)

Este documento sustituye temporalmente las llamadas de diseño pendientes de Figma. No es una lista de ideas: define la composición, jerarquía, componentes y estados que deben convertirse en pantallas React. Las siete composiciones iniciales continúan en el archivo Figma.

## Reglas globales

- Ancho mínimo soportado: 360 px.
- Móvil: cabecera compacta, contenido de una columna, navegación inferior, acciones importantes accesibles con pulgar.
- Escritorio: sidebar fija de 232 px, contenido fluido, sin paneles laterales vacíos; paneles secundarios solo si contienen información útil.
- Tablet: navegación compacta, contenido de una columna o dos según el ancho.
- Contenedor de contenido: ancho máximo recomendado 1440 px.
- Tarjetas: radio 14–18 px, borde tenue, sombra ligera y superficies cálidas.
- Acciones primarias: rosa BeautyFlow; secundarias: superficie con borde; destructivas: rojo semántico.
- No usar datos inventados en producción. Cada listado tiene loading, error, vacío y contenido real.
- Formularios: etiqueta visible, ayuda contextual, validación por campo, loading y resultado.
- Todas las pantallas admiten Light/Dark y navegación por teclado.

## Tokens

| Token | Light | Dark |
|---|---|---|
| Background | #FBF8F6 | #171319 |
| Surface | #FFFFFF | #211B23 |
| Surface muted | #F5EFF1 | #2A222D |
| Primary | #C96E8E | #E18BAA |
| Primary soft | #F7E9EF | rgba(225,139,170,.15) |
| Text | #302631 | #F7F0F4 |
| Muted | #817783 | #B7AAB5 |
| Border | #EEE7EB | #3A303B |
| Success | #4E9A79 | #70C39C |

Tipografía: Inter. Titulares grandes y de peso medio/alto; cuerpo 14–16 px; etiquetas 11–12 px. En landing, el titular principal puede usar serif editorial para dar personalidad.

## Componentes compartidos

1. AppShell: determina layout y navegación según rol y viewport.
2. Brand: símbolo + wordmark; versión compacta para móvil.
3. PageHeader: título, descripción, breadcrumbs y acciones.
4. SectionHeading: título de bloque y acción contextual.
5. SearchField: búsqueda con clear y submit.
6. FilterBar: filtros aplicados en chips y panel responsive.
7. ProfileCard: portada, avatar, nombre, categoría, ubicación y rating real.
8. ServiceCard: nombre, descripción, duración, precio y estado.
9. BookingCard: fecha, hora, profesional/cliente, servicio y estado.
10. StatusBadge: pendiente, confirmada, completada, cancelada, activa, vencida.
11. MetricCard: cifra, etiqueta, variación solo si existe dato comparativo.
12. EmptyState, ErrorState, Skeleton, Toast y ConfirmDialog.
13. FormField: label, input, hint, error.
14. ThemeControl: claro, oscuro y sistema.
15. MobileBottomNav y DesktopSidebar.
16. DataTable: tabla escritorio y cards/lista móvil.
17. ImageUploader: preview, progreso, validación y error.
18. Pagination / LoadMore.

## Blueprints por pantalla

### Público

**P01 · Landing desktop**
- Navbar: marca, Explorar, Cómo funciona, Para profesionales, Iniciar sesión.
- Hero editorial en dos zonas: copy/CTA a la izquierda y foto protagonista a la derecha.
- CTA principal: Explorar profesionales. CTA secundario: Soy profesional.
- Buscador de servicio y ubicación debajo del Hero.
- Categorías principales y perfiles destacados.
- Pie con ayuda, privacidad, términos y redes cuando estén configuradas.

**P02 · Inicio móvil**
- Header compacto con marca y acceso a cuenta.
- Hero fotográfico vertical con copy breve y CTA.
- Buscador de profesionales.
- Categorías desplazables horizontalmente.
- Profesionales destacados en cards de dos columnas.
- Navegación inferior: Inicio, Favoritos, Reservas, Avisos, Perfil.

**P03 · Directorio**
- Título y contador real de resultados.
- SearchField + FilterBar: provincia, municipio, categoría, orden.
- Desktop: grid de 3 columnas; tablet 2; móvil 1 o 2 según ancho.
- Cards con fotografía real, rating real, ubicación y CTA Ver perfil.
- Filtros en drawer/bottom sheet en móvil.
- Estado sin resultados con botón Limpiar filtros.

**P04 · Perfil público**
- Portada, avatar, nombre, categoría, municipio y rating.
- Acciones: Reservar, WhatsApp y Favorito.
- Tabs: Servicios, Trabajos, Valoraciones, Información.
- Servicios con precio y duración; galería con imágenes reales.
- CTA de reserva persistente en móvil cuando proceda.

**P05 · Servicio**
- Nombre, descripción, precio, duración y profesional.
- CTA Reservar este servicio.
- Recomendaciones de otros servicios del mismo perfil.

**P06 · Galería / trabajo**
- Imagen en foco, descripción, etiquetas y precio de referencia si existe.
- Navegación entre imágenes del catálogo.
- No presentar trabajos de demostración en producción.

### Acceso y cuenta

**A01 · Login**
- Panel centrado, marca, título, email, contraseña, mostrar/ocultar, recordar sesión solo si la API lo soporta.
- CTA Entrar, enlace Registro y recuperación solo si el backend lo soporta.
- Errores claros sin filtrar detalles internos.

**A02 · Registro**
- Nombre, email, contraseña y confirmación si el contrato lo exige.
- Aviso de términos y privacidad.
- CTA Crear cuenta y enlace a Login.
- Mensajes de email duplicado y validación.

**A03 · Sesión**
- Estado de carga, sesión expirada, acceso denegado y logout confirmado.
- No guardar tokens sensibles en localStorage.

### Cliente

**C01 · Inicio cliente**
- Saludo, próxima cita, accesos a explorar y favoritos.
- Tarjetas de recomendaciones basadas en datos reales.
- CTA Reservar de nuevo.

**C02 · Favoritos**
- Grid de profesionales guardados.
- Quitar favorito con confirmación ligera.
- Estado vacío con CTA Explorar.

**C03 · Mis reservas**
- Tabs: Próximas, Historial, Canceladas.
- BookingCard con fecha, hora, profesional, servicio y estado.
- CTA Ver detalles; Cancelar solo si el estado y política lo permiten.

**C04 · Detalle de reserva**
- Resumen, ubicación, contacto, servicio, fecha/hora y estado.
- Acciones contextuales según estado.
- Cancelación con confirmación y razón si backend lo admite.

**C05 · Flujo de reserva**
- Paso 1 Servicio; Paso 2 fecha; Paso 3 horario; Paso 4 datos opcionales; Paso 5 confirmación.
- Disponibilidad consultada al backend; al confirmar, manejar conflicto 409/estado equivalente.
- No bloquear un slot solo por seleccionarlo en el navegador.
- Confirmación con resumen y CTA Ver mis reservas.

**C06 · Notificaciones**
- Lista cronológica, indicador leído/no leído.
- Marcar individual/todas como leídas.
- Estado vacío y errores de conexión.

**C07 · Perfil y preferencias**
- Datos de cuenta editables según API.
- Preferencias de tema y notificaciones.
- Logout y eliminación de cuenta solo con confirmación fuerte y API disponible.

### Profesional

**R01 · Dashboard desktop**
- Saludo + fecha y acciones rápidas.
- Métricas reales: citas hoy, ingresos, nuevas clientas y valoración.
- Agenda del día como bloque principal.
- Panel de próximas citas y accesos a servicios, catálogo y disponibilidad.

**R02 · Dashboard móvil**
- Saludo y avatar.
- Métricas en dos tarjetas.
- Agenda como lista temporal, no calendario comprimido.
- Accesos: Nueva reserva, disponibilidad, servicios y catálogo.
- Bottom nav: Inicio, Agenda, Reservas, Servicios, Perfil.

**R03 · Calendario**
- Desktop: controles día/semana/mes y grilla legible.
- Móvil: agenda/lista por día con selector de fecha.
- Citas codificadas por estado, no solo por color.
- Crear bloqueo y navegar a detalle.

**R04 · Detalle de reserva**
- Cliente, servicio, fecha, hora, precio y notas disponibles.
- Acciones confirmar/completar/cancelar según estados soportados.
- Cambios de estado con confirmación y feedback.

**R05 · Disponibilidad**
- Selector de día de semana.
- Hora de apertura/cierre y descansos si API los soporta.
- Excepciones por fecha y bloqueo puntual.
- Mostrar advertencia de horarios con reservas existentes.

**R06 · Servicios**
- Lista con nombre, duración, precio y activo/pausado.
- Crear/editar en formulario o modal.
- Estado vacío con CTA Añadir servicio.
- No inventar límites ni precios.

**R07 · Catálogo**
- Grid de trabajos con imágenes, título y precio de referencia.
- Publicar/editar/eliminar.
- Uploader con progreso, error, tamaño/tipo admitido.
- Estado vacío con CTA Publicar primer trabajo.

**R08 · Clientes**
- Listado de clientes reales que hayan reservado.
- Búsqueda y detalle de historial permitido.
- No exponer datos personales fuera del ámbito profesional autorizado.

**R09 · Valoraciones**
- Rating promedio real, distribución y lista de comentarios.
- Estados vacío y sin datos estadísticos.

**R10 · Perfil profesional**
- Vista previa pública y edición separadas.
- Portada, avatar, nombre comercial, categoría, descripción, ubicación y WhatsApp.
- Guardar con validación y feedback.

**R11 · Suscripción**
- Plan actual, estado, vigencia y próximo vencimiento si API lo devuelve.
- Planes disponibles y comparación simple.
- Solicitud de renovación/pago manual según endpoints existentes.
- No simular cobros en línea.

**R12 · Ajustes**
- Preferencias visuales, cuenta y sesión.
- Controles accesibles y persistentes.

### Superadmin y tester

**S01 · Dashboard global**
- Métricas globales devueltas por API.
- Gráficas solo con series reales y fechas claras.
- Alertas operativas y accesos a pagos, usuarios y suscripciones.

**S02 · Usuarios**
- Tabla escritorio y cards móvil.
- Filtros por rol y estado, búsqueda y paginación.
- Acciones suspender/activar con confirmación y auditoría.

**S03 · Profesionales**
- Listado, estado del perfil, ubicación y actividad.
- Abrir detalle, revisar publicación y estado.

**S04 · Pagos pendientes**
- Cola de comprobantes, usuario, plan, monto y fecha.
- Detalle del comprobante.
- Aprobar/rechazar con motivo cuando aplique.
- Registrar acción y mostrar resultado real.

**S05 · Suscripciones**
- Filtros por estado, plan y vencimiento.
- Detalle de historial y usuario.
- No alterar pagos ni vigencias desde el cliente sin endpoint autorizado.

**S06 · Planes y precios**
- Lista editable solo si el backend dispone de endpoints.
- Periodicidades mensual, trimestral, semestral y anual cuando estén configuradas.
- Confirmación para cambios de precio.

**S07 · Beneficios especiales**
- Crear y consultar beneficios especiales.
- Visibilidad exclusiva superadmin.
- No mostrar etiquetas internas a cliente/profesional.

**S08 · Feature Flags**
- Lista de flags, estado, ámbito y descripción.
- Activación/desactivación con confirmación y auditoría.
- No activar módulos no desplegados.

**S09 · Auditoría**
- Tabla cronológica con actor, acción, entidad, fecha y metadatos permitidos.
- Filtros por actor/acción/fecha.
- Detalle de evento.

**S10 · Feedback testers**
- Lista de feedback, tipo, fecha, tester y estado si el backend lo expone.
- Detalle y clasificación.

## Estados y variantes obligatorios por módulo

Cada listado: loading skeleton, error con reintento, vacío explicativo, resultados, paginación/carga incremental y filtros activos.
Cada formulario: inicial, validación, envío, error API, éxito y prevención de doble envío.
Cada acción crítica: confirmación, estado procesando, resultado y trazabilidad cuando aplique.
Cada pantalla: viewport 360, 390, 768, 1024, 1280 y 1440 px; tema claro y oscuro.

## Orden de implementación

1. AppShell, navegación, tokens y componentes comunes.
2. Landing, directorio y perfil público.
3. Auth.
4. Cliente y reservas.
5. Profesional.
6. Superadmin/tester.
7. QA visual, accesibilidad y flujos E2E.
