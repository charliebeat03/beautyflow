# BeautyFlow — Dirección de identidad visual y sistema UX/UI

**Estado:** dirección de diseño definida en Etapa 1, Fase 3  
**Concepto:** Editorial Beauty-Tech / Soft Premium  
**Principio:** belleza editorial con claridad de producto SaaS. La estética acompaña a la operación; nunca compite con ella.

## 1. Personalidad de marca

BeautyFlow debe transmitir:
- Cuidado y profesionalidad.
- Confianza y cercanía.
- Elegancia contemporánea.
- Organización y control.
- Tecnología accesible, no intimidante.

Evitar:
- Apariencia de plantilla genérica de dashboard.
- Rosa saturado en cada superficie.
- Tarjetas de cristal por todas partes.
- Gradientes intensos detrás de textos largos.
- Sombras pesadas y botones neumórficos con bajo contraste.
- Animaciones que retrasen acciones o bloqueen navegación.
- Estética de marketplace de lujo que no refleje el contexto de profesionales independientes.

## 2. Dirección cromática

La identidad visual utilizará una base cálida y neutra con acentos de rosa empolvado, ciruela y champagne. Los valores siguientes son tokens iniciales de dirección, no colores finales certificados. Se deben medir en contraste WCAG antes de congelarlos.

| Token conceptual | Dirección |
|---|---|
| Primary | Rose empolvado, elegante y legible |
| Primary strong | Rose profundo para acciones y foco |
| Secondary | Plum / ciruela |
| Accent | Champagne / latón suave, uso escaso |
| Canvas | Marfil cálido |
| Surface | Blanco cálido |
| Surface elevated | Blanco translúcido con borde |
| Text primary | Carbón con matiz cálido |
| Text secondary | Taupe / gris cálido |
| Dark canvas | Ciruela casi negra / carbón cálido |
| Dark surface | Superficie profunda elevada |
| Success | Verde sobrio |
| Warning | Ámbar legible |
| Danger | Rojo profundo |
| Info | Azul grisáceo |

Los estados semánticos no dependerán solo del color: usarán texto, icono y forma. El contraste se comprobará en Light y Dark.

## 3. Tipografía y composición

- Mantener Inter como tipografía base inicialmente, ya instalada y usada por la interfaz.
- Usar pesos tipográficos para jerarquía, no escalas enormes.
- Títulos editoriales con aire y personalidad; datos operativos con tipografía compacta y clara.
- Evitar cargar familias externas innecesarias; considerar una serif display solo si mejora la identidad y el coste de descarga es aceptable.
- Escala tipográfica responsiva con límites y line-height explícitos.
- Longitudes de línea controladas para descripciones y formularios.

## 4. Sistema de superficies

### A. Base / Surface
- Fondo sólido y alto contraste.
- Tarjetas de contenido, tablas, calendarios y formularios.
- Es el patrón por defecto para información densa y acciones frecuentes.

### B. Soft elevation
- Elevación suave mediante sombra difusa y borde sutil.
- Para cards, paneles, widgets y contenedores de resumen.
- Evitar sombras dobles oscuras y relieve que parezca botón deshabilitado.

### C. Glass / Liquid Glass
- Transparencia, blur y borde luminoso controlados.
- Reservado para capas flotantes: topbar superpuesta, bottom sheet, popover, menú contextual, modal ligero y algunos paneles de navegación.
- No usar sobre texto extenso, tablas densas, campos de formulario ni superficies donde la legibilidad dependa de un fondo uniforme.
- Blur moderado y limitado; nunca animar continuamente el filtro blur.
- Siempre proporcionar fallback sólido/translúcido si `backdrop-filter` no está disponible o el dispositivo reduce efectos.
- Contraste de texto medido sobre el peor fondo posible.
- No crear paneles anidados de vidrio sobre vidrio.

### D. Neumorphism / Soft UI
- Uso excepcional en controles táctiles secundarios, toggles o pequeños elementos de feedback.
- No utilizar para botones principales, estados de peligro ni componentes que necesiten contraste inequívoco.
- El estado activo debe seguir siendo perceptible con bordes, iconos y texto.

### E. Aurora / Mesh Gradients
- Utilizar como iluminación ambiental en Hero, onboarding, áreas vacías y fondos decorativos.
- Mantenerlos fuera de zonas con alta densidad de lectura.
- Usar imágenes o gradientes estáticos optimizados, no múltiples capas animadas de gran tamaño.

### F. Lighting, reflections y depth
- Reflejos sutiles en bordes de capas de vidrio.
- Sombras con jerarquía de elevación consistente.
- Gradientes de luz como detalle, no como sustituto de jerarquía.
- Profundidad mediante capas y espacio, no solo blur.

## 5. Motion Design

### Principios
- Cada animación comunica causa, estado, continuidad o jerarquía.
- Respuesta inmediata a la interacción.
- No retrasar acciones críticas ni la navegación.
- Usar principalmente transform y opacity.
- Evitar animar layout, sombras grandes y blur de forma continua.
- Respetar `prefers-reduced-motion`.
- No hacer autoplay de animaciones decorativas en pantallas operativas.

### Escala temporal inicial
| Tipo | Rango orientativo | Uso |
|---|---:|---|
| Microfeedback | 100–160 ms | Hover, pressed, toggle |
| Cambio de estado | 160–220 ms | Tabs, botones, badges |
| Transición de superficie | 180–280 ms | Dialog, drawer, popover |
| Entrada de contenido | 220–360 ms | Reveal y stagger corto |
| Transición de contexto | 280–420 ms | Cambio de sección cuando aporta continuidad |

Los valores finales se validarán en dispositivos modestos y con reduced motion.

### Recursos permitidos cuando aporten valor
- Spring motion moderado.
- Morphing de icono/estado.
- Staggered reveal de listas cortas.
- Skeleton shimmer de bajo coste.
- Ripple limitado a controles táctiles.
- Shared-element transitions donde no afecten a navegación.
- Bottom sheets en móvil.
- Drag-and-drop con alternativa accesible.
- Swipe con botones equivalentes.
- Command palette para navegación avanzada en escritorio, solo si el volumen de funciones lo justifica.

### Recursos prohibidos como decoración indiscriminada
- Parallax continuo.
- Fondos animados pesados.
- Shimmer permanente.
- Pulsaciones constantes.
- Blur animado.
- Animación que dependa exclusivamente de hover.
- Transiciones que impidan usar controles hasta terminar.

## 6. Navegación y layouts

### Público
- Cabecera simple, marca, búsqueda y acceso.
- Navegación móvil compacta.
- Landing con Hero editorial, categorías y profesionales.
- CTA de explorar y reservar.
- Evitar obligar a registrarse para descubrir.

### Cliente
- Acceso rápido a explorar, favoritos, reservas y notificaciones.
- Bottom navigation móvil cuando resulte más usable.
- Reservas y acciones prioritarias visibles sin scroll excesivo.

### Profesional
- Dashboard centrado en próximas citas y agenda.
- Navegación clara a calendario, reservas, servicios, catálogo y perfil.
- Acciones frecuentes accesibles con pulgar en móvil.
- Métricas secundarias no deben desplazar la agenda.

### Superadmin
- Interfaz de trabajo densa pero legible.
- Tablas con filtros, paginación y acciones confirmables.
- Operaciones peligrosas visualmente diferenciadas.
- No aplicar glass a tablas densas.

### Tester
- Conserva la navegación de su rol base.
- Capacidades beta claramente marcadas y separadas de privilegios administrativos.

## 7. Responsive y rendimiento visual

Viewports de validación:
- 360 × 800.
- 375 × 812.
- 390 × 844.
- 430 × 932.
- Tablet vertical y horizontal.
- 1280 × 800.
- 1440 × 900.

Reglas:
- Mobile-first real, no escritorio encogido.
- Controles táctiles objetivo ≥44×44 CSS px.
- No overflow horizontal en rutas críticas.
- Imágenes con tamaños y formatos adecuados.
- Reservar dimensiones para evitar layout shift.
- Lazy loading fuera del primer viewport.
- Blur y filtros con fallback.
- Reducir animaciones en equipos modestos y conexiones lentas.
- No depender de recursos remotos imprescindibles para dibujar la interfaz.
- Estados de red lenta, desconexión, carga y reintento.

## 8. Accesibilidad como propiedad del diseño

- Contraste objetivo WCAG 2.2 AA.
- Foco visible y orden de tabulación lógico.
- Labels reales, errores asociados y mensajes anunciables.
- Semántica de botones/enlaces correcta.
- Dialogs con foco atrapado y restaurado.
- Tabs y menús con patrones de teclado adecuados.
- No usar solo color para estados.
- Respetar reduced motion.
- Alternativas a hover, swipe y drag.
- Texto escalable y zoom sin pérdida funcional.
- No bloquear interacción por animaciones.

## 9. Tokens y componentes que deben formalizarse

### Tokens
- Color por rol semántico.
- Tipografía y escala.
- Espaciado.
- Radios.
- Elevación.
- Opacidad.
- Blur levels.
- Z-index/layers.
- Motion durations/easing.
- Breakpoints.
- Focus ring.
- Touch target.

### Componentes
- Button (primary, secondary, tertiary, danger, quiet).
- IconButton.
- TextField, Select, TextArea, Checkbox, Radio, Switch.
- FormField + error/help text.
- Card / Surface.
- Badge/Status.
- Avatar.
- PageHeader.
- Tabs.
- Navigation / BottomNavigation / Sidebar.
- Dialog / Drawer / BottomSheet / Popover.
- Toast / InlineAlert.
- Skeleton.
- EmptyState / ErrorState / LoadingState.
- Table / Pagination / FilterBar.
- Calendar / TimeSlot.
- ServiceCard / ProfessionalCard / CatalogCard.
- ReservationCard.
- PaymentStatus.
- UploadDropzone con alternativa por selector de archivos.

## 10. Dirección de marca por experiencia

- Landing: emocional, editorial y visual.
- Perfil público: portafolio y confianza.
- Cliente: simple, rápida y centrada en reservar.
- Profesional: control operativo y claridad.
- Admin: precisión, trazabilidad y seguridad.

La identidad será consistente, pero no todas las experiencias deben usar exactamente la misma composición.

## 11. Criterios para aprobar un diseño

Una pantalla no se aprueba por ser atractiva solamente. Debe:
1. Resolver una tarea concreta.
2. Hacer obvia la acción principal.
3. Mostrar jerarquía y estado.
4. Mantener legibilidad en Light/Dark.
5. Funcionar en móvil y escritorio.
6. Incluir loading/empty/error/success.
7. Tener foco, teclado y labels.
8. Respetar reduced motion.
9. Degradar efectos visuales en hardware limitado.
10. Mantener coherencia con tokens y componentes.
